"use strict";
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { setupEnv } = require("./helpers.js");
const dataDir = setupEnv(); // file storage in a temporary folder, no network
after(() => require("node:fs").rmSync(dataDir, { recursive: true, force: true }));
const app = require("../server.js");
const CATALOG = require("../public/js/catalog.js");

test("normPhone accepts Egyptian mobiles in common formats", () => {
  for (const raw of ["01012345678", "010 1234 5678", "+201012345678", "00201012345678", "(010) 1234-5678"]) assert.equal(app.normPhone(raw), "+201012345678", raw);
  for (const raw of ["", "12345", "01312345678", "+1 555 123 4567"]) assert.equal(app.normPhone(raw), null, raw);
});

test("priceCart merges lines and ignores browser prices", () => {
  const p = CATALOG.products[0], v = p.variants[0];
  const r = app.priceCart([{ slug: p.slug, variant: v.id, qty: 2, priceMinor: 1 }, { slug: p.slug, variant: v.id, qty: 1 }], CATALOG.products);
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].qty, 3);
  assert.equal(r.subtotalMinor, v.priceMinor * 3);
});

test("priceCart rejects bad carts", () => {
  assert.throws(() => app.priceCart([], CATALOG.products), /empty/);
  assert.throws(() => app.priceCart([{ slug: "nope", variant: "x", qty: 1 }], CATALOG.products), /no longer on the menu/);
  const p = CATALOG.products[0];
  assert.throws(() => app.priceCart([{ slug: p.slug, variant: p.variants[0].id, qty: 0 }], CATALOG.products), /between 1 and 20/);
});

test("promoState follows start and end dates", () => {
  const p = { isActive: true, startDate: "2026-12-14", expirationDate: "2027-01-03" };
  assert.equal(app.promoState(p, "2026-12-13"), "scheduled");
  assert.equal(app.promoState(p, "2026-12-14"), "active");
  assert.equal(app.promoState(p, "2027-01-03"), "active");
  assert.equal(app.promoState(p, "2027-01-04"), "expired");
  assert.equal(app.promoState({ ...p, isActive: false }, "2026-12-20"), "inactive");
});

test("validDates only lists days with a free slot", () => {
  const dates = app.validDates();
  assert.ok(dates.length > 0);
  for (const d of dates) assert.ok(app.slotsFor(d).length > 0, d);
});

test("shared pricing maths", () => {
  const PRICING = require("../public/js/pricing.js");
  const q = PRICING.quote({ lines: [{ slug: "a", category: "c", lineMinor: 10000 }], promos: [{ code: "X", discountType: "percentage", discountValue: 20 }], method: "pickup", delivery: CATALOG.delivery });
  assert.equal(q.discountMinor, 2000);
  assert.equal(q.deliveryMinor, 0);
  assert.equal(q.totalMinor, 8000);
});

test("seasonal products stay on the menu through their last day", () => {
  const boxes = CATALOG.products.filter(p => p.category === "christmas-boxes");
  assert.equal(boxes.length, 4);
  for (const b of boxes) {
    assert.equal(CATALOG.onMenu(b, "2027-01-07"), true);
    assert.equal(CATALOG.onMenu(b, "2027-01-08"), false);
  }
  assert.equal(CATALOG.onMenu(CATALOG.products[0], "2030-01-01"), true);
});

test("each Christmas box costs less than its contents bought one by one", () => {
  for (const b of CATALOG.products.filter(p => p.contents)) {
    const apart = b.contents.reduce((s, c) => s + CATALOG.products.find(p => p.slug === c.slug).variants.find(v => v.id === c.variant).priceMinor * c.qty, 0);
    assert.ok(b.variants[0].priceMinor < apart, b.name);
  }
});

test("LOKI20 skips the Christmas boxes", () => {
  const PRICING = require("../public/js/pricing.js");
  const promo = require("../config/promos.js").codes.find(p => p.code === "LOKI20");
  const lines = [{ slug: "snowman-box", category: "christmas-boxes", lineMinor: 29900 }, { slug: "loki-classic", category: "classic", lineMinor: 7500 }];
  const q = PRICING.quote({ lines, promos: [promo], method: "pickup", delivery: CATALOG.delivery });
  assert.equal(q.discountMinor, 1500);
  assert.equal(q.totalMinor, 35900);
});
