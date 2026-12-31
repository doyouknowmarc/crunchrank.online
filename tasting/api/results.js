/* Public averages for crunchrank.online. Empty until the host publishes; cached for a few minutes. */
import { json, readPublished } from "./_lib.js";

export const OPTIONS = () => json({});
export async function GET() {
  const p = await readPublished(true);
  return json(p || { bags: {} }, 200, "public, max-age=60, s-maxage=300, stale-while-revalidate=3600");
}
