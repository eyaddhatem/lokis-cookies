"use strict";
/* The pages have no build step, so a renamed or missing file would only show up in the browser. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const PUBLIC = path.join(__dirname, "..", "public");
const read = file => fs.readFileSync(path.join(PUBLIC, file), "utf8");

for (const page of ["index.html", "admin.html"]) {
  test(`every local file ${page} uses exists`, () => {
    const refs = [...read(page).matchAll(/(?:src|href)="((?:js|css|images|fonts)\/[^"]+)"/g)].map(m => m[1]);
    assert.ok(refs.some(r => r.startsWith("js/")));
    for (const ref of refs) assert.ok(fs.existsSync(path.join(PUBLIC, ref)), `${page} uses missing file ${ref}`);
  });
}

test("the shop page loads every shop script, main.js last", () => {
  const loaded = [...read("index.html").matchAll(/src="js\/shop\/([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual([...loaded].sort(), fs.readdirSync(path.join(PUBLIC, "js", "shop")).sort());
  assert.equal(loaded.at(-1), "main.js");
});

test("the shop has no demo or sample text left", () => {
  for (const f of fs.readdirSync(path.join(PUBLIC, "js", "shop"))) assert.doesNotMatch(read("js/shop/" + f), /\bdemo\b|sample review|before launch/i, f);
});
