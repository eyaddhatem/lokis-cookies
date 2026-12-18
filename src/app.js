"use strict";
/* The request handler: /api/... goes to the router, everything else is a file from public/. */
const http = require("node:http");
const { SERVERLESS } = require("./config.js");
const { orders, messages } = require("./storage/index.js");
const { send, HttpError } = require("./lib/http.js");
const { api } = require("./router.js");
const { serveStatic } = require("./static.js");

/* ---------- server ---------- */
/* vercel.json rewrites /api/... to /api/index. Depending on the Vercel setup the request can reach us
 * with that rewritten address (/api/index?path=health) instead of the original one, so put it back. */
function originalUrl(req) {
  const url = new URL(req.url, "http://x");
  if (!/^\/api(\/index)?(\.js)?\/?$/.test(url.pathname)) return url;
  let p = url.searchParams.get("path");
  if (p == null) { // Vercel also passes the matched route params in this header
    const h = req.headers["x-now-route-matches"];
    if (h) p = new URLSearchParams(String(h)).get("path");
  }
  if (!p) return url;
  url.searchParams.delete("path");
  url.pathname = "/api/" + p.replace(/^\/+/, "");
  req.url = url.pathname + url.search;
  return url;
}
async function handler(req, res) {
  const url = originalUrl(req);
  if (SERVERLESS) { orders.cache = null; messages.cache = null; } // another copy may have saved since
  try {
    if (url.pathname.startsWith("/api/")) await api(req, res, url);
    else await serveStatic(req, res, url);
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.message, ...(e.extra || {}) }, e.extra?.retryAfter ? { "Retry-After": String(e.extra.retryAfter) } : {});
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: "Something went wrong on our side. Please try again." });
  }
}
const server = http.createServer(handler);
server.requestTimeout = 15_000;

module.exports = { handler, server, originalUrl };
