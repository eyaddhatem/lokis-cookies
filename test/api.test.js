"use strict";
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { startServer, PASSWORD } = require("./helpers.js");
const CATALOG = require("../public/js/catalog.js");

let srv;
before(async () => { srv = await startServer(); });
after(() => srv.stop());

const firstProduct = CATALOG.products.find(p => p.available !== false);
const variant = firstProduct.variants[0];
const area = CATALOG.delivery.areas[0];
// enough to pass the minimum order
const qty = Math.min(20, Math.ceil((CATALOG.delivery.minOrderMinor + 1) / variant.priceMinor));

async function nextSlot(method = "delivery") {
  const r = await srv.request(`/api/delivery-slots?method=${method}`);
  assert.equal(r.status, 200);
  const d = r.json.dates[0];
  return { date: d.date, slot: d.slots[0] };
}
function orderBody(extra = {}) {
  return { customer: { name: "Test Customer", phone: "010 1234 5678" }, delivery: { method: "delivery", area: area.id, address: "12 Test Street, Building 4" }, payment: "cash", items: [{ slug: firstProduct.slug, variant: variant.id, qty }], ...extra };
}

test("health reports file storage", async () => {
  const r = await srv.request("/api/health");
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.equal(r.json.storage, "files");
});

test("public menu and delivery settings", async () => {
  const menu = await srv.request("/api/menu");
  assert.equal(menu.status, 200);
  assert.equal(menu.json.products.length, CATALOG.products.filter(p => CATALOG.onMenu(p, new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date()))).length);
  const dl = await srv.request("/api/delivery");
  assert.equal(dl.status, 200);
  assert.ok(dl.json.areas.some(a => a.id === area.id));
  assert.equal(dl.json.minOrderMinor, CATALOG.delivery.minOrderMinor);
});

test("static files are served, path traversal is not", async () => {
  const home = await srv.request("/");
  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-type"), /text\/html/);
  for (const f of ["/admin.html", "/js/catalog.js", "/js/pricing.js"]) assert.equal((await srv.request(f)).status, 200, f);
  assert.equal((await srv.request("/../server.js")).status, 404);
  assert.notEqual((await srv.request("/%2e%2e/server.js")).status, 200);
  assert.equal((await srv.request("/config/promos.js")).status, 404);
});

test("unknown API route is 404", async () => {
  assert.equal((await srv.request("/api/nope")).status, 404);
});

test("Vercel rewritten address is mapped back", async () => {
  const r = await srv.request("/api/index?path=health");
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
});

test("order validation errors", async () => {
  const r = await srv.request("/api/orders", { method: "POST", body: { customer: {}, delivery: {}, items: [{ slug: firstProduct.slug, variant: variant.id, qty }] } });
  assert.equal(r.status, 422);
  for (const k of ["name", "phone", "area", "address", "date", "slot", "payment"]) assert.ok(r.json.errors[k], k);
});

test("cross-site order is refused", async () => {
  const r = await srv.request("/api/orders", { method: "POST", body: orderBody(), headers: { Origin: "https://evil.example" } });
  assert.equal(r.status, 403);
});

test("promo check", async () => {
  const bad = await srv.request("/api/promo", { method: "POST", body: { code: "NOPE" } });
  assert.equal(bad.status, 422);
  assert.ok(bad.json.errors.promo);
});

test("contact message is saved", async () => {
  const r = await srv.request("/api/contact", { method: "POST", body: { name: "Tester", contact: "01012345678", topic: "Feedback", message: "Lovely cookies, thank you!" } });
  assert.equal(r.status, 201);
});

let placed;
test("order is priced on the server and saved", async () => {
  const when = await nextSlot();
  const r = await srv.request("/api/orders", { method: "POST", body: orderBody({ delivery: { ...orderBody().delivery, ...when }, items: [{ slug: firstProduct.slug, variant: variant.id, qty, priceMinor: 1 }] }) });
  assert.equal(r.status, 201, r.text);
  const o = r.json.order;
  assert.match(o.number, /^LK-\d{6}-001$/);
  assert.equal(o.subtotalMinor, variant.priceMinor * qty);
  assert.equal(o.customer.phone, "+201012345678");
  assert.equal(o.totalMinor, o.subtotalMinor - o.discountMinor + o.deliveryMinor);
  placed = o;
});

test("admin needs a password", async () => {
  assert.equal((await srv.request("/api/admin/orders")).status, 401);
  assert.equal((await srv.request("/api/admin/login", { method: "POST", body: { password: "wrong" } })).status, 401);
});

test("admin can sign in, list and update orders and messages", async () => {
  const login = await srv.request("/api/admin/login", { method: "POST", body: { password: PASSWORD } });
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const h = { Cookie: cookie };
  assert.equal((await srv.request("/api/admin/me", { headers: h })).status, 200);
  const list = await srv.request("/api/admin/orders", { headers: h });
  assert.equal(list.status, 200);
  assert.equal(list.json.orders[0].number, placed.number);
  const id = list.json.orders[0].id;
  const upd = await srv.request(`/api/admin/orders/${id}`, { method: "PATCH", body: { status: "confirmed" }, headers: h });
  assert.equal(upd.status, 200);
  assert.equal(upd.json.order.status, "confirmed");
  const msgs = await srv.request("/api/admin/messages", { headers: h });
  assert.equal(msgs.json.messages.length, 1);
  for (const p of ["promos", "delivery", "menu"]) assert.equal((await srv.request(`/api/admin/${p}`, { headers: h })).status, 200, p);
});

test("admin menu price change reaches the shop", async () => {
  const login = await srv.request("/api/admin/login", { method: "POST", body: { password: PASSWORD } });
  const h = { Cookie: login.headers.get("set-cookie").split(";")[0] };
  const put = await srv.request("/api/admin/menu", { method: "PUT", body: { products: { [firstProduct.slug]: { available: true, variants: { [variant.id]: 99 } } } }, headers: h });
  assert.equal(put.status, 200, put.text);
  const menu = await srv.request("/api/menu");
  const p = menu.json.products.find(x => x.slug === firstProduct.slug);
  assert.equal(p.variants.find(v => v.id === variant.id).priceMinor, 9900);
});
