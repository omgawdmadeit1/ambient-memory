#!/usr/bin/env node
/**
 * CLI: compose x402 accepts[] for Solana + Base.
 *
 * Example:
 *   node compose.mjs --resource https://api.example.com/run \
 *     --usd 0.01 --solana WALLET --base 0xabc...
 */
import {
  buildAccepts,
  build402Body,
  encodePaymentRequiredHeader,
  exportManifest,
} from "./lib/composer.mjs";

function usage() {
  console.error(`Usage: node compose.mjs [options]

  --resource <url>     Paid route clients must hit (required)
  --usd <n>            USDC price per call (same on all rails)
  --atomic <n>         Or atomic units (6 decimals) on all rails
  --solana <payTo>     Solana USDC receive address
  --base <payTo>       Base USDC receive address (0x…)
  --desc <text>        Payment description
  --header             Print base64 PAYMENT-REQUIRED header value
  --manifest           Print full deploy manifest JSON
`);
  process.exit(1);
}

const args = process.argv.slice(2);
const opts = {
  resource: "",
  usd: null,
  atomic: null,
  solana: "",
  base: "",
  desc: "Paid API call",
  header: false,
  manifest: false,
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const next = args[i + 1];
  switch (a) {
    case "--resource":
      opts.resource = next;
      i++;
      break;
    case "--usd":
      opts.usd = Number(next);
      i++;
      break;
    case "--atomic":
      opts.atomic = next;
      i++;
      break;
    case "--solana":
      opts.solana = next;
      i++;
      break;
    case "--base":
      opts.base = next;
      i++;
      break;
    case "--desc":
      opts.desc = next;
      i++;
      break;
    case "--header":
      opts.header = true;
      break;
    case "--manifest":
      opts.manifest = true;
      break;
    case "-h":
    case "--help":
      usage();
      break;
    default:
      console.error("Unknown arg:", a);
      usage();
  }
}

if (!opts.resource) usage();

const rails = [];
const amount = opts.atomic
  ? { amountAtomic: opts.atomic }
  : { amountUsd: opts.usd ?? 0.01 };

if (opts.solana) rails.push({ preset: "solana", payTo: opts.solana, ...amount });
if (opts.base) rails.push({ preset: "base", payTo: opts.base, ...amount });
if (rails.length === 0) {
  console.error("Provide at least one of --solana or --base");
  process.exit(1);
}

try {
  const accepts = buildAccepts({
    rails,
    resource: opts.resource,
    description: opts.desc,
  });
  const body = build402Body(accepts);

  if (opts.manifest) {
    console.log(JSON.stringify(exportManifest({ accepts, resource: opts.resource }), null, 2));
  } else {
    console.log(JSON.stringify(body, null, 2));
  }

  if (opts.header) {
    const b64 = encodePaymentRequiredHeader(body);
    console.error("\nPAYMENT-REQUIRED (base64):\n" + b64);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}