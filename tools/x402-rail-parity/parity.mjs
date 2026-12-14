#!/usr/bin/env node
/**
 * Lint multi-rail x402 accepts[] for Solana/Base USDC parity.
 *
 *   node parity.mjs accepts.json
 *   cat probe.json | node parity.mjs
 *   node parity.mjs --markdown accepts.json > report.md
 */
import fs from "node:fs";
import {
  analyzeParity,
  buildParityManifest,
  extractAccepts,
  formatMarkdownReport,
} from "./lib/parity.mjs";

async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  const text = Buffer.concat(chunks).toString("utf8").trim();
  if (!text) throw new Error("stdin empty");
  return JSON.parse(text);
}

async function main() {
  const args = process.argv.slice(2);
  let markdown = false;
  let manifest = false;
  const files = [];

  for (const a of args) {
    if (a === "--markdown" || a === "-m") markdown = true;
    else if (a === "--manifest") manifest = true;
    else if (!a.startsWith("-")) files.push(a);
  }

  let payload;
  if (files.length) {
    payload = JSON.parse(fs.readFileSync(files[0], "utf8"));
  } else {
    payload = await readStdin();
  }

  const accepts = extractAccepts(payload);
  const analysis = analyzeParity(accepts);

  if (markdown) {
    const url = typeof payload.url === "string" ? payload.url : undefined;
    console.log(formatMarkdownReport(analysis, { url }));
  } else if (manifest) {
    console.log(JSON.stringify(buildParityManifest(accepts, { resourceHint: payload.url }), null, 2));
  } else {
    console.log(JSON.stringify({ accepts_count: accepts.length, ...analysis }, null, 2));
  }

  process.exit(analysis.passed ? 0 : 1);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});