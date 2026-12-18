/*
 * Loki's Cookies server. Zero dependencies: needs Node.js 18 or newer.
 *
 *   npm start            (or: node server.js, then open http://localhost:3000)
 *
 * The code lives in src/ (see docs/architecture.md). This file stays at the top of the project because
 * Vercel's "Node" preset loads it as the app, and START-HERE.bat runs it on Windows.
 * Settings come from environment variables or a .env file next to this one. See .env.example.
 */
"use strict";
const { CFG } = require("./src/config.js");
const { BACKEND } = require("./src/storage/index.js");
const { handler, server } = require("./src/app.js");
const { priceCart } = require("./src/services/cart.js");
const { normPhone } = require("./src/lib/format.js");
const { validDates, slotsFor } = require("./src/services/calendar.js");
const { checkPromo, promoState } = require("./src/services/promos.js");

if (require.main === module) {
  server.listen(CFG.port, CFG.host, () => {
    console.log(`Loki's Cookies running at http://localhost:${CFG.port}`);
    console.log(BACKEND ? `Storage: ${BACKEND.describe}` : `Data folder: ${CFG.dataDir} (lost on restart on hosts that wipe their disk)`);
    console.log(CFG.adminPassword ? "Admin: /admin.html" : "Admin is OFF (set ADMIN_PASSWORD to turn it on)");
    if (!CFG.notifyWebhook && !(CFG.resendKey && CFG.notifyEmail)) console.log("Notifications: none set, orders and messages are only saved and shown in admin");
  });
}
// The export is the request handler itself, so hosts that load this file as the whole app
// (Vercel's "Node" preset imports it and calls the exported function for every request) work
// too. The named helpers stay available as properties for api/index.js and tests.
module.exports = Object.assign(handler, { server, handler, priceCart, normPhone, validDates, slotsFor, checkPromo, promoState });
