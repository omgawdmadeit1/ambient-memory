#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { normalizeProbe, renderCurl, renderFetch, renderPython, renderBundle } from "./lib/recipes.mjs";

const args = process.argv.slice(2);
const mode = args.includes("--mode") ? args[args.indexOf("--mode") + 1] : "bundle";
const file = args.find((a) => !a.startsWith("-") && a !== mode && !["curl", "fetch", "python", "bundle"].includes(a));
const stdin = args.includes("--stdin");
if (!stdin && !file) {
  console.error("Usage: node recipes.mjs probe.json [--mode curl|fetch|python|bundle]");
  process.exit(2);
}

const raw = stdin
  ? await new Promise((res) => {
      let b = "";
      process.stdin.setEncoding("utf8");
      process.stdin.on("data", (c) => (b += c));
      process.stdin.on("end", () => res(b));
    })
  : readFileSync(file, "utf8");

const ctx = normalizeProbe(JSON.parse(raw));
switch (mode) {
  case "curl":
    process.stdout.write(renderCurl(ctx));
    break;
  case "fetch":
    process.stdout.write(renderFetch(ctx));
    break;
  case "python":
    process.stdout.write(renderPython(ctx));
    break;
  case "bundle":
    process.stdout.write(JSON.stringify(renderBundle(ctx), null, 2));
    break;
  default:
    throw new Error(`unknown mode: ${mode}`);
}