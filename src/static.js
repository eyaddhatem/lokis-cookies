"use strict";
/* Serves the files in public/ when running locally. On Vercel, Vercel serves public/ itself. */
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const { PUBLIC_DIR: PUBLIC } = require("./config.js");
const { MIME, BASE_HEADERS, send } = require("./lib/http.js");

async function serveStatic(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method not allowed", { Allow: "GET, HEAD" });
  let rel; try { rel = decodeURIComponent(url.pathname); } catch { return send(res, 400, "Bad request"); }
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.join(PUBLIC, path.normalize(rel));
  if (!file.startsWith(PUBLIC + path.sep)) return send(res, 403, "Forbidden");
  let st; try { st = await fsp.stat(file); } catch { st = null; }
  if (!st || !st.isFile()) return send(res, 404, "Not found", { "Content-Type": "text/plain; charset=utf-8" });
  const ext = path.extname(file).toLowerCase();
  const cache = /\.(webp|png|jpg|woff2|svg|ico)$/.test(ext) ? "public, max-age=604800" : "no-cache";
  const etag = `W/"${st.size}-${st.mtimeMs | 0}"`;
  if (req.headers["if-none-match"] === etag) { res.writeHead(304, { ETag: etag, "Cache-Control": cache }); return res.end(); }
  res.writeHead(200, { ...BASE_HEADERS, "Content-Type": MIME[ext] || "application/octet-stream", "Content-Length": st.size, "Cache-Control": cache, ETag: etag, ...(rel.includes("admin") ? { "X-Robots-Tag": "noindex" } : {}) });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file).pipe(res);
}

module.exports = { serveStatic };
