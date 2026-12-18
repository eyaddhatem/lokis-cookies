"use strict";
/* Every /api/... address, in one place. */
const { CATALOG, PROMOS } = require("./catalog.js");
const { BACKEND, orders, messages } = require("./storage/index.js");
const { send, HttpError, readJson, checkOrigin } = require("./lib/http.js");
const { cairoNow, slotsFor, validDates } = require("./services/calendar.js");
const { deliverySettings, menuSettings, menuProducts, publicMenu, cleanMenuSettings, deliveryCfg, publicDelivery, cleanDeliverySettings, saveSetting } = require("./services/settings.js");
const { promoState } = require("./services/promos.js");
const { validatePromo, createOrder, createMessage } = require("./routes/shop.js");
const { requireAdmin, adminLogin, STATUSES } = require("./routes/admin.js");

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

module.exports = { api };
