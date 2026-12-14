# x402 Price Sheet (free public tool)

Static single-page calculator. No build step, no backend, no wallet connect.

## What it does

- Converts provider cost (flat per call or token pricing) into a retail USDC micropayment per request.
- Suggests clean price tiers and USDC atomic units for Solana x402 `maxAmountRequired`.
- Exports `x402-pricing.json` and a copy-paste HTTP 402 response body.

## Run locally

```bash
cd tools/x402-price-sheet
python3 -m http.server 8765
# open http://127.0.0.1:8765/
```

Or open `index.html` directly in a browser.

## Host for free

Drop this folder on Netlify, Cloudflare Pages, or GitHub Pages. No env vars.

## Earn path

1. **Lead gen** — footer points to `presell/index.html` (Ten Send).
2. **Paid upsell** — sell a done-for-you x402 wrapper (custom SKU after Joseph OK).
3. **Crypto** — once a Solana wallet is funded, paste `payTo` and ship the protected endpoint behind 402.

Not a make.fun submission.