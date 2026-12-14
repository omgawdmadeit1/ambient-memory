# x402 Catalog Sheet (free public tool)

Static multi-SKU builder for merchants who sell **several** x402 skills or API calls. No build step, no backend, no wallet connect.

## What it does

- Add product rows (slug, title, USDC price, network, wallet).
- Preview pay links in the style of `lvlltd.com/api/pay?skill=…`.
- Export **registry-shaped JSON** (compatible with `catalog/registry.json` x402_skill entries).
- Export **AGENTS.md** markdown table for agent marketplaces.
- Export **HTML table** for landing pages and a combined **402 accepts** preview.

Pairs with [x402 Price Sheet](../x402-price-sheet/) (single-endpoint pricing math) and complements open PR tools (accepts composer, scout, OpenAPI map, break-even) without duplicating them.

## Run locally

```bash
cd tools/x402-catalog-sheet
python3 -m http.server 8766
# open http://127.0.0.1:8766/
```

## CLI

```bash
node test/smoke.mjs
node catalog.mjs --in sample-rows.json --out out/registry.json --agents out/AGENTS-snippet.md
```

`sample-rows.json` is optional; create from the browser **Download rows** export.

## Host for free

Same as the price sheet: Netlify, Cloudflare Pages, or GitHub Pages. No env vars.

## Earn path

1. **Lead gen** — footer points to Ten Send presell.
2. **Paid upsell** — done-for-you multi-SKU x402 catalog + registry merge (custom SKU after Joseph OK).
3. **Crypto** — merchant funds wallet, ships live pay URLs, lists in agent directories.

Not a make.fun submission.