// Runs the website on your computer the way Vercel does: serves public/ and forwards /api to the backend.
import { createReadStream, readFileSync, statSync } from "node:fs";
import { createServer, request } from "node:http";
import { extname, join, sep } from "node:path";

const PORT = Number(process.env.PORT ?? 5173);
const BACKEND = new URL(process.env.BACKEND_URL ?? "http://localhost:3000");
const ROOT = join(import.meta.dirname, "public");
const { headers } = JSON.parse(readFileSync(join(import.meta.dirname, "vercel.json"), "utf8")).headers[0];
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
};

function forward(req, res) {
  const upstream = request(new URL(req.url, BACKEND), { method: req.method, headers: { ...req.headers, host: BACKEND.host } }, (reply) => {
    res.writeHead(reply.statusCode, reply.headers);
    reply.pipe(res);
  });
  upstream.on("error", () => {
    console.error(`The backend is not answering at ${BACKEND.origin}. Is it running?`);
    if (!res.headersSent) res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "The backend is not running." }));
  });
  req.pipe(upstream);
}

function serve(req, res) {
  let path;
  try { path = decodeURIComponent(req.url.split("?")[0]); } catch { path = ""; }
  const file = join(ROOT, path.endsWith("/") ? `${path}index.html` : path);
  const found = file.startsWith(ROOT + sep) && !path.includes("\0") && statSync(file, { throwIfNoEntry: false })?.isFile();
  if (!found) return res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
  for (const { key, value } of headers) res.setHeader(key, value);
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-cache" });
  createReadStream(file).pipe(res);
}

createServer((req, res) => (/^\/api(\/|\?|$)/.test(req.url) ? forward : serve)(req, res)).listen(PORT, "localhost", () => {
  console.log(`Website: http://localhost:${PORT}  (API: ${BACKEND.origin})`);
});
