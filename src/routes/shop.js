"use strict";
/* What customers' browsers call: promo check, placing an order, the contact form. */
const crypto = require("node:crypto");
const { SERVERLESS } = require("../config.js");
const { PRICING, D, PICKUP } = require("../catalog.js");
const { orders, messages } = require("../storage/index.js");
const { HttpError, clientIp, readJson, checkOrigin, limit } = require("../lib/http.js");
const { str, egp, normPhone, EMAIL_RE } = require("../lib/format.js");
const { cairoNow, slotsFor, validDates } = require("../services/calendar.js");
const { menuProducts, deliveryCfg } = require("../services/settings.js");
const { priceCart } = require("../services/cart.js");
const { PROMO_MSG, normCode, findPromo, checkPromo, publicPromo, promoLabel, readPromoCodes } = require("../services/promos.js");
const { notify } = require("../services/notify.js");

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
  if (priced) {
    out.quote = PRICING.quote({ lines: priced.items, promos: [promo], method: "pickup", delivery: D });
    if (!out.quote.promos[0].eligibleMinor) throw new HttpError(422, PROMO_MSG.notForCart, { errors: { promo: PROMO_MSG.notForCart }, reason: "not-eligible" });
  }
  return out;
}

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

module.exports = { validatePromo, createOrder, createMessage, publicOrder };
