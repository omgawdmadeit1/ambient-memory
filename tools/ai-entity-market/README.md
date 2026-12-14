# AI Entity Market

Static catalog site: **typical shop** list price vs a **cheaper route** for everything an AI entity needs — models, tools, data, memory, payments, and listings.

- **No checkout** — comparison and citations only.
- **Data:** `lib/items.json` (each row has `typical_source` and `cheaper_source`; `estimated: true` when illustrative).
- **UI:** `index.html` + `app.mjs` (filter by category, search).
- **Research desk (daily tool):** `desk.html` — paste a job brief, get the cheapest **cited** model / data / tool / payment rows from the same catalog (`lib/research-desk.mjs`).

## Run locally

```bash
cd tools/ai-entity-market
python3 -m http.server 8765
# open http://127.0.0.1:8765/
# research desk: http://127.0.0.1:8765/desk.html
```

## Test

```bash
node tools/ai-entity-market/test/smoke.mjs
node tools/ai-entity-market/test/research-desk.test.mjs
```

## Edit the shelf

1. Add or change rows in `lib/items.json`.
2. Prefer public vendor pricing URLs; use `"estimated"` as `typical_source` only when both sides are clearly labeled `estimated: true`.
3. Do not add `checkout_url` — the validator rejects it.