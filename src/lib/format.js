"use strict";
/* Text, money, phone and date formatting shared by the server. Money is always in piastres (7500 = EGP 75). */
const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "");
const egp = m => "EGP " + (m / 100).toLocaleString("en-EG", { maximumFractionDigits: 2 });
const egpPlain = m => +(m / 100).toFixed(2);
const cairoStamp = iso => new Date(iso).toLocaleString("sv-SE", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }); // 2026-12-12 21:59
/* Egyptian mobile, normalised to +201XXXXXXXXX */
function normPhone(raw) {
  const d = String(raw || "").replace(/[\s\-().]/g, "").replace(/^00/, "+");
  const m = d.match(/^(?:\+?20|0)?(1[0125]\d{8})$/);
  return m ? "+20" + m[1] : null;
}
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const slugify = s => String(s).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 40);

module.exports = { str, egp, egpPlain, cairoStamp, normPhone, EMAIL_RE, slugify };
