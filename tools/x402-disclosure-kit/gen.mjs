#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { buildDisclosurePack } from "./lib/disclosure.mjs";

const args = process.argv.slice(2);
const o = {
  service: "Paid API",
  operator: "API Operator LLC",
  usd: "",
  email: "support@example.com",
  out: "",
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--service" && args[i + 1]) o.service = args[++i];
  else if (a === "--operator" && args[i + 1]) o.operator = args[++i];
  else if (a === "--usd" && args[i + 1]) o.usd = Number(args[++i]);
  else if (a === "--email" && args[i + 1]) o.email = args[++i];
  else if (a === "--out" && args[i + 1]) o.out = args[++i];
}

const pack = buildDisclosurePack({
  serviceName: o.service,
  operatorName: o.operator,
  usdPerCall: o.usd === "" ? undefined : o.usd,
  contactEmail: o.email,
  networks: ["Base", "Solana"],
});

if (o.out) {
  fs.mkdirSync(o.out, { recursive: true });
  for (const [name, body] of Object.entries(pack.files)) {
    fs.writeFileSync(path.join(o.out, name), body);
  }
  fs.writeFileSync(path.join(o.out, "manifest.json"), JSON.stringify(pack, null, 2));
  console.error("wrote", o.out);
} else {
  console.log(pack.files["TERMS-PAYMENTS.md"]);
}