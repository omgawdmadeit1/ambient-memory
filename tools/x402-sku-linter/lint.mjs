#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { lintCatalog, renderLintMarkdown } from "./lib/lint.mjs";

const args = process.argv.slice(2);
let inFile;
let mdOut;
let json = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--in") inFile = args[++i];
  else if (args[i] === "--md") mdOut = args[++i];
  else if (args[i] === "--json") json = true;
}

if (!inFile) {
  console.error("Usage: node lint.mjs --in <catalog.json> [--md report.md] [--json]");
  process.exit(1);
}

const input = JSON.parse(readFileSync(inFile, "utf8"));
const result = lintCatalog(input);

if (mdOut) writeFileSync(mdOut, renderLintMarkdown(result));
if (json || !mdOut) {
  console.log(JSON.stringify(result, null, 2));
}
process.exit(result.ok ? 0 : 1);