"use strict";
/* Small HTTP helpers: JSON replies, errors, reading request bodies, same-origin check, rate limits, cookies. */
const { CFG, SERVERLESS } = require("../config.js");

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
const BASE_HEADERS = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "SAMEORIGIN", "Permissions-Policy": "camera=(), microphone=(), geolocation=()" };

function send(res, status, body, headers = {}) {
  const isObj = typeof body === "object" && !Buffer.isBuffer(body);
  const data = isObj ? JSON.stringify(body) : body;
  res.writeHead(status, { ...BASE_HEADERS, ...(isObj ? { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } : {}), ...headers });
  res.end(data);
}
class HttpError extends Error { constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; } }

function clientIp(req) {
  if (CFG.trustProxy) { const f = req.headers["x-forwarded-for"]; if (f) return String(f).split(",")[0].trim(); }
  return req.socket.remoteAddress || "?";
}
async function readJson(req, limit = 20_000) {
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) throw new HttpError(415, "Send JSON.");
  if (SERVERLESS && "body" in req) { // Vercel may have read the body already
    if (+req.headers["content-length"] > limit) throw new HttpError(413, "Request too large.");
    let v; try { v = req.body; } catch { throw new HttpError(400, "Invalid JSON."); }
    if (typeof v === "string") { try { v = JSON.parse(v); } catch { throw new HttpError(400, "Invalid JSON."); } }
    if (!v || typeof v !== "object" || Array.isArray(v) || Buffer.isBuffer(v)) throw new HttpError(400, "Invalid JSON.");
    return v;
  }
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > limit) throw new HttpError(413, "Request too large."); chunks.push(c); }
  try { const v = JSON.parse(Buffer.concat(chunks).toString("utf8")); if (!v || typeof v !== "object" || Array.isArray(v)) throw 0; return v; }
  catch { throw new HttpError(400, "Invalid JSON."); }
}
/* Same-origin check for anything that changes state (stops other sites posting on a visitor's behalf). */
function checkOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return; // non-browser clients, or same-origin GET-style
  let host; try { host = new URL(origin).host; } catch { throw new HttpError(403, "Bad origin."); }
  const fwd = CFG.trustProxy && req.headers["x-forwarded-host"];
  if (host !== req.headers.host && host !== fwd) throw new HttpError(403, "Cross-site requests are not allowed.");
}

/* simple fixed-window rate limiter */
const buckets = new Map();
function limit(key, max, windowMs) {
  const now = Date.now(); let b = buckets.get(key);
  if (!b || b.reset < now) { b = { n: 0, reset: now + windowMs }; buckets.set(key, b); }
  if (++b.n > max) throw new HttpError(429, "Too many requests. Please wait a few minutes and try again.", { retryAfter: Math.ceil((b.reset - now) / 1000) });
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k); }, 60_000).unref();

function cookie(req, name) { const m = (req.headers.cookie || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)")); return m ? m[1] : null; }
function isSecure(req) { return req.socket.encrypted || (CFG.trustProxy && req.headers["x-forwarded-proto"] === "https"); }

module.exports = { MIME, BASE_HEADERS, send, HttpError, clientIp, readJson, checkOrigin, limit, cookie, isSecure };
