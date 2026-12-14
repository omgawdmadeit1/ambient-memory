#!/usr/bin/env node
/**
 * Read probe JSON from stdin or file; print Markdown audit report.
 *   node report.mjs < probe.json
 *   node report.mjs --json probe.json
 */
import fs from "node:fs";
import { scoreProbe, renderMarkdown } from "./lib/score.mjs";

function readInput(path) {
  if (path) return fs.readFileSync(path, "utf8");
  return fs.readFileSync(0, "utf8");
}

const args = process.argv.slice(2);
let file;
let asJson;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--json" && args[i + 1]) file = args[++i];
  else if (args[i] === "--stdout-json") asJson = true;
}

const raw = readInput(file);
const probe = JSON.parse(raw);
const result = scoreProbe(probe);

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(renderMarkdown(result));
}

process.exit(result.score >= 50 ? 0 : 1);