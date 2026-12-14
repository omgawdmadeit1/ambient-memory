# x402 Scout Report

**Sellable audit artifact** for HTTP 402 / x402 endpoints — scores probe JSON, emits client-ready **Markdown** with grade A–F. No wallet, no network calls in the browser UI.

Distinct from:

- [Price Sheet](../x402-price-sheet/) — pricing economics
- Accepts Composer (PR #4) — builds `accepts[]`
- Gate Worker — deployable runtime

## Use

```bash
cd tools/x402-scout-report
node test/smoke.mjs

# After probing an endpoint (any tool), pipe JSON:
node report.mjs < probe-output.json

node report.mjs --json probe-output.json --stdout-json   # machine score only
```

Open `index.html` to paste JSON and download `report.md`.

## Earn model

1. **Productized service** — “x402 readiness audit” ($29–$79): run probe, attach this report; sponsors and RFIs already pay for machine-verifiable scout work.
2. **Portfolio** — graded reports prove capability without capital (complements Stellarator-style entries without re-submitting).
3. **Upsell** — failed grades → paid fix (manifest + worker SKU). No fourth presell button.

## Input shape

Any JSON with `status` (or `http_status`) and `accepts[]` at root or under `body` — matches common probe CLIs.