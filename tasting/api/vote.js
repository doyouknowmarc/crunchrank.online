/* A guest saves: the phone always sends everything that person has rated so far. */
import { allowed, body, cleanVote, json, saveVote } from "./_lib.js";

export const OPTIONS = () => json({});
export async function POST(request) {
  if (!allowed(request, "JOIN_CODE")) return json({ error: "join" }, 403);
  const vote = cleanVote(await body(request));
  if (!vote) return json({ error: "vote" }, 400);
  return json({ ok: true, at: await saveVote(vote) });
}
