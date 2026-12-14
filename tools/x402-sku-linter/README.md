# x402 SKU Linter (free public tool)

Pre-flight **catalog / checkout QA** for merchants pasting registry JSON or catalog-sheet exports. No network calls, no wallet.

## What it does

- Validates `x402_skill` rows: pay URL, atomic USDC amount, network, `payTo`, slug consistency.
- Flags duplicate slugs, placeholder wallets, and zero prices.
- Exports a markdown report you can attach to a sellable “readiness” handoff (pairs with scout-style audits in other lanes).

## Run locally

```bash
cd tools/x402-sku-linter
node test/smoke.mjs
python3 -m http.server 8767
# open index.html
```

## CLI

```bash
node lint.mjs --in ../x402-catalog-sheet/out/registry.json --md lint-report.md
```

Exit code `1` when errors remain (CI-friendly).

## Host for free

Static files only — same hosting story as other `tools/x402-*` sheets.

## Earn path

1. Bundle lint report + Ten Send presell for distribution.
2. Paid SKU: “registry merge + lint clean” after Joseph OK.

Not a make.fun submission.