// Vercel entry point. vercel.json sends every /api/... request here; the website
// itself (public/) is served by Vercel as static files. See README "Put it online".
const { handler } = require("../server.js");

module.exports = (req, res) => {
  // Vercel normally keeps the original address in req.url. If it ever hands us the
  // rewritten one (/api/index?path=orders), put the original back.
  const u = new URL(req.url, "http://x");
  if (/^\/api(\/index)?\/?$/.test(u.pathname) && u.searchParams.has("path")) {
    const p = u.searchParams.get("path"); u.searchParams.delete("path");
    req.url = "/api/" + p + (u.search || "");
  }
  return handler(req, res);
};
