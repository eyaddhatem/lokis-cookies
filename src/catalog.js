"use strict";
/* The menu, delivery rules and promo codes, shared by every part of the server.
 * catalog.js and pricing.js live in public/js/ because the browser loads them too.
 * The promo list lives in config/promos.js, outside public/, so customers can't read it. */
const CATALOG = require("../public/js/catalog.js");
const PRICING = require("../public/js/pricing.js");
const PROMOS = require("../config/promos.js");
const D = CATALOG.delivery;
const PICKUP = D.pickup && D.pickup.enabled ? D.pickup : null; // null = pickup switched off in catalog.js

module.exports = { CATALOG, PRICING, PROMOS, D, PICKUP };
