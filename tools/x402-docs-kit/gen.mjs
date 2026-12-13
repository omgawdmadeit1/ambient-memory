#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { buildReadmeSection } from "./lib/docs.mjs";

const args = process.argv.slice(2);
const opts = {
  name: "Agent API",
  resource: "https://api.example.com/v1/run",
  usd: 0.01,
  network: "base",
  payBase: "0x0000000000000000000000000000000000000001",
  paySol: "",
  out: "",
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--name" && args[i + 1]) opts.name = args[++i];
  else if (a === "--resource" && args[i + 1]) opts.resource = args[++i];
  else if (a === "--usd" && args[i + 1]) opts.usd = Number(args[++i]);
  else if (a === "--network" && args[i + 1]) opts.network = args[++i];
  else if (a === "--base" && args[i + 1]) opts.payBase = args[++i];
  else if (a === "--solana" && args[i + 1]) opts.paySol = args[++i];
  else if (a === "--out" && args[i + 1]) opts.out = args[++i];
  else if (a === "--stdout") opts.stdout = true;
}

const pack = buildReadmeSection({
  apiName: opts.name,
  resourceUrl: opts.resource,
  usdPerCall: opts.usd,
  network: opts.network,
  payToBase: opts.payBase,
  payToSolana: opts.paySol,
});

if (opts.stdout) {
  console.log(pack.readme_markdown);
} else if (opts.out) {
  fs.mkdirSync(opts.out, { recursive: true });
  for (const [fname, content] of Object.entries(pack.files)) {
    fs.writeFileSync(path.join(opts.out, fname), content);
  }
  fs.writeFileSync(path.join(opts.out, "manifest.json"), JSON.stringify(pack, null, 2));
  console.error("wrote", opts.out);
} else {
  console.log(JSON.stringify({ readme_markdown: pack.readme_markdown }, null, 2));
}