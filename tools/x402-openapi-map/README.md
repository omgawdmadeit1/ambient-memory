# x402 OpenAPI Route Map

Paste **OpenAPI 3 JSON** → get a **monetization map**: which routes should return HTTP **402**, suggested USDC price, full `resource` URLs, and optional per-route **`accepts[]` templates** when you supply `payTo` addresses.

Zero dependencies. Does **not** replace Price Sheet (economics), Accepts Composer (manual manifests), Scout Report (audits), or Gate Worker (runtime).

## CLI

```bash
node tools/x402-openapi-map/test/smoke.mjs

node tools/x402-openapi-map/map.mjs \
  --spec ./your-openapi.json \
  --usd 0.01 \
  --base 0xYourBaseAddress \
  --solana YourSolanaAta
```

## Browser

Open `index.html`, paste spec JSON, download `x402-route-map.json`.

## Earn model

1. **Services SKU** — “x402 monetization map for your API” ($49–$149): deliver this JSON + 1–2 gated route proofs.
2. **Agency wedge** — mutating routes flagged `gate`; reads marked `optional` so clients do not over-paywall docs.
3. **Stack** — map → Composer/Gate Worker env → Scout Report on staging URL.

No fourth presell lane; Ten Send when distribution is the gap.