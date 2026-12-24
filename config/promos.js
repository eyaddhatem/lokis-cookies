/* Promo codes. Read by the server only: this file is not in public/, so customers can't see the list of codes.
 *
 * To add a code, copy the LOKI20 block, give it a new id and code, then redeploy (or restart the server).
 * To stop a code early, set isActive: false.
 *
 * Fields (one row of the PROMO_CODES table):
 *   id                 never changes; orders keep it as promoCodeId
 *   code               what the customer types (not case-sensitive)
 *   discountType       "percentage" (discountValue 20 = 20% off) or "fixed" (discountValue 50 = EGP 50 off)
 *   discountValue      see above
 *   startDate          first day it works, Egypt date (Africa/Cairo), "YYYY-MM-DD"
 *   expirationDate     last day it works, Egypt date, inclusive: it stops at midnight Egypt time at the end of this day
 *   isActive           false switches it off straight away
 *   usageLimit         most orders that may use it (cancelled orders don't count); null = no limit
 *   minimumOrderMinor  smallest products subtotal, in piastres (20000 = EGP 200); 0 = none
 *   maxDiscountMinor   optional cap on the discount, in piastres; null = no cap
 *   eligible           "all", or { products: ["loki-classic"], categories: ["cookie-boxes"] } for only those,
 *                      or { except: ["christmas-boxes"] } for everything outside those categories
 *   createdAt          when it was set up
 * usage_count isn't stored here: the server counts the saved orders that used the code.
 */
module.exports = {
  allowStacking: false, // true would let one order use several codes; the checkout only offers one code either way
  codes: [
    {
      id: "promo-loki20",
      code: "LOKI20",
      discountType: "percentage",
      discountValue: 20,
      startDate: "2026-12-14",
      expirationDate: "2027-01-03",
      isActive: true,
      usageLimit: null,
      minimumOrderMinor: 0,
      maxDiscountMinor: null,
      eligible: { except: ["christmas-boxes"] }, // the Christmas boxes are already reduced
      createdAt: "2026-12-14T00:00:00+02:00",
    },
  ],
};
