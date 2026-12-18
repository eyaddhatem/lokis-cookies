"use strict";
const { HttpError } = require("../lib/http.js");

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

module.exports = { priceCart };
