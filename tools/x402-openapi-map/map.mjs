#!/usr/bin/env node
import fs from "node:fs";
import { buildRouteMap, parseOpenApi } from "./lib/map.mjs";

const args = process.argv.slice(2);
let file;
let usd = 0.01;
let sol;
let base;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--spec" && args[i + 1]) file = args[++i];
  else if (a === "--usd" && args[i + 1]) usd = Number(args[++i]);
  else if (a === "--solana" && args[i + 1]) sol = args[++i];
  else if (a === "--base" && args[i + 1]) base = args[++i];
  else if (a === "-h" || a === "--help") {
    console.error("Usage: node map.mjs --spec openapi.json [--usd 0.01] [--solana ADDR] [--base 0x...]");
    process.exit(0);
  }
}

if (!file) {
  console.error("--spec required");
  process.exit(1);
}

const raw = fs.readFileSync(file, "utf8");
const spec = parseOpenApi(raw);
const out = buildRouteMap(spec, {
  usdPerCall: usd,
  payToSolana: sol,
  payToBase: base,
});
console.log(JSON.stringify(out, null, 2));