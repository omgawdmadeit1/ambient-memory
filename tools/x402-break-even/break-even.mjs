#!/usr/bin/env node
import { breakEven, renderConsultMarkdown } from "./lib/calc.mjs";

const args = process.argv.slice(2);
const opts = {
  oneTime: 19,
  perCall: 0.01,
  volume: 1000,
  cost: 0.002,
  sub: 0,
  md: false,
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--one-time" && args[i + 1]) opts.oneTime = Number(args[++i]);
  else if (a === "--per-call" && args[i + 1]) opts.perCall = Number(args[++i]);
  else if (a === "--volume" && args[i + 1]) opts.volume = Number(args[++i]);
  else if (a === "--cost" && args[i + 1]) opts.cost = Number(args[++i]);
  else if (a === "--sub" && args[i + 1]) opts.sub = Number(args[++i]);
  else if (a === "--markdown") opts.md = true;
}

const result = breakEven({
  oneTimeUsd: opts.oneTime,
  perCallUsd: opts.perCall,
  callsPerMonth: opts.volume,
  providerCostPerCall: opts.cost,
  subscriptionUsd: opts.sub,
});

if (opts.md) console.log(renderConsultMarkdown(result));
else console.log(JSON.stringify(result, null, 2));