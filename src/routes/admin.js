"use strict";
/* Kitchen dashboard sign-in. */
const crypto = require("node:crypto");
const { CFG } = require("../config.js");
const { send, HttpError, clientIp, readJson, checkOrigin, limit, cookie, isSecure } = require("../lib/http.js");

/* Signed session cookie: "<expiry>.<hmac>". Needs no server memory, so it works when every request
   may hit a different copy of the server (Vercel). Changing ADMIN_PASSWORD signs everyone out. */
const sessionKey = () => crypto.createHash("sha256").update("lk-session:" + CFG.adminPassword).digest();
const signSession = exp => exp + "." + crypto.createHmac("sha256", sessionKey()).update(String(exp)).digest("base64url");
function validSession(t) {
  const m = /^(\d{10,16})\.([\w-]{43})$/.exec(t || ""); if (!m || +m[1] < Date.now()) return false;
  const a = Buffer.from(signSession(+m[1])), b = Buffer.from(t);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const SESSION_MS = 12 * 3600_000;
function requireAdmin(req) {
  if (!CFG.adminPassword) throw new HttpError(503, "Admin is turned off. Set ADMIN_PASSWORD and restart the server.");
  if (!validSession(cookie(req, "lk_admin"))) throw new HttpError(401, "Please sign in.");
}
async function adminLogin(req, res) {
  checkOrigin(req);
  if (!CFG.adminPassword) throw new HttpError(503, "Admin is turned off. Set ADMIN_PASSWORD and restart the server.");
  limit("login:" + clientIp(req), 6, 15 * 60_000);
  const b = await readJson(req, 2000);
  const a = crypto.createHash("sha256").update(String(b.password || "")).digest();
  const e = crypto.createHash("sha256").update(CFG.adminPassword).digest();
  if (!crypto.timingSafeEqual(a, e)) throw new HttpError(401, "Wrong password.");
  const token = signSession(Date.now() + SESSION_MS);
  send(res, 200, { ok: true }, { "Set-Cookie": `lk_admin=${token}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${SESSION_MS / 1000}${isSecure(req) ? "; Secure" : ""}` });
}
const STATUSES = ["new", "confirmed", "baking", "out-for-delivery", "delivered", "cancelled"];

module.exports = { requireAdmin, adminLogin, STATUSES };
