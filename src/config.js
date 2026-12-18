"use strict";
/* Settings from environment variables, or from a .env file in the project folder. See .env.example. */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");

function loadDotEnv(file) {
  let txt;
  try { txt = fs.readFileSync(file, "utf8"); } catch { return; }
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    let v = m[2];
    if (/^(["']).*\1$/.test(v)) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  }
}

loadDotEnv(path.join(ROOT, ".env"));
const CFG = {
  port: +process.env.PORT || 3000,
  host: process.env.HOST || "0.0.0.0",
  dataDir: path.resolve(process.env.DATA_DIR || path.join(ROOT, "data")),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  trustProxy: process.env.TRUST_PROXY === "1" || !!process.env.VERCEL, // Vercel always sits behind its own proxy
  notifyWebhook: process.env.NOTIFY_WEBHOOK_URL || "",
  resendKey: process.env.RESEND_API_KEY || "",
  notifyEmail: process.env.NOTIFY_EMAIL || "",
  mailFrom: process.env.MAIL_FROM || "Loki's Cookies <orders@example.com>",
  siteUrl: (process.env.SITE_URL || "").replace(/\/$/, ""),
};
const SERVERLESS = !!process.env.VERCEL; // Vercel runs many short-lived copies of the server
const env = k => (process.env[k] || "").trim();

module.exports = { ROOT, PUBLIC_DIR, CFG, SERVERLESS, env };
