#!/usr/bin/env node
/**
 * CLI: build catalog exports from JSON rows on stdin.
 * Example: node catalog.mjs --in rows.json --out registry.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  buildRegistry,
  renderAgentsMarkdown,
  renderHtmlTable,
  buildAcceptsManifest,
} from "./lib/catalog.mjs";

function usage() {
  console.error(`Usage: node catalog.mjs --in <rows.json> [--out registry.json] [--agents agents.md] [--html table.html]

rows.json shape: { "payBase": "https://...", "payTo": "...", "products": [ { "slug", "title", "usd", "network" } ] }
`);
  process.exit(1);
}

const args = process.argv.slice(2);
let inFile;
let outFile;
let agentsFile;
let htmlFile;
let origin = "https://merchant.example";

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--in") inFile = args[++i];
  else if (args[i] === "--out") outFile = args[++i];
  else if (args[i] === "--agents") agentsFile = args[++i];
  else if (args[i] === "--html") htmlFile = args[++i];
  else if (args[i] === "--origin") origin = args[++i];
  else if (args[i] === "--help" || args[i] === "-h") usage();
}

if (!inFile) usage();

const raw = JSON.parse(readFileSync(inFile, "utf8"));
const payBase = raw.payBase;
const payTo = raw.payTo;
const rows = (raw.products || []).map((p) => ({
  ...p,
  payBase,
  payTo: p.payTo || payTo,
}));

const registry = buildRegistry(rows);

if (outFile) writeFileSync(outFile, JSON.stringify(registry, null, 2));
if (agentsFile) writeFileSync(agentsFile, renderAgentsMarkdown(registry));
if (htmlFile) writeFileSync(htmlFile, renderHtmlTable(registry));

const manifest = buildAcceptsManifest(registry, origin);
if (!outFile && !agentsFile && !htmlFile) {
  process.stdout.write(JSON.stringify({ registry, manifest }, null, 2));
} else {
  console.error(`Wrote ${registry.item_count} SKU(s).`);
}