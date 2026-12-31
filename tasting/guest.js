import { BAGS, CRIT } from "./bags.js";

const app = document.getElementById("app"), query = new URLSearchParams(location.search);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const byId = Object.fromEntries(BAGS.map((b) => [b.id, b]));
const KEY = "crunchrank-tasting";
const newId = () => [...crypto.getRandomValues(new Uint8Array(12))].map((n) => n.toString(16).padStart(2, "0")).join("");

let me = { id: newId(), name: "", ratings: {}, ranking: null, sent: 0, changed: 0, join: "" };
try { me = Object.assign(me, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* start fresh */ }
if (query.get("t")) me.join = query.get("t");
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* private mode: lasts until the tab closes */ } };
keep();

let screen = "list", bag = byId[query.get("b")] ? query.get("b") : null, draft = {};
const rated = () => BAGS.filter((b) => me.ratings[b.id]).length;
const score = (r) => CRIT.reduce((n, k) => n + r[k.key], 0) / CRIT.length;

/* ---------- Saving: on the phone first, then to the server, again and again until it worked ---------- */
let busy = false, refused = false, timer = 0;
function changed() { me.changed++; keep(); send(); }
async function send() {
  clearTimeout(timer);
  if (busy || refused || me.sent === me.changed || !me.name) return status();
  busy = true; status();
  const version = me.changed;
  try {
    const r = await fetch("/api/vote", { method: "POST", headers: { "Content-Type": "application/json", "x-key": me.join }, body: JSON.stringify({ id: me.id, name: me.name, ratings: me.ratings, ranking: me.ranking }) });
    if (r.status === 403) refused = true;
    else if (r.ok) { me.sent = version; keep(); }
  } catch { /* offline: try again below */ }
  busy = false; status();
  if (!refused && me.sent !== me.changed) timer = setTimeout(send, me.sent < version ? 5000 : 0);
}
function status() {
  const el = document.getElementById("save"); if (!el) return;
  el.textContent = refused ? "Link ungültig" : me.sent === me.changed ? (me.changed ? "Gespeichert ✓" : "") : busy ? "Speichert …" : "Noch nicht gesendet, versuche es weiter";
}
addEventListener("online", send);
document.addEventListener("visibilitychange", () => { if (!document.hidden) send(); });

/* ---------- Screens ---------- */
const top = (back) => `<div class="top">${back ? '<button class="btn quiet small" data-go="list">Alle Packungen</button>' : '<span class="mark">crunchrank</span>'}<span class="save" id="save" role="status"></span></div>`;
const pic = (b) => `<img src="bags/${b.id}.webp" alt="" width="600" height="840">`;

function draw(focus) {
  if (!me.join || refused) app.innerHTML = `${top()}<section class="panel"><h1>Hier fehlt der richtige Link</h1><p>Bitte lass dir den Link oder QR-Code zum Tasting noch einmal schicken.</p></section>`;
  else if (!me.name || screen === "name") app.innerHTML = `${top()}<form class="panel" id="who"><h1>Chips-Tasting</h1><p>Sieben Packungen, zwei Noten pro Packung, am Ende dein Ranking.</p>
    <label for="name">Wie heißt du?</label><input id="name" type="text" maxlength="30" autocomplete="given-name" required value="${esc(me.name)}">
    <button class="btn">Los geht’s</button><p class="mute">Deinen Namen sieht nur, wer das Tasting veranstaltet. Auf crunchrank.online landen nur Durchschnittswerte.</p></form>`;
  else if (bag) drawBag();
  else if (screen === "rank") drawRank();
  else if (screen === "done") app.innerHTML = `${top(true)}<section class="panel"><h1>Danke, ${esc(me.name)}!</h1><p>Deine Nummer 1: <b>${esc(byId[me.ranking[0]].brand + " " + byId[me.ranking[0]].name)}</b></p>
    <p>Du kannst Noten und Ranking noch ändern, solange das Tasting läuft.</p><button class="btn quiet" data-go="rank">Ranking ändern</button></section>`;
  else drawList();
  status();
  if (focus) { scrollTo(0, 0); const h = app.querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = "none"; } }
}
function drawList() {
  const n = rated();
  app.innerHTML = `${top()}<h1>Hallo ${esc(me.name)}, was knuspert gerade?</h1>
    <p>${n} von ${BAGS.length} bewertet. <button class="btn quiet small" data-go="name">Name ändern</button></p>
    <ul class="bags">${BAGS.map((b) => { const r = me.ratings[b.id]; return `<li><button class="bagrow${r ? " done" : ""}" data-bag="${b.id}">${pic(b)}<span><b>${esc(b.name)}</b><span class="mute">${esc(b.brand)} (${b.shop})</span></span><span class="got">${r ? CRIT.map((k) => r[k.key]).join(" / ") + " ✓" : "Bewerten"}</span></button></li>`; }).join("")}</ul>
    <button class="btn" data-go="rank" ${n < BAGS.length ? "disabled" : ""}>${n < BAGS.length ? `Ranking: noch ${BAGS.length - n} ${BAGS.length - n === 1 ? "Packung" : "Packungen"}` : me.ranking ? "Mein Ranking ansehen" : "Jetzt ranken"}</button>`;
}
function drawBag() {
  const b = byId[bag];
  app.innerHTML = `${top(true)}<section class="panel"><div class="bighead">${pic(b)}<div><h1>${esc(b.name)}</h1><p class="mute">${esc(b.brand)} (${b.shop})</p></div></div>
    ${CRIT.map((k) => `<div class="crit"><span class="q" id="q-${k.key}">${k.label}</span><div class="ten" role="radiogroup" aria-labelledby="q-${k.key}">${Array.from({ length: 10 }, (_, i) => `<button type="button" role="radio" data-crit="${k.key}" data-n="${i + 1}" aria-checked="${draft[k.key] === i + 1}">${i + 1}</button>`).join("")}</div><div class="ends"><span>1: ${k.low}</span><span>10: ${k.high}</span></div></div>`).join("")}
    <label for="note">Kommentar (optional)</label><textarea id="note" rows="2" maxlength="200">${esc(draft.note || "")}</textarea>
    <button class="btn" id="save-bag" ${CRIT.every((k) => draft[k.key]) ? "" : "disabled"}>Bewertung speichern</button></section>`;
}
function drawRank() {
  if (rated() < BAGS.length) { screen = "list"; return drawList(); }
  if (!draft.order) draft.order = me.ranking || BAGS.map((b) => b.id).sort((a, b) => score(me.ratings[b]) - score(me.ratings[a]));
  app.innerHTML = `${top(true)}<section class="panel"><h1>Dein Ranking</h1><p>${me.ranking ? "Verschiebe, was nicht mehr passt." : "Vorsortiert nach deinen Noten. Verschiebe, was nicht passt."} Platz 1 ist die beste.</p>
    <ol class="rank">${draft.order.map((id, i) => { const b = byId[id], n = esc(b.brand + " " + b.name); return `<li><strong>${i + 1}</strong>${pic(b)}<span>${n}</span>
      <button class="move" data-move="-1" data-i="${i}" aria-label="${n} nach oben" ${i ? "" : "disabled"}>↑</button><button class="move" data-move="1" data-i="${i}" aria-label="${n} nach unten" ${i < BAGS.length - 1 ? "" : "disabled"}>↓</button></li>`; }).join("")}</ol>
    <button class="btn" id="save-rank">Ranking abschicken</button></section>`;
}
const openBag = (id) => { bag = id; draft = { ...(me.ratings[id] || {}) }; };

app.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim(); if (!name) return;
  me.name = name; screen = "list"; if (rated()) changed(); keep(); draw(true);
});
app.addEventListener("input", (e) => { if (e.target.id === "note") draft.note = e.target.value; });
app.addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset;
  if (d.go) { screen = d.go; bag = null; draft = {}; draw(true); }
  else if (d.bag) { openBag(d.bag); draw(true); }
  else if (d.crit) {
    draft[d.crit] = Number(d.n);
    t.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", x === t));
    document.getElementById("save-bag").disabled = !CRIT.every((k) => draft[k.key]);
  } else if (d.move) {
    const i = Number(d.i), j = i + Number(d.move), o = draft.order.slice();
    [o[i], o[j]] = [o[j], o[i]]; draft.order = o; draw();
    const again = app.querySelector(`[data-i="${j}"][data-move="${d.move}"]:not(:disabled)`) || app.querySelector(`[data-i="${j}"]:not(:disabled)`); again.focus({ preventScroll: true });
  } else if (t.id === "save-bag") {
    me.ratings[bag] = Object.fromEntries(CRIT.map((k) => [k.key, draft[k.key]]));
    if ((draft.note || "").trim()) me.ratings[bag].note = draft.note.trim();
    bag = null; draft = {}; screen = rated() === BAGS.length && !me.ranking ? "rank" : "list"; changed(); draw(true);
  } else if (t.id === "save-rank") { me.ranking = draft.order; draft = {}; screen = "done"; changed(); draw(true); }
});
if (bag) openBag(bag);
history.replaceState(null, "", location.pathname + (me.join ? "?t=" + encodeURIComponent(me.join) : ""));
draw(); send();
