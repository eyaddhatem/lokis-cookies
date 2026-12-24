/* Shared order maths: loaded by the browser (window.LOKI_PRICING) for the live order summary, and by
 * server.js, which recalculates every order itself and never uses totals sent by the browser.
 * All amounts are in piastres (7500 = EGP 75).
 *
 *   discount = eligible subtotal x percentage   (each code at most once)
 *   delivery = 0 for pickup; otherwise the area's fee, or 0 once the discounted subtotal reaches delivery.freeOverMinor
 *   total    = subtotal - discount + delivery   (never below 0)
 */
(function (root) {
  function isEligible(promo, line) {
    var e = promo.eligible;
    if (!e || e === "all") return true;
    if (e.except) return e.except.indexOf(line.category) < 0;
    return (e.products || []).indexOf(line.slug) >= 0 || (e.categories || []).indexOf(line.category) >= 0;
  }

  /* promo: { code, discountType: "percentage" | "fixed", discountValue, minimumOrderMinor, maxDiscountMinor, eligible }
     lines: [{ slug, category, lineMinor }] */
  function promoDiscount(promo, lines, subtotalMinor) {
    var eligibleMinor = 0;
    lines.forEach(function (l) { if (isEligible(promo, l)) eligibleMinor += l.lineMinor; });
    if (promo.minimumOrderMinor && subtotalMinor < promo.minimumOrderMinor) return { eligibleMinor: eligibleMinor, discountMinor: 0, belowMinimum: true };
    var d = promo.discountType === "fixed" ? Math.round(promo.discountValue * 100) : Math.round(eligibleMinor * promo.discountValue / 100);
    if (promo.maxDiscountMinor) d = Math.min(d, promo.maxDiscountMinor);
    d = Math.max(0, Math.min(d, eligibleMinor));
    return { eligibleMinor: eligibleMinor, discountMinor: d, belowMinimum: false };
  }

  /* method: "delivery" | "pickup"; area: { feeMinor } or null when not chosen yet. deliveryMinor is null until an area is chosen. */
  function quote(opts) {
    var lines = opts.lines || [], promos = (opts.promos || []).filter(Boolean), cfg = opts.delivery || {};
    var subtotalMinor = 0;
    lines.forEach(function (l) { subtotalMinor += l.lineMinor; });
    var discountMinor = 0, applied = [];
    promos.forEach(function (p) {
      var r = promoDiscount(p, lines, subtotalMinor);
      var d = Math.min(r.discountMinor, subtotalMinor - discountMinor); // stacked codes can never go below zero
      discountMinor += d;
      applied.push({ code: p.code, discountMinor: d, eligibleMinor: r.eligibleMinor, belowMinimum: r.belowMinimum });
    });
    var afterDiscountMinor = subtotalMinor - discountMinor;
    var deliveryMinor;
    if (opts.method === "pickup") deliveryMinor = 0;
    else if (!opts.area) deliveryMinor = null;
    else deliveryMinor = cfg.freeOverMinor && afterDiscountMinor >= cfg.freeOverMinor ? 0 : opts.area.feeMinor;
    return {
      subtotalMinor: subtotalMinor,
      discountMinor: discountMinor,
      afterDiscountMinor: afterDiscountMinor,
      deliveryMinor: deliveryMinor,
      totalMinor: Math.max(0, afterDiscountMinor + (deliveryMinor || 0)),
      promos: applied,
    };
  }

  var PRICING = { quote: quote, promoDiscount: promoDiscount, isEligible: isEligible };
  if (typeof module !== "undefined" && module.exports) module.exports = PRICING; else root.LOKI_PRICING = PRICING;
})(this);
