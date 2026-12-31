/* The host's view: every vote with names, plus publish, unpublish and remove. */
import { allVotes, allowed, averages, body, json, readPublished, removeVote, writePublished } from "./_lib.js";

const view = async () => {
  const votes = await allVotes(), pub = await readPublished(true);
  return json({ votes, averages: averages(votes), published: pub && pub.at ? { at: pub.at, people: pub.people } : null, join: process.env.JOIN_CODE });
};
export const OPTIONS = () => json({});
export async function GET(request) {
  return allowed(request, "HOST_KEY") ? view() : json({ error: "key" }, 403);
}
export async function POST(request) {
  if (!allowed(request, "HOST_KEY")) return json({ error: "key" }, 403);
  const { action, id } = (await body(request)) || {};
  if (action === "publish") {
    const votes = (await allVotes()).filter((v) => Object.keys(v.ratings).length);
    if (!votes.length) return json({ error: "empty" }, 400);
    await writePublished({ at: Date.now(), people: votes.length, bags: averages(votes) });
  } else if (action === "unpublish") await writePublished({ bags: {} });
  else if (action === "remove") { if (!/^[a-z0-9-]{8,40}$/.test(id || "")) return json({ error: "id" }, 400); await removeVote(id); }
  else return json({ error: "action" }, 400);
  return view();
}
