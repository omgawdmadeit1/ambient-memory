# x402 Break-Even Sheet

**Strategy wedge:** compare **Whop/Stripe one-time** presell SKUs (Lanes A–C) to **per-call x402 USDC** — when micropay beats a $19 Ten Send sale, and downloadable **consult Markdown** for paid calls.

Not a redo of Price Sheet (COGS → retail per call), OpenAPI Map, Scout Report, or Accepts Composer.

## Run

```bash
node tools/x402-break-even/test/smoke.mjs
node tools/x402-break-even/break-even.mjs --one-time 19 --per-call 0.01 --volume 2500 --cost 0.002
node tools/x402-break-even/break-even.mjs --markdown --one-time 19 --per-call 0.01 --volume 500
```

Open `index.html` for the interactive sheet (presell lane presets baked in).

## Earn model

1. **Consult SKU** — “Which payment rail first?” one-pager ($39–$99) for API founders; export `consult.md`.
2. **Funnel** — low volume → Ten Send / Whop lanes; high volume → x402 stack tools; no fourth presell button.
3. **Zero capital** — static only; no deploy.

## Presell lanes (from STATE.json)

| Key | One-time |
|-----|----------|
| Ten Send | $19 |
| CSV Cleaners | $10 |
| Shop order | $12 |