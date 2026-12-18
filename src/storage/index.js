"use strict";
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const { CFG, env } = require("../config.js");
const { sheetsBackend } = require("./sheets.js");
const { redisBackend } = require("./redis.js");

/* ---------- storage ----------
 * Three backends, same interface. The first one that is set up wins:
 *  - Google Sheets (GOOGLE_SHEET_URL, optional GOOGLE_SHEET_SECRET): orders and messages become rows in a
 *    Google Sheet, through the small Apps Script in google-sheet/Code.gs. Easy for the owner to read.
 *  - Upstash Redis (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN): one Redis hash per collection.
 *  - JSON files in DATA_DIR (default). Not for Vercel or other hosts whose disk is wiped on restart.
 * All talk over plain fetch, so there is still nothing to install. Only records that changed are sent.
 * If storage can't be reached, requests fail rather than start from an empty list. */
const BACKEND =
  env("GOOGLE_SHEET_URL") ? sheetsBackend(env("GOOGLE_SHEET_URL"), env("GOOGLE_SHEET_SECRET")) :
  env("UPSTASH_REDIS_REST_URL") && env("UPSTASH_REDIS_REST_TOKEN") ? redisBackend(env("UPSTASH_REDIS_REST_URL").replace(/\/$/, ""), env("UPSTASH_REDIS_REST_TOKEN"), env("REDIS_PREFIX") || "lokis") :
  null; // null = JSON files

class Store {
  constructor(name) {
    this.name = name; this.file = path.join(CFG.dataDir, name + ".json"); this.queue = Promise.resolve(); this.cache = null;
    this.saved = new Map(); // id -> JSON last written, so only changed records are sent
  }
  async all() {
    if (this.cache) return this.cache;
    if (BACKEND) {
      const list = await BACKEND.load(this.name);
      for (const r of list) this.saved.set(r.id, JSON.stringify(r));
      list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
      return (this.cache = list);
    }
    try { this.cache = JSON.parse(await fsp.readFile(this.file, "utf8")); }
    catch (e) { if (e.code !== "ENOENT") throw e; this.cache = []; }
    return this.cache;
  }
  async persist(list) {
    if (BACKEND) {
      const changed = list.filter(r => this.saved.get(r.id) !== JSON.stringify(r));
      if (!changed.length) return;
      await BACKEND.save(this.name, changed);
      for (const r of changed) this.saved.set(r.id, JSON.stringify(r));
      return;
    }
    const tmp = this.file + "." + process.pid + ".tmp";
    await fsp.writeFile(tmp, JSON.stringify(list, null, 2));
    await fsp.rename(tmp, this.file);
  }
  /* fn gets the array, may mutate it, returns a result; the change is saved after.
     If saving fails, the in-memory copy is dropped so it is reloaded from storage next time. */
  update(fn) {
    const run = async () => {
      const list = await this.all();
      const out = await fn(list);
      try { await this.persist(list); } catch (e) { this.cache = null; this.saved.clear(); throw e; }
      return out;
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }
}
if (!BACKEND) {
  try { fs.mkdirSync(CFG.dataDir, { recursive: true }); }
  catch (e) { console.error(`Can't create the data folder (${e.code}). On Vercel, set up Google Sheet or Upstash storage.`); }
}
const orders = new Store("orders");
const messages = new Store("messages");
const settings = new Store("settings");

module.exports = { BACKEND, Store, orders, messages, settings };
