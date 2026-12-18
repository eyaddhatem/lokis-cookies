"use strict";
/* Upstash Redis storage: one Redis hash per collection, over Upstash's REST API. */
const { withRetry } = require("./retry.js");

function redisBackend(url, token, prefix) {
  const cmd = c => withRetry("Upstash", async () => {
    const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(c), signal: AbortSignal.timeout(8000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
    return j.result;
  }, e => /WRONGPASS|NOAUTH|Unauthorized|HTTP 401/.test(e.message));
  return {
    label: "redis",
    describe: `Upstash Redis (${new URL(url).host})`,
    async load(name) { const flat = (await cmd(["HGETALL", `${prefix}:${name}`])) || []; const out = []; for (let i = 1; i < flat.length; i += 2) out.push(JSON.parse(flat[i])); return out; },
    async save(name, recs) { await cmd(["HSET", `${prefix}:${name}`, ...recs.flatMap(r => [r.id, JSON.stringify(r)])]); },
  };
}

module.exports = { redisBackend };
