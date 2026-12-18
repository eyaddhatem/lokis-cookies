"use strict";
// Starts the real server on a free port with a throwaway data folder and a test admin password.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const PASSWORD = "test-password-123";

function setupEnv() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lokis-test-"));
  process.env.DATA_DIR = dir;
  process.env.ADMIN_PASSWORD = PASSWORD;
  for (const k of ["GOOGLE_SHEET_URL", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "NOTIFY_WEBHOOK_URL", "RESEND_API_KEY", "VERCEL"]) delete process.env[k];
  return dir;
}

async function startServer() {
  const dataDir = setupEnv();
  const app = require("../server.js");
  await new Promise(r => app.server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  const request = async (p, { method = "GET", body, headers = {} } = {}) => {
    const res = await fetch(base + p, { method, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch {}
    return { status: res.status, headers: res.headers, json, text };
  };
  const stop = async () => { await new Promise(r => app.server.close(r)); fs.rmSync(dataDir, { recursive: true, force: true }); };
  return { app, base, request, stop, dataDir };
}

module.exports = { setupEnv, startServer, PASSWORD };
