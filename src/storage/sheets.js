"use strict";
/* Google Sheets storage: orders, messages and settings become rows in the owner's Google Sheet,
 * through the small Apps Script web app in google-sheet/Code.gs. */
const { withRetry } = require("./retry.js");
const { egpPlain, cairoStamp } = require("../lib/format.js");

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

module.exports = { sheetsBackend, SHEET_COLUMNS };
