"use strict";
const { CFG } = require("../config.js");
const { egp, EMAIL_RE } = require("../lib/format.js");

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

module.exports = { notify };
