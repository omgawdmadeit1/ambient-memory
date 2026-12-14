# x402 Accepts Composer

**Multi-rail payment manifest builder** for APIs that want **Solana and Base USDC** in one HTTP 402 response — without redoing economics (see [x402 Price Sheet](../x402-price-sheet/README.md)) or deploying a worker (see gate-worker template on sibling branches).

## What it does

| Surface | Purpose |
|--------|---------|
| `index.html` | Paste wallets + price → copy 402 JSON, PAYMENT-REQUIRED header, deploy manifest |
| `compose.mjs` | CLI for CI / agents: same output, no browser |
| `probe.mjs` | Read-only **402 scout**: hit a URL, parse `accepts[]`, lint (OSINT / QA) |
| `lib/composer.mjs` | Shared zero-dep logic (import from Workers or browsers) |

## Quick start

```bash
cd tools/x402-accepts-composer
node test/smoke.mjs

node compose.mjs \
  --resource https://api.example.com/v1/run \
  --usd 0.01 \
  --solana EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v \
  --base 0xYourBaseAddress \
  --header

node probe.mjs --method POST --body '{}' https://your-402-endpoint.example/run
```

Open `index.html` from static hosting or `file://` for the visual composer.

## Earn model (Lvl X)

1. **Free wedge** — builders who already priced a call (Price Sheet) still need **Base + Solana** in one manifest for agent clients; this tool is the missing glue.
2. **Paid scout reports** — `probe.mjs` output is a deliverable you can sell to sponsors (“verified 402 + payTo + atomic amount”) without capital.
3. **Done-for-you rail** — same $49–99 “wrap my route” SKU as the gate worker; this exports `X402_ACCEPTS`-ready JSON.

No fourth presell button; upsell stays Ten Send / Whop lanes in `presell/`.

## On-chain readiness

- Base entries include canonical **USDC** `asset` on Base mainnet.
- Amounts are **6-decimal atomic strings** (`maxAmountRequired`).
- Manifest includes `deployment.env_var: X402_ACCEPTS` for worker templates.

Joseph fills real `payTo` addresses; this repo never holds keys.