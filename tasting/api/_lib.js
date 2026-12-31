/* Storage and rules shared by the endpoints.
   Every save writes a new small file, votes/<person>/<time>.json, and the newest one counts.
   So ten phones can save at once without overwriting each other. */
import { BAGS, CRIT } from "../bags.js";

const memory = new Map();                       // vote files never change, so read each one only once
const local = process.env.TASTING_LOCAL === "1" ? new Map() : null;   // tests and `npm run dev`
const blob = () => import("@vercel/blob");

async function put(path, data) {
  if (local) { local.set(path, JSON.stringify(data)); return; }
  await (await blob()).put(path, JSON.stringify(data), { access: "private", contentType: "application/json", allowOverwrite: true });
}
async function read(path, fresh) {
  if (local) return local.has(path) ? JSON.parse(local.get(path)) : null;
  const r = await (await blob()).get(path, { access: "private", useCache: !fresh });
  return r && r.stream ? new Response(r.stream).json() : null;
}
async function paths(prefix) {
  if (local) return [...local.keys()].filter((p) => p.startsWith(prefix));
  const { list } = await blob(), out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    r.blobs.forEach((b) => out.push(b.pathname));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

export const json = (data, status = 200, cache = "no-store") => new Response(JSON.stringify(data), { status, headers: {
  "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache,
  "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-key", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" } });
export const allowed = (request, name) => !!process.env[name] && request.headers.get("x-key") === process.env[name];
export const body = async (request) => { try { const t = await request.text(); return t.length < 20000 ? JSON.parse(t) : null; } catch { return null; } };

const ID = /^[a-z0-9-]{8,40}$/;
const text = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/* Keep only what we asked for; null means the vote is not usable. */
export function cleanVote(v) {
  if (!v || !ID.test(v.id || "") || !text(v.name, 30)) return null;
  const ratings = {};
  for (const b of BAGS) {
    const r = v.ratings && v.ratings[b.id];
    if (!r || !CRIT.every((k) => Number.isInteger(r[k.key]) && r[k.key] >= 1 && r[k.key] <= 10)) continue;
    ratings[b.id] = Object.fromEntries(CRIT.map((k) => [k.key, r[k.key]]));
    if (text(r.note, 200)) ratings[b.id].note = text(r.note, 200);
  }
  const rank = Array.isArray(v.ranking) ? v.ranking : [];
  const full = rank.length === BAGS.length && BAGS.every((b) => rank.includes(b.id) && ratings[b.id]);
  return { id: v.id, name: text(v.name, 30), ratings, ranking: full ? rank.slice() : null };
}

export async function saveVote(v) {
  const at = Date.now();
  await put(`votes/${v.id}/${at}.json`, { ...v, at });
  return at;
}
export async function allVotes() {
  const newest = {};
  for (const p of await paths("votes/")) {
    const [, id, file] = p.split("/"), at = parseInt(file, 10);
    if (!newest[id] || at > newest[id].at) newest[id] = { at, p };
  }
  const votes = await Promise.all(Object.values(newest).map(async ({ p }) => {
    if (!memory.has(p)) { const v = await read(p); if (v) memory.set(p, v); }
    return memory.get(p);
  }));
  return votes.filter((v) => v && !v.removed).sort((a, b) => a.name.localeCompare(b.name));
}
export const removeVote = (id) => ID.test(id || "") ? put(`votes/${id}/${Date.now()}.json`, { id, removed: true }) : null;

/* Averages per bag. No names, no notes: this is what the public site gets. */
export function averages(votes) {
  const out = {}, mean = (a) => Math.round(a.reduce((n, x) => n + x, 0) / a.length * 10) / 10;
  for (const b of BAGS) {
    const rs = votes.map((v) => v.ratings[b.id]).filter(Boolean);
    if (!rs.length) continue;
    out[b.id] = { n: rs.length };
    CRIT.forEach((k) => { out[b.id][k.key] = mean(rs.map((r) => r[k.key])); });
    const places = votes.filter((v) => v.ranking).map((v) => v.ranking.indexOf(b.id) + 1);
    if (places.length) out[b.id].place = mean(places);
  }
  return out;
}

const PUBLIC = "published.json";
export const readPublished = (fresh) => read(PUBLIC, fresh);
export const writePublished = (data) => put(PUBLIC, data);
