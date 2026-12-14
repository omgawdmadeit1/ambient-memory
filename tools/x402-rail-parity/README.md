# x402 Rail Parity (free public tool)

Zero-dependency linter for **multi-rail** x402 `accepts[]` payloads (Solana + Base USDC). No wallet, no HTTP probe, no spend.

## What it does

- Confirms **matching** `maxAmountRequired` and `resource` across Solana and Base entries.
- Validates `payTo` shapes and flags non-canonical USDC asset addresses.
- Scores parity for client-ready audits and exports `parity-manifest.json` for CI.
- Complements **Accepts Composer** (build), **probe** (fetch 402), and **Scout Report** (sellable audit narrative).

## CLI

```bash
node tools/x402-rail-parity/parity.mjs fixtures/accepts.json
node tools/x402-rail-parity/parity.mjs --markdown accepts.json > report.md
node tools/x402-rail-parity/parity.mjs --manifest accepts.json > parity-manifest.json
cat probe-output.json | node tools/x402-rail-parity/parity.mjs
```

Exit `0` when no error-level issues; `1` when parity fails.

## Browser

```bash
cd tools/x402-rail-parity
python3 -m http.server 8766
```

Paste a 402 JSON body or probe export, then download the manifest.

## Smoke test

```bash
node tools/x402-rail-parity/test/smoke.mjs
```

## Earn path

1. Paste merchant `accepts[]` before shipping dual-rail — catch amount drift between chains.
2. Bundle with Scout Report as a paid “402 parity gate” SKU after Joseph OK.
3. Point buyers to Ten Send presell for done-for-you x402 wrappers.