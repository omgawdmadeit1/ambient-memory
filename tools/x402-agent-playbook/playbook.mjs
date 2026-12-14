#!/usr/bin/env node
/**
 * CLI: JSON probe or well-known fragment → buyer/seller SKILL.md + MCP stub.
 * Usage:
 *   node playbook.mjs sample.json --mode bundle
 *   cat probe.json | node playbook.mjs --stdin --mode buyer
 *   node playbook.mjs well-known.json --resource-index 2 --mode seller
 */
import { readFileSync } from "node:fs";
import {
  normalizeInput,
  renderBuyerSkill,
  renderSellerSkill,
  renderMcpToolStub,
  renderBundle,
  dryRunSteps,
} from "./lib/playbook.mjs";

function parseArgs(argv) {
  const out = {
    file: null,
    stdin: false,
    mode: "bundle",
    resourceIndex: undefined,
    name: undefined,
    resource: undefined,
  };
  const rest = [...argv];
  while (rest.length) {
    const a = rest.shift();
    if (a === "--stdin") out.stdin = true;
    else if (a === "--mode" && rest[0]) out.mode = rest.shift();
    else if (a === "--resource-index" && rest[0]) out.resourceIndex = Number(rest.shift());
    else if (a === "--name" && rest[0]) out.name = rest.shift();
    else if (a === "--resource" && rest[0]) out.resource = rest.shift();
    else if (!a.startsWith("-") && !out.file) out.file = a;
    else throw new Error(`unknown arg: ${a}`);
  }
  return out;
}

async function readInput(args) {
  const raw = args.stdin
    ? await new Promise((res, rej) => {
        let buf = "";
        process.stdin.setEncoding("utf8");
        process.stdin.on("data", (c) => (buf += c));
        process.stdin.on("end", () => res(buf));
        process.stdin.on("error", rej);
      })
    : readFileSync(args.file, "utf8");
  return JSON.parse(raw);
}

const args = parseArgs(process.argv.slice(2));
if (!args.stdin && !args.file) {
  console.error(
    "Usage: node playbook.mjs <probe.json> [--mode buyer|seller|mcp|dry-run|bundle] [--resource-index N]",
  );
  process.exit(2);
}

const payload = await readInput(args);
const ctx = normalizeInput(payload, {
  resourceIndex: args.resourceIndex,
  name: args.name,
  resource: args.resource,
});

switch (args.mode) {
  case "buyer":
    process.stdout.write(renderBuyerSkill(ctx));
    break;
  case "seller":
    process.stdout.write(renderSellerSkill(ctx));
    break;
  case "mcp":
    process.stdout.write(JSON.stringify(renderMcpToolStub(ctx), null, 2));
    break;
  case "dry-run":
    for (const line of dryRunSteps(ctx)) console.log(line);
    break;
  case "bundle":
    process.stdout.write(JSON.stringify(renderBundle(ctx), null, 2));
    break;
  default:
    throw new Error(`unknown mode: ${args.mode}`);
}