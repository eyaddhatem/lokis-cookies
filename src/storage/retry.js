"use strict";
/* Retries a storage call a few times before giving up, unless the error says retrying is pointless. */
async function withRetry(label, fn, fatal = () => false) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try { return await fn(); }
    catch (e) { lastErr = e; if (fatal(e)) break; await new Promise(r => setTimeout(r, 400 * (attempt + 1))); }
  }
  throw new Error(label + ": " + lastErr.message);
}

module.exports = { withRetry };
