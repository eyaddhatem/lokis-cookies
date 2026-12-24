"use strict";
const { SERVERLESS } = require("../config.js");
const { CATALOG, D } = require("../catalog.js");
const { settings } = require("../storage/index.js");
const { HttpError } = require("../lib/http.js");
const { str, slugify } = require("../lib/format.js");
const { cairoNow } = require("./calendar.js");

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
  const today = cairoNow().date;
  const products = CATALOG.products.filter(p => CATALOG.onMenu(p, today)).map(p => {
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

module.exports = { deliverySettings, menuSettings, menuProducts, publicMenu, cleanMenuSettings, deliveryCfg, publicDelivery, cleanDeliverySettings, saveSetting };
