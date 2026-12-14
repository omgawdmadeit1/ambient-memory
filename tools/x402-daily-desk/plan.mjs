#!/usr/bin/env node
/**
 * CLI: research job JSON → ready path plan (stdout JSON + optional runbook).
 */
import fs from "node:fs";
import { normalizeJob, planPath } from "./lib/route.mjs";

function usage() {
  console.error(`Usage:
  node tools/x402-daily-desk/plan.mjs --job '{"pain":"…","sentence":"…","score":18}'
  node tools/x402-daily-desk/plan.mjs --stdin
  node tools/x402-daily-desk/plan.mjs --file research.json [--md out.md]`);
  process.exit(1);
}

const args = process.argv.slice(2);
let jobRaw = null;
let mdOut = null;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--job" && args[i + 1]) {
    jobRaw = JSON.parse(args[++i]);
  } else if (args[i] === "--file" && args[i + 1]) {
    jobRaw = JSON.parse(fs.readFileSync(args[++i], "utf8"));
  } else if (args[i] === "--stdin") {
    jobRaw = JSON.parse(fs.readFileSync(0, "utf8"));
  } else if (args[i] === "--md" && args[i + 1]) {
    mdOut = args[++i];
  } else if (args[i] === "--help" || args[i] === "-h") {
    usage();
  }
}

if (!jobRaw) usage();

const payload = jobRaw.candidates?.[0] ?? jobRaw;
const job = normalizeJob(payload);
const path = planPath(job);

process.stdout.write(JSON.stringify(path, null, 2));
process.stdout.write("\n");

if (mdOut) {
  fs.writeFileSync(mdOut, path.runbook_md, "utf8");
  console.error(`wrote ${mdOut}`);
}