/* Runs the tasting app on this machine with votes kept in memory: npm run dev */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
process.env.TASTING_LOCAL = "1"; process.env.JOIN_CODE ||= "test"; process.env.HOST_KEY ||= "host";
const root = import.meta.dirname, type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp" };
createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (/^\/api\/[a-z]+$/.test(url.pathname)) {
      const mod = await import("." + url.pathname + ".js"), chunks = [];
      for await (const c of req) chunks.push(c);
      const r = await mod[req.method](new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
      res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(await r.text());
    }
    let p = normalize(url.pathname); if (p === "/") p = "/index.html"; if (!extname(p)) p += ".html";
    const data = await readFile(join(root, p));
    res.writeHead(200, { "Content-Type": type[extname(p)] || "text/plain" }); res.end(data);
  } catch (e) { res.writeHead(404); res.end(String(e)); }
}).listen(process.env.PORT || 4100, () => console.log("Guests: http://localhost:4100/?t=test   Host: http://localhost:4100/host#host"));
