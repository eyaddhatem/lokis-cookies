/*
 * Loki's Cookies, Phase 2 server.
 * Zero dependencies: needs Node.js 18 or newer.
 *
 *   node server.js            (then open http://localhost:3000)
 *
 * Settings come from environment variables or a .env file next to this one.
 * See README.md for the full list.
 */
"use strict";
const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

/* ---------- config ---------- */
loadDotEnv(path.join(__dirname, ".env"));
const CFG = {
  port: +process.env.PORT || 3000,
  host: process.env.HOST || "0.0.0.0",
  dataDir: path.resolve(process.env.DATA_DIR || path.join(__dirname, "data")),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  trustProxy: process.env.TRUST_PROXY === "1" || !!process.env.VERCEL, // Vercel always sits behind its own proxy
  notifyWebhook: process.env.NOTIFY_WEBHOOK_URL || "",
  resendKey: process.env.RESEND_API_KEY || "",
  notifyEmail: process.env.NOTIFY_EMAIL || "",
  mailFrom: process.env.MAIL_FROM || "Loki's Cookies <orders@example.com>",
  siteUrl: (process.env.SITE_URL || "").replace(/\/$/, ""),
};
const PUBLIC = path.join(__dirname, "public");
const CATALOG = require("./public/js/catalog.js");
const PRICING = require("./public/js/pricing.js");
const PROMOS = require("./promos.js");
const D = CATALOG.delivery;
const PICKUP = D.pickup && D.pickup.enabled ? D.pickup : null; // null = pickup switched off in catalog.js

function loadDotEnv(file) {
  let txt;
  try { txt = fs.readFileSync(file, "utf8"); } catch { return; }
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    let v = m[2];
    if (/^(["']).*\1$/.test(v)) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  }
}

/* ---------- storage ----------
 * Three backends, same interface. The first one that is set up wins:
 *  - Google Sheets (GOOGLE_SHEET_URL, optional GOOGLE_SHEET_SECRET): orders and messages become rows in a
 *    Google Sheet, through the small Apps Script in google-sheet/Code.gs. Easy for the owner to read.
 *  - Upstash Redis (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN): one Redis hash per collection.
 *  - JSON files in DATA_DIR (default). Not for free hosts like Render, whose disk is wiped on restart.
 * All talk over plain fetch, so there is still nothing to install. Only records that changed are sent.
 * If storage can't be reached, requests fail rather than start from an empty list. */
const env = k => (process.env[k] || "").trim();
const egpPlain = m => +(m / 100).toFixed(2);
const cairoStamp = iso => new Date(iso).toLocaleString("sv-SE", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }); // 2026-12-12 21:59
/* What the owner sees in the Sheet. The last column ("data") holds the full record and is what the site reads back. */
const SHEET_COLUMNS = {
  orders: [
    ["Order", o => o.number], ["Placed (Cairo time)", o => cairoStamp(o.createdAt)], ["Status", o => o.status],
    ["Name", o => o.customer.name], ["Phone", o => o.customer.phone], ["Email", o => o.customer.email || ""],
    ["Area", o => (o.delivery.method === "pickup" ? "PICKUP (free)" : o.delivery.areaName)],
    ["Address", o => (o.delivery.method === "pickup" ? "Pickup: " + (o.delivery.location || "") : [o.delivery.address, o.delivery.details, o.delivery.landmark].filter(Boolean).join(", "))],
    ["Delivery day", o => o.delivery.date], ["Time", o => o.delivery.slotLabel],
    ["Items", o => [...o.items.map(i => `${i.qty} × ${i.name} (${i.variantLabel})`), o.promo ? `Promo ${o.promo.code}: -${egpPlain(o.discountMinor)} EGP` : ""].filter(Boolean).join("\n")],
    ["Subtotal (EGP)", o => egpPlain(o.subtotalMinor)], ["Delivery (EGP)", o => egpPlain(o.deliveryMinor)], ["Total (EGP)", o => egpPlain(o.totalMinor)],
    ["Payment", o => o.paymentLabel], ["Notes", o => o.notes || ""],
  ],
  settings: [
    ["Setting", r => ({ delivery: "Delivery areas and prices (edit in the kitchen dashboard)", menu: "Menu prices and sold-out items (edit in the kitchen dashboard)" }[r.id] || r.id)], ["Updated (Cairo time)", r => cairoStamp(r.updatedAt || r.createdAt)],
  ],
  messages: [
    ["Received (Cairo time)", m => cairoStamp(m.createdAt)], ["Read", m => (m.read ? "yes" : "no")], ["Name", m => m.name],
    ["Contact", m => m.contact], ["Topic", m => m.topic], ["Message", m => m.message],
  ],
};
async function withRetry(label, fn, fatal = () => false) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try { return await fn(); }
    catch (e) { lastErr = e; if (fatal(e)) break; await new Promise(r => setTimeout(r, 400 * (attempt + 1))); }
  }
  throw new Error(label + ": " + lastErr.message);
}
function sheetsBackend(url, secret) {
  const call = (payload, attempts = true) => withRetry("Google Sheet", async () => {
    // Apps Script answers with a redirect; fetch follows it.
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ key: secret || undefined, ...payload }), redirect: "follow", signal: AbortSignal.timeout(25000) });
    const txt = await r.text();
    let j; try { j = JSON.parse(txt); } catch { throw new Error(`HTTP ${r.status}, not JSON. Is the script deployed as a Web app with access "Anyone"?`); }
    if (j.error) throw new Error(j.error);
    return j.result;
  }, e => /Unauthorized|SECRET|Anyone|Unknown sheet/.test(e.message) || !attempts);
  return {
    label: "google-sheet",
    describe: "Google Sheet",
    async load(name) { return ((await call({ action: "read", sheet: name })) || []).map(d => JSON.parse(d)); },
    async save(name, recs) {
      const cols = SHEET_COLUMNS[name];
      // Not retried: a write that timed out may still have landed, and the upsert by id makes a manual retry safe.
      await call({ action: "upsert", sheet: name, headers: ["id", ...cols.map(c => c[0]), "data"], records: recs.map(r => ({ id: r.id, row: [r.id, ...cols.map(c => c[1](r)), JSON.stringify(r)] })) }, false);
    },
  };
}
function redisBackend(url, token, prefix) {
  const cmd = c => withRetry("Upstash", async () => {
    const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(c), signal: AbortSignal.timeout(8000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
    return j.result;
  }, e => /WRONGPASS|NOAUTH|Unauthorized|HTTP 401/.test(e.message));
  return {
    label: "redis",
    describe: `Upstash Redis (${new URL(url).host})`,
    async load(name) { const flat = (await cmd(["HGETALL", `${prefix}:${name}`])) || []; const out = []; for (let i = 1; i < flat.length; i += 2) out.push(JSON.parse(flat[i])); return out; },
    async save(name, recs) { await cmd(["HSET", `${prefix}:${name}`, ...recs.flatMap(r => [r.id, JSON.stringify(r)])]); },
  };
}
const BACKEND =
  env("GOOGLE_SHEET_URL") ? sheetsBackend(env("GOOGLE_SHEET_URL"), env("GOOGLE_SHEET_SECRET")) :
  env("UPSTASH_REDIS_REST_URL") && env("UPSTASH_REDIS_REST_TOKEN") ? redisBackend(env("UPSTASH_REDIS_REST_URL").replace(/\/$/, ""), env("UPSTASH_REDIS_REST_TOKEN"), env("REDIS_PREFIX") || "lokis") :
  null; // null = JSON files

class Store {
  constructor(name) {
    this.name = name; this.file = path.join(CFG.dataDir, name + ".json"); this.queue = Promise.resolve(); this.cache = null;
    this.saved = new Map(); // id -> JSON last written, so only changed records are sent
  }
  async all() {
    if (this.cache) return this.cache;
    if (BACKEND) {
      const list = await BACKEND.load(this.name);
      for (const r of list) this.saved.set(r.id, JSON.stringify(r));
      list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
      return (this.cache = list);
    }
    try { this.cache = JSON.parse(await fsp.readFile(this.file, "utf8")); }
    catch (e) { if (e.code !== "ENOENT") throw e; this.cache = []; }
    return this.cache;
  }
  async persist(list) {
    if (BACKEND) {
      const changed = list.filter(r => this.saved.get(r.id) !== JSON.stringify(r));
      if (!changed.length) return;
      await BACKEND.save(this.name, changed);
      for (const r of changed) this.saved.set(r.id, JSON.stringify(r));
      return;
    }
    const tmp = this.file + "." + process.pid + ".tmp";
    await fsp.writeFile(tmp, JSON.stringify(list, null, 2));
    await fsp.rename(tmp, this.file);
  }
  /* fn gets the array, may mutate it, returns a result; the change is saved after.
     If saving fails, the in-memory copy is dropped so it is reloaded from storage next time. */
  update(fn) {
    const run = async () => {
      const list = await this.all();
      const out = await fn(list);
      try { await this.persist(list); } catch (e) { this.cache = null; this.saved.clear(); throw e; }
      return out;
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }
}
const SERVERLESS = !!process.env.VERCEL; // Vercel runs many short-lived copies of the server
if (!BACKEND) {
  try { fs.mkdirSync(CFG.dataDir, { recursive: true }); }
  catch (e) { console.error(`Can't create the data folder (${e.code}). On Vercel, set up Google Sheet or Upstash storage.`); }
}
const orders = new Store("orders");
const messages = new Store("messages");
const settings = new Store("settings");

/* ---------- helpers ---------- */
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

const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "");
const egp = m => "EGP " + (m / 100).toLocaleString("en-EG", { maximumFractionDigits: 2 });
/* Egyptian mobile, normalised to +201XXXXXXXXX */
function normPhone(raw) {
  const d = String(raw || "").replace(/[\s\-().]/g, "").replace(/^00/, "+");
  const m = d.match(/^(?:\+?20|0)?(1[0125]\d{8})$/);
  return m ? "+20" + m[1] : null;
}
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- delivery calendar (Egypt time; Africa/Cairo covers Alexandria too) ---------- */
function cairoNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: D.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(p => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: +parts.hour + +parts.minute / 60 };
}
function addDays(iso, n) { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
const isFriday = iso => new Date(iso + "T12:00:00Z").getUTCDay() === 5;
function slotsFor(iso, method = "delivery") {
  const now = cairoNow();
  const list = method === "pickup" && PICKUP && Array.isArray(PICKUP.slots) ? PICKUP.slots : D.slots;
  return list.filter(s => !(s.notFriday && isFriday(iso)) && (iso !== now.date || s.from >= now.hour + D.leadHours));
}
function validDates(method = "delivery") {
  const today = cairoNow().date; const out = [];
  for (let i = 0; i < D.daysAhead; i++) { const d = addDays(today, i); if (slotsFor(d, method).length) out.push(d); }
  return out;
}

/* ---------- delivery areas and fees: catalog.js has the defaults, the kitchen dashboard can change them ----------
 * The dashboard saves one record (id "delivery") in the "settings" store: zones with a fee, areas with a zone and
 * an optional fee of their own, the free-delivery threshold and the minimum order. Until it's saved, catalog.js is used. */
const DEFAULT_DELIVERY = {
  zones: D.zones.map(z => ({ id: z.id, name: z.name, nameAr: z.nameAr || "", feeMinor: z.feeMinor })),
  areas: D.areas.map(a => ({ id: a.id, name: a.name, nameAr: a.nameAr || "", zone: a.zone, feeMinor: null, active: true })),
  freeOverMinor: D.freeOverMinor, minOrderMinor: D.minOrderMinor,
};
const SETTINGS_TTL = 30_000; // serverless copies re-read the settings at most this often
let settingsCache = null; // { at, recs: Map id -> record, warning }
/* All saved dashboard settings (records "delivery" and "menu"). If they can't be read (e.g. the Google Sheet
   script is older than this feature), the catalog.js defaults are used and the dashboard shows the warning. */
async function loadSettings() {
  if (settingsCache && ((!SERVERLESS && !settingsCache.warning) || Date.now() - settingsCache.at < SETTINGS_TTL)) return settingsCache;
  let list = [], warning = "";
  try { settings.cache = null; list = await settings.all(); }
  catch (e) {
    warning = /Unknown sheet/.test(e.message) ? "Your Google Sheet script needs a one-time update before changes can be saved (see the note below)." : "Couldn't read the saved settings: " + e.message;
    console.warn("[settings]", e.message);
  }
  settingsCache = { at: warning ? Date.now() - SETTINGS_TTL + 5000 : Date.now(), recs: new Map(list.map(r => [r.id, r])), warning }; // after a failure, try again soon
  return settingsCache;
}
async function saveSetting(rec) {
  try { await settings.update(list => { const i = list.findIndex(r => r.id === rec.id); if (i >= 0) list[i] = { ...rec, createdAt: list[i].createdAt }; else list.push({ ...rec, createdAt: rec.updatedAt }); }); }
  catch (e) {
    if (/Unknown sheet/.test(e.message)) throw new HttpError(409, "Not saved: your Google Sheet script needs a one-time update first. Paste the new google-sheet/Code.gs into Apps Script and deploy a new version (see the note below).");
    throw e;
  }
  settingsCache = null;
}
/* The effective delivery settings: catalog.js defaults with the saved record on top. */
async function deliverySettings() {
  const st = await loadSettings(), rec = st.recs.get("delivery") || null;
  const base = rec || DEFAULT_DELIVERY;
  const zones = base.zones.map(z => ({ ...z }));
  const areas = base.areas.map(a => { const z = zones.find(x => x.id === a.zone); return { ...a, active: a.active !== false, ownFeeMinor: a.feeMinor ?? null, feeMinor: a.feeMinor ?? (z ? z.feeMinor : 0) }; });
  const cfg = { ...D, zones, areas, freeOverMinor: base.freeOverMinor ?? D.freeOverMinor, minOrderMinor: base.minOrderMinor ?? D.minOrderMinor };
  return { cfg, saved: rec ? { updatedAt: rec.updatedAt } : null, warning: st.warning };
}
/* The effective menu: catalog.js products with the saved prices and sold-out switches on top.
   The "menu" record is { products: { slug: { available, variants: { variantId: priceMinor } } } }. */
async function menuSettings() {
  const st = await loadSettings(), rec = st.recs.get("menu") || null, saved = (rec && rec.products) || {};
  const products = CATALOG.products.map(p => {
    const o = saved[p.slug] || {};
    return { ...p, available: typeof o.available === "boolean" ? o.available : p.available !== false,
      variants: p.variants.map(v => ({ ...v, defaultMinor: v.priceMinor, priceMinor: Number.isInteger(o.variants?.[v.id]) ? o.variants[v.id] : v.priceMinor })) };
  });
  return { products, saved: rec ? { updatedAt: rec.updatedAt } : null, warning: st.warning };
}
const menuProducts = async () => (await menuSettings()).products;
const publicMenu = products => ({ products: products.map(p => ({ slug: p.slug, available: p.available, variants: p.variants.map(v => ({ id: v.id, priceMinor: v.priceMinor })) })) });
function cleanMenuSettings(b) {
  const bad = msg => { throw new HttpError(422, msg); };
  if (!b || typeof b.products !== "object" || Array.isArray(b.products)) bad("The list of prices is missing.");
  const out = {};
  for (const p of CATALOG.products) {
    const x = b.products[p.slug]; if (!x) continue;
    const variants = {};
    for (const v of p.variants) {
      const raw = x.variants?.[v.id];
      if (raw === undefined || raw === null || raw === "") continue;
      const n = Number(raw);
      if (!Number.isFinite(n) || n <= 0 || n > 100000) bad(`The price of ${p.name} (${v.label}) must be a number of pounds above 0.`);
      variants[v.id] = Math.round(n * 100);
    }
    out[p.slug] = { available: x.available !== false, variants };
  }
  return { products: out };
}
const deliveryCfg = async () => (await deliverySettings()).cfg;
/* What the shop page needs: active areas only, each with its final fee. */
function publicDelivery(cfg) {
  const areas = cfg.areas.filter(a => a.active).map(a => ({ id: a.id, name: a.name, nameAr: a.nameAr, zone: a.zone, feeMinor: a.feeMinor }));
  const zones = cfg.zones.filter(z => areas.some(a => a.zone === z.id));
  return { zones, areas, freeOverMinor: cfg.freeOverMinor, minOrderMinor: cfg.minOrderMinor };
}
const slugify = s => String(s).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 40);
/* Checks what the dashboard sends and turns it into the record that is saved. Money comes in as EGP (numbers). */
function cleanDeliverySettings(b) {
  const bad = msg => { throw new HttpError(422, msg); };
  const money = (v, what, { allowEmpty = false } = {}) => {
    if (allowEmpty && (v === null || v === undefined || v === "")) return null;
    const n = Number(v);
    if (v === "" || v === null || !Number.isFinite(n) || n < 0 || n > 100000) bad(`${what} must be a number of pounds between 0 and 100,000.`);
    return Math.round(n * 100);
  };
  const used = new Set();
  const newId = (raw, name, prefix) => {
    // ids the dashboard made up for new rows ("new-3") are replaced by one made from the name
    let id = /^[a-z0-9][a-z0-9-]{0,59}$/.test(String(raw || "")) && !/^new-\d+$/.test(raw) ? String(raw) : slugify(name) || prefix;
    if (!/^[a-z0-9]/.test(id)) id = prefix + "-" + id;
    let out = id, n = 2; while (used.has(out)) out = id + "-" + n++;
    used.add(out); return out;
  };
  if (!Array.isArray(b.zones) || !b.zones.length) bad("Add at least one zone.");
  if (b.zones.length > 30) bad("That's too many zones (30 at most).");
  if (!Array.isArray(b.areas)) bad("The list of areas is missing.");
  if (b.areas.length > 300) bad("That's too many areas (300 at most).");
  const zoneIds = new Map(); // id sent by the page -> saved id
  const zones = b.zones.map((z, i) => {
    const name = str(z?.name, 60), nameAr = str(z?.nameAr, 60);
    if (!name && !nameAr) bad(`Zone ${i + 1} needs a name.`);
    const id = newId(z.id, name || "zone-" + (i + 1), "zone");
    zoneIds.set(String(z.id ?? id), id);
    return { id, name: name || nameAr, nameAr: name ? nameAr : "", feeMinor: money(z.fee, `The delivery price of ${name || nameAr}`) };
  });
  const areas = b.areas.map((a, i) => {
    const name = str(a?.name, 60), nameAr = str(a?.nameAr, 60);
    if (!name && !nameAr) bad(`Area ${i + 1} needs a name.`);
    const zone = zoneIds.get(String(a.zone));
    if (!zone) bad(`Choose a zone for ${name || nameAr}.`);
    return { id: newId(a.id, name || "area-" + (i + 1), "area"), name: name || nameAr, nameAr: name ? nameAr : "", zone, feeMinor: money(a.fee, `The delivery price of ${name || nameAr}`, { allowEmpty: true }), active: a.active !== false };
  });
  if (!areas.some(a => a.active)) bad("At least one area must be switched on, or customers can't choose home delivery.");
  return { zones, areas, freeOverMinor: money(b.freeOver, "Free delivery from"), minOrderMinor: money(b.minOrder, "The minimum order") };
}

/* ---------- pricing: the server is the only source of truth ---------- */
/* products: the effective menu (menuProducts()), so prices changed in the dashboard are used */
function priceCart(rawItems, products) {
  if (!Array.isArray(rawItems) || !rawItems.length) throw new HttpError(400, "Your cart is empty.");
  if (rawItems.length > 30) throw new HttpError(400, "Too many different items in one order.");
  const merged = new Map();
  for (const it of rawItems) {
    const p = products.find(x => x.slug === it?.slug);
    const v = p?.variants.find(x => x.id === it?.variant);
    if (!p || !v) throw new HttpError(400, "One of the items in your cart is no longer on the menu. Please refresh and try again.");
    if (p.available === false) throw new HttpError(409, `${p.name} is sold out right now.`);
    const qty = Math.trunc(Number(it.qty));
    if (!(qty >= 1 && qty <= 20)) throw new HttpError(400, "Quantities must be between 1 and 20.");
    const key = p.slug + ":" + v.id;
    const prev = merged.get(key);
    merged.set(key, { slug: p.slug, name: p.name, category: p.category, variant: v.id, variantLabel: v.label, unitMinor: v.priceMinor, qty: Math.min(20, (prev?.qty || 0) + qty) });
  }
  const items = [...merged.values()].map(i => ({ ...i, lineMinor: i.unitMinor * i.qty }));
  const subtotalMinor = items.reduce((s, i) => s + i.lineMinor, 0);
  return { items, subtotalMinor };
}

/* ---------- promo codes (promos.js). Dates are Egypt dates, compared on the server's Egypt clock ---------- */
const PROMO_MSG = {
  invalid: "Sorry, this promo code isn't valid.",
  expired: "This promo code has expired.",
  notStarted: "This promo code isn't active yet.",
  usedUp: "This promo code has reached its usage limit.",
  stacking: "Only one promo code can be used per order.",
};
const normCode = v => (typeof v === "string" ? v.trim().toUpperCase().replace(/\s+/g, "").slice(0, 40) : "");
const findPromo = code => PROMOS.codes.find(p => p.code.toUpperCase() === code);
function promoState(p, today = cairoNow().date) {
  if (!p.isActive) return "inactive";
  if (p.startDate && today < p.startDate) return "scheduled";
  if (p.expirationDate && today > p.expirationDate) return "expired";
  return "active";
}
const promoUses = (p, list) => list.filter(o => o.promo && o.promo.id === p.id && o.status !== "cancelled").length;
/* Throws a 422 with errors.promo when the code can't be used. orderList is only needed for codes with a usage limit. */
function checkPromo(rawCode, { subtotalMinor, orderList } = {}) {
  const code = normCode(rawCode);
  const fail = (msg, reason) => { throw new HttpError(422, msg, { errors: { promo: msg }, reason }); };
  const p = code && findPromo(code);
  if (!p) fail(PROMO_MSG.invalid, "invalid");
  const st = promoState(p);
  if (st === "inactive") fail(PROMO_MSG.invalid, "inactive");
  if (st === "expired") fail(PROMO_MSG.expired, "expired");
  if (st === "scheduled") fail(PROMO_MSG.notStarted, "scheduled");
  if (p.minimumOrderMinor && subtotalMinor != null && subtotalMinor < p.minimumOrderMinor) fail(`This promo code needs an order of at least ${egp(p.minimumOrderMinor)}.`, "minimum");
  if (p.usageLimit != null && orderList && promoUses(p, orderList) >= p.usageLimit) fail(PROMO_MSG.usedUp, "used-up");
  return p;
}
/* What the browser may know about a code once the customer has typed it correctly. */
const publicPromo = p => ({ code: p.code, discountType: p.discountType, discountValue: p.discountValue, minimumOrderMinor: p.minimumOrderMinor || 0, maxDiscountMinor: p.maxDiscountMinor || null, eligible: p.eligible || "all", expirationDate: p.expirationDate });
const promoLabel = p => (p.discountType === "fixed" ? egp(p.discountValue * 100) : p.discountValue + "%");
function readPromoCodes(b) {
  const raw = Array.isArray(b.promoCodes) ? b.promoCodes : b.promoCode ? [b.promoCode] : [];
  const codes = [...new Set(raw.map(normCode).filter(Boolean))];
  if (codes.length > 1 && !PROMOS.allowStacking) throw new HttpError(422, PROMO_MSG.stacking, { errors: { promo: PROMO_MSG.stacking }, reason: "stacking" });
  if (codes.length > 5) throw new HttpError(400, "Too many promo codes.");
  return codes;
}

/* POST /api/promo { code, items }: checks a code and returns its rule so the page can show the discount.
   The order itself is priced again on the server when it's placed. */
async function validatePromo(req) {
  checkOrigin(req);
  limit("promo:" + clientIp(req), 30, 10 * 60_000); // stops guessing codes
  const b = await readJson(req, 10_000);
  const priced = Array.isArray(b.items) && b.items.length ? priceCart(b.items, await menuProducts()) : null;
  const p = findPromo(normCode(b.code));
  const orderList = p && p.usageLimit != null ? await orders.all() : null;
  const promo = checkPromo(b.code, { subtotalMinor: priced ? priced.subtotalMinor : null, orderList });
  const out = { ok: true, promo: publicPromo(promo), message: `Sweet! You've unlocked ${promoLabel(promo)} off your order.` };
  if (priced) out.quote = PRICING.quote({ lines: priced.items, promos: [promo], method: "pickup", delivery: D });
  return out;
}

/* ---------- notifications (optional, never block the customer) ---------- */
function notify(kind, record) {
  const lines = kind === "order"
    ? [`New order ${record.number}`, `${record.customer.name} · ${record.customer.phone}`, ...record.items.map(i => `${i.qty} × ${i.name} (${i.variantLabel}) = ${egp(i.lineMinor)}`),
       record.promo ? `Promo ${record.promo.code}: -${egp(record.discountMinor)}` : "",
       `${record.delivery.method === "pickup" ? "Pickup (free)" : "Delivery " + egp(record.deliveryMinor)} · Total ${egp(record.totalMinor)} · ${record.paymentLabel}`,
       record.delivery.method === "pickup" ? `Pickup: ${record.delivery.location}` : `${record.delivery.areaName}: ${record.delivery.address}`, `${record.delivery.date}, ${record.delivery.slotLabel}`, record.notes ? `Notes: ${record.notes}` : ""]
    : [`New message from ${record.name} (${record.contact})`, `Topic: ${record.topic}`, record.message];
  const text = lines.filter(Boolean).join("\n") + (CFG.siteUrl ? `\n\n${CFG.siteUrl}/admin.html` : "");
  const subject = kind === "order" ? `New order ${record.number} · ${egp(record.totalMinor)}` : `New message: ${record.topic}`;
  const jobs = [];
  if (CFG.notifyWebhook) jobs.push(fetch(CFG.notifyWebhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, content: text, kind, record }) }));
  if (CFG.resendKey && CFG.notifyEmail) jobs.push(fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + CFG.resendKey, "Content-Type": "application/json" }, body: JSON.stringify({ from: CFG.mailFrom, to: CFG.notifyEmail.split(",").map(s => s.trim()), subject, text, ...(kind === "message" && EMAIL_RE.test(record.contact) ? { reply_to: record.contact } : {}) }) }));
  return Promise.allSettled(jobs.map(j => j.then(r => { if (!r.ok) throw new Error("HTTP " + r.status); }))).then(rs => rs.forEach(r => r.status === "rejected" && console.warn(`[notify] ${kind} failed:`, r.reason?.message)));
}

/* ---------- public API ---------- */
async function createOrder(req) {
  checkOrigin(req);
  limit("order:" + clientIp(req), 8, 10 * 60_000);
  const b = await readJson(req);
  if (str(b.website, 100)) return { fake: true }; // honeypot: bots fill hidden fields
  const errors = {};
  const c = b.customer || {}, dl = b.delivery || {};
  const name = str(c.name, 80), phone = normPhone(c.phone), email = str(c.email, 120);
  if (name.length < 2) errors.name = "Please tell us your name.";
  if (!phone) errors.phone = "Enter an Egyptian mobile number, like 010 1234 5678.";
  if (email && !EMAIL_RE.test(email)) errors.email = "That email doesn't look right.";
  const method = dl.method === "pickup" ? "pickup" : "delivery";
  if (method === "pickup" && !PICKUP) throw new HttpError(422, "Pickup isn't available right now. Please choose home delivery.", { errors: { method: "Pickup isn't available right now. Please choose home delivery." } });
  const DC = await deliveryCfg();
  const area = method === "delivery" ? DC.areas.find(a => a.id === dl.area && a.active) : null;
  if (method === "delivery" && !area) errors.area = "Choose your delivery area.";
  const address = method === "delivery" ? str(dl.address, 200) : "", details = method === "delivery" ? str(dl.details, 120) : "", landmark = method === "delivery" ? str(dl.landmark, 120) : "";
  if (method === "delivery" && address.length < 5) errors.address = "Add your street and building.";
  const dates = validDates(method);
  const date = str(dl.date, 10);
  if (!dates.includes(date)) errors.date = method === "pickup" ? "Choose a pickup day." : "Choose a delivery day.";
  const slot = date && dates.includes(date) ? slotsFor(date, method).find(s => s.id === dl.slot) : null;
  if (!slot) errors.slot = method === "pickup" ? "Choose an available pickup time." : "Choose an available delivery time.";
  const pay = D.payments.find(p => p.id === b.payment);
  if (!pay) errors.payment = "Choose how you'd like to pay.";
  const notes = str(b.notes, 500);

  const { items, subtotalMinor } = priceCart(b.items, await menuProducts());
  if (subtotalMinor < DC.minOrderMinor) throw new HttpError(400, `The minimum order is ${egp(DC.minOrderMinor)}.`);
  // Promo codes: only the code is taken from the browser. Whether it works, and the discount, are decided here.
  let codes = [];
  try { codes = readPromoCodes(b); for (const c of codes) checkPromo(c, { subtotalMinor }); } // usage limits are checked again below, while the orders list is locked
  catch (e) { if (e.extra?.errors?.promo) errors.promo = e.extra.errors.promo; else throw e; }
  if (Object.keys(errors).length) throw new HttpError(422, "Please check the highlighted fields.", { errors });

  const record = await orders.update(list => {
    const promos = codes.map(c => checkPromo(c, { subtotalMinor, orderList: list }));
    const q = PRICING.quote({ lines: items, promos, method, area, delivery: DC });
    if (q.totalMinor < 0 || q.discountMinor > q.subtotalMinor) throw new HttpError(500, "Order total didn't add up.");
    const today = cairoNow().date.replace(/-/g, "").slice(2);
    const n = list.filter(o => o.number.startsWith("LK-" + today)).length + 1;
    const p0 = promos[0] || null;
    const o = {
      id: crypto.randomUUID(), number: `LK-${today}-${String(n).padStart(3, "0")}`, createdAt: new Date().toISOString(), status: "new",
      customer: { name, phone, email: email || null },
      delivery: method === "pickup"
        ? { method, areaId: null, areaName: "Pickup", address: "", details: "", landmark: "", location: PICKUP.location, date, slot: slot.id, slotLabel: slot.label }
        : { method, areaId: area.id, areaName: area.name, address, details, landmark, date, slot: slot.id, slotLabel: slot.label },
      items,
      subtotalMinor: q.subtotalMinor,
      promoCodeId: p0 ? p0.id : null,
      promo: p0 ? { id: p0.id, code: p0.code, discountType: p0.discountType, discountValue: p0.discountValue } : null,
      ...(promos.length > 1 ? { promos: promos.map((p, i) => ({ id: p.id, code: p.code, discountMinor: q.promos[i].discountMinor })) } : {}),
      discountMinor: q.discountMinor,
      deliveryMinor: q.deliveryMinor, totalMinor: q.totalMinor,
      payment: pay.id, paymentLabel: method === "pickup" ? pay.pickupLabel || pay.label : pay.label, notes,
      history: [{ status: "new", at: new Date().toISOString() }],
    };
    list.push(o); return o;
  });
  console.log(`[order] ${record.number} ${egp(record.totalMinor)} from ${name}`);
  const sent = notify("order", record);
  if (SERVERLESS) await sent; // a serverless copy may stop as soon as it replies
  return { ok: true, order: publicOrder(record) };
}
const publicOrder = o => ({ number: o.number, createdAt: o.createdAt, status: o.status, customer: { name: o.customer.name, phone: o.customer.phone }, delivery: o.delivery, items: o.items, subtotalMinor: o.subtotalMinor, promo: o.promo ? { code: o.promo.code, discountType: o.promo.discountType, discountValue: o.promo.discountValue } : null, discountMinor: o.discountMinor || 0, deliveryMinor: o.deliveryMinor, totalMinor: o.totalMinor, payment: o.payment, paymentLabel: o.paymentLabel, notes: o.notes });

async function createMessage(req) {
  checkOrigin(req);
  limit("msg:" + clientIp(req), 5, 10 * 60_000);
  const b = await readJson(req);
  if (str(b.website, 100)) return { ok: true };
  const name = str(b.name, 80), contact = str(b.contact, 120), message = str(b.message, 1000);
  const TOPICS = ["General question", "Custom or bulk order", "Birthday or event", "Feedback"];
  const topic = TOPICS.includes(b.topic) ? b.topic : TOPICS[0];
  const errors = {};
  if (name.length < 2) errors.name = "Please tell us your name.";
  const phone = normPhone(contact);
  if (!contact) errors.contact = "Add a phone number or email so we can reply.";
  else if (!phone && !EMAIL_RE.test(contact)) errors.contact = "That doesn't look like a valid phone number or email.";
  if (message.length < 10) errors.message = "Your message needs at least 10 characters.";
  if (Object.keys(errors).length) throw new HttpError(422, "Please check the highlighted fields.", { errors });
  const rec = await messages.update(list => { const m = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), name, contact: phone || contact, topic, message, read: false }; list.push(m); return m; });
  console.log(`[message] from ${name}: ${topic}`);
  const sent = notify("message", rec);
  if (SERVERLESS) await sent;
  return { ok: true };
}

/* ---------- admin ---------- */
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
function cookie(req, name) { const m = (req.headers.cookie || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)")); return m ? m[1] : null; }
function isSecure(req) { return req.socket.encrypted || (CFG.trustProxy && req.headers["x-forwarded-proto"] === "https"); }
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

async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  if (p === "/api/health" && m === "GET") return send(res, 200, { ok: true, storage: BACKEND ? BACKEND.label : "files", time: new Date().toISOString() });
  if (p === "/api/delivery-slots" && m === "GET") { const meth = url.searchParams.get("method") === "pickup" ? "pickup" : "delivery"; return send(res, 200, { dates: validDates(meth).map(d => ({ date: d, slots: slotsFor(d, meth).map(s => s.id) })) }); }
  if (p === "/api/menu" && m === "GET") return send(res, 200, publicMenu(await menuProducts()));
  if (p === "/api/delivery" && m === "GET") return send(res, 200, publicDelivery(await deliveryCfg()));
  if (p === "/api/promo" && m === "POST") return send(res, 200, await validatePromo(req));
  if (p === "/api/orders" && m === "POST") return send(res, 201, await createOrder(req));
  if (p === "/api/contact" && m === "POST") return send(res, 201, await createMessage(req));

  if (p === "/api/admin/login" && m === "POST") return adminLogin(req, res);
  if (p === "/api/admin/logout" && m === "POST") { return send(res, 200, { ok: true }, { "Set-Cookie": "lk_admin=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0" }); }
  if (p.startsWith("/api/admin/")) {
    requireAdmin(req);
    if (m !== "GET") checkOrigin(req);
    if (p === "/api/admin/me" && m === "GET") return send(res, 200, { ok: true });
    if (p === "/api/admin/orders" && m === "GET") return send(res, 200, { orders: [...await orders.all()].reverse(), statuses: STATUSES });
    if (p === "/api/admin/messages" && m === "GET") return send(res, 200, { messages: [...await messages.all()].reverse() });
    if (p === "/api/admin/promos" && m === "GET") {
      const list = await orders.all(), today = cairoNow().date;
      return send(res, 200, { today, allowStacking: !!PROMOS.allowStacking, promos: PROMOS.codes.map(c => {
        const used = list.filter(o => o.promo && o.promo.id === c.id && o.status !== "cancelled");
        return { ...c, status: promoState(c, today), usageCount: used.length, discountGivenMinor: used.reduce((s, o) => s + (o.discountMinor || 0), 0) };
      }) });
    }
    if (p === "/api/admin/delivery" && m === "GET") {
      const s = await deliverySettings();
      return send(res, 200, { ...s.cfg, areas: s.cfg.areas.map(a => ({ ...a, feeMinor: a.ownFeeMinor })), pickup: undefined, payments: undefined, slots: undefined, saved: s.saved, warning: s.warning, storage: BACKEND ? BACKEND.label : "files" });
    }
    if (p === "/api/admin/delivery" && m === "PUT") {
      await saveSetting({ id: "delivery", ...cleanDeliverySettings(await readJson(req, 100_000)), updatedAt: new Date().toISOString() });
      const s = await deliverySettings();
      return send(res, 200, { ok: true, saved: s.saved, ...publicDelivery(s.cfg) });
    }
    if (p === "/api/admin/menu" && m === "GET") {
      const s = await menuSettings();
      return send(res, 200, { categories: CATALOG.categories.map(c => ({ slug: c.slug, name: c.name })), products: s.products.map(p => ({ slug: p.slug, name: p.name, category: p.category, available: p.available, image: (p.images[0] || {}).src || "", variants: p.variants.map(v => ({ id: v.id, label: v.label, priceMinor: v.priceMinor, defaultMinor: v.defaultMinor })) })), saved: s.saved, warning: s.warning });
    }
    if (p === "/api/admin/menu" && m === "PUT") {
      await saveSetting({ id: "menu", ...cleanMenuSettings(await readJson(req, 50_000)), updatedAt: new Date().toISOString() });
      const s = await menuSettings();
      return send(res, 200, { ok: true, saved: s.saved, ...publicMenu(s.products) });
    }
    let mm;
    if ((mm = p.match(/^\/api\/admin\/orders\/([\w-]+)$/)) && m === "PATCH") {
      const b = await readJson(req, 2000);
      if (!STATUSES.includes(b.status)) throw new HttpError(400, "Unknown status.");
      const o = await orders.update(list => { const o = list.find(x => x.id === mm[1]); if (!o) return null; if (o.status !== b.status) { o.status = b.status; o.history.push({ status: b.status, at: new Date().toISOString() }); } return o; });
      return o ? send(res, 200, { order: o }) : send(res, 404, { error: "Order not found." });
    }
    if ((mm = p.match(/^\/api\/admin\/messages\/([\w-]+)$/)) && m === "PATCH") {
      const b = await readJson(req, 2000);
      const r = await messages.update(list => { const x = list.find(y => y.id === mm[1]); if (x) x.read = !!b.read; return x; });
      return r ? send(res, 200, { message: r }) : send(res, 404, { error: "Message not found." });
    }
  }
  throw new HttpError(404, "Not found.");
}

/* ---------- static files ---------- */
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
if (require.main === module) {
  server.listen(CFG.port, CFG.host, () => {
    console.log(`Loki's Cookies running at http://localhost:${CFG.port}`);
    console.log(BACKEND ? `Storage: ${BACKEND.describe}` : `Data folder: ${CFG.dataDir} (lost on restart on free hosts like Render)`);
    console.log(CFG.adminPassword ? "Admin: /admin.html" : "Admin is OFF (set ADMIN_PASSWORD to turn it on)");
    if (!CFG.notifyWebhook && !(CFG.resendKey && CFG.notifyEmail)) console.log("Notifications: none set, orders and messages are only saved and shown in admin");
  });
}
// The export is the request handler itself, so hosts that load this file as the whole app
// (Vercel's "Node" preset imports it and calls the exported function for every request) work
// too. The named helpers stay available as properties for api/index.js and tests.
module.exports = Object.assign(handler, { server, handler, priceCart, normPhone, validDates, slotsFor, checkPromo, promoState });
