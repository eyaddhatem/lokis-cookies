"use strict";
const { D, PICKUP } = require("../catalog.js");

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

module.exports = { cairoNow, addDays, isFriday, slotsFor, validDates };
