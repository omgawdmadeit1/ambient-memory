#!/usr/bin/env node
/**
 * Fetch or read .well-known/x402 (or registry export) and emit normalized accepts[].
 * Read-only HTTP — no wallet, no spend.
 *
 *   node normalize.mjs https://lvlltd.com
 *   node normalize.mjs --file registry.json --base https://lvlltd.com
 */
import fs from "node:fs";
import { buildDeployManifest, normalizeDocument } from "./lib/normalize.mjs";

async function fetchWellKnown(origin) {
  const base = origin.replace(/\/$/, "");
  const url = `${base}/.well-known/x402`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "lvl-x-well-known-normalizer/1.0 (+sku-race)",
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`GET ${url} → HTTP ${res.status}`);
  return { url, body: await res.json() };
}

async function main() {
  const args = process.argv.slice(2);
  let file;
  let baseUrl;
  const urls = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--file" && args[i + 1]) file = args[++i];
    else if (a === "--base" && args[i + 1]) baseUrl = args[++i];
    else if (a.startsWith("http")) urls.push(a);
  }

  let doc;
  let source;
  if (file) {
    doc = JSON.parse(fs.readFileSync(file, "utf8"));
    source = file;
    baseUrl = baseUrl || doc.url;
  } else if (urls.length) {
    const fetched = await fetchWellKnown(urls[0]);
    doc = fetched.body;
    source = fetched.url;
    baseUrl = baseUrl || urls[0];
  } else {
    console.error("Usage: node normalize.mjs <https://merchant> | --file doc.json [--base URL]");
    process.exit(1);
  }

  const normalized = normalizeDocument(doc, { baseUrl });
  const manifest = buildDeployManifest(normalized);

  console.log(
    JSON.stringify(
      {
        source,
        accepts_count: normalized.accepts.length,
        warnings: normalized.warnings,
        manifest,
      },
      null,
      2,
    ),
  );

  process.exit(normalized.accepts.length ? 0 : 2);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});