// Vercel entry point when the project's Framework Preset is "Other": vercel.json sends every
// /api/... request here and Vercel serves public/ as static files. With the "Node" preset Vercel
// runs server.js directly instead. server.js puts the original /api/... address back either way.
module.exports = require("../server.js").handler;
