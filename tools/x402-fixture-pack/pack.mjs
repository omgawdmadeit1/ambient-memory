#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { buildFixturePack } from "./lib/fixtures.mjs";

const args = process.argv.slice(2);
let resource = "https://api.example.com/v1/run";
let out = "";

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--resource" && args[i + 1]) resource = args[++i];
  else if (args[i] === "--out" && args[i + 1]) out = args[++i];
}

if (!out) {
  console.error("Usage: node pack.mjs --out ./fixture-dir [--resource URL]");
  process.exit(1);
}

const pack = buildFixturePack({ resource });
fs.mkdirSync(out, { recursive: true });
for (const [rel, content] of Object.entries(pack.files)) {
  const dest = path.join(out, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(pack, null, 2));
console.error("wrote", Object.keys(pack.files).length, "files to", out);