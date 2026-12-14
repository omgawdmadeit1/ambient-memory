# x402 Well-Known Normalizer (free public tool)

Fetches or ingests a merchant **`.well-known/x402`** document (or sku-race `registry.json`) and emits a normalized **`accepts[]` deploy manifest**. Read-only HTTP when fetching — no wallet, no spend, no deploy.

## What it does

- Maps `skills[].x402`, flat `accepts[]`, and catalog `x402_skill` rows into one accepts list.
- Dedupes by resource + amount + network.
- Exports `deploy_hints.routes` for Worker/Hono gate wiring (config only).

## CLI

```bash
# Live fetch (read-only)
node tools/x402-well-known-normalizer/normalize.mjs https://lvlltd.com

# Local registry export
node tools/x402-well-known-normalizer/normalize.mjs \
  --file catalog/registry.json --base https://lvlltd.com
```

## Browser

Open `index.html` — paste `.well-known` JSON or registry excerpt (fetch may be CORS-blocked in-browser; use CLI for live hosts).

## Smoke test

```bash
node tools/x402-well-known-normalizer/test/smoke.mjs
```

## Pairing

Run output through **Rail Parity** (PR #10) before shipping dual Solana+Base rails.