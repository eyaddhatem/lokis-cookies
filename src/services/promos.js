"use strict";
const { PROMOS } = require("../catalog.js");
const { HttpError } = require("../lib/http.js");
const { egp } = require("../lib/format.js");
const { cairoNow } = require("./calendar.js");

/* ---------- promo codes (config/promos.js). Dates are Egypt dates, compared on the server's Egypt clock ---------- */
const PROMO_MSG = {
  invalid: "Sorry, this promo code isn't valid.",
  expired: "This promo code has expired.",
  notStarted: "This promo code isn't active yet.",
  usedUp: "This promo code has reached its usage limit.",
  notForCart: "This promo code doesn't apply to the items in your cart.",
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

module.exports = { PROMO_MSG, normCode, findPromo, promoState, promoUses, checkPromo, publicPromo, promoLabel, readPromoCodes };
