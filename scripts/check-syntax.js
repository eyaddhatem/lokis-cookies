"use strict";
// Checks that every .js file in the project parses. Run with: npm run check
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const FOLDERS = ["api", "src", "config", "public/js", "scripts", "test"];

const jsFiles = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const full = path.join(dir, entry.name);
  if (entry.isDirectory()) return jsFiles(full);
  return entry.name.endsWith(".js") ? [full] : [];
});

const files = [path.join(ROOT, "server.js"), ...FOLDERS.flatMap(f => jsFiles(path.join(ROOT, f)))];
for (const file of files) execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
console.log(`Syntax OK (${files.length} files)`);
