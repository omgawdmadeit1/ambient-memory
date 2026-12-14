# x402 Daily Desk

**The assembly layer agents use daily:** turn a **research job** (sku-race pain/score or x402 merchant intent) into a **cheaper ready path** over tools already on `main` — [Price Sheet](../x402-price-sheet/), [Catalog Sheet](../x402-catalog-sheet/), [Docs Kit](../x402-docs-kit/) — plus skip/optional steps (Playbook, Scout) so nobody re-discovers order by hand.

No checkout. No spend. No fake popularity or download counts.

## Why it exists

Shipping x402 still means opening three UIs, re-typing USD/network fields, and guessing whether Whop or per-call wins. Daily Desk is one planner: **job in → ordered steps, prefills, catalog row ideas, runbook.md**.

Distinct from the AI Entity Market shelf (browse cheaper vendor routes; separate PR) and from each generator alone.

## Usage

```bash
node tools/x402-daily-desk/test/smoke.mjs

node tools/x402-daily-desk/plan.mjs --job \
  '{"pain":"Etsy CSV mess","sentence":"$12 clean sheet","score":18,"rail":"whop"}'

node tools/x402-daily-desk/plan.mjs --file ../../RESEARCH_QUEUE.json --md /tmp/runbook.md
```

Browser:

```bash
cd tools/x402-daily-desk
python3 -m http.server 8768
# http://127.0.0.1:8768/
```

## Output schema

`x402-daily-desk-v1` JSON: `classification.track`, `cheaper_ready_path`, `steps[]` (repo paths + prefills), `catalog_ideas[]`, `skip_tools[]`, `runbook_md`.

## Earn model

1. **$0 default** — static planner; merchants/agents run shipped tools locally.
2. **Lead gen** — presell lanes cite real Lane A/B/C prices from Break-Even (not invented traction).
3. **Paid upsell** — Joseph-scoped done-for-you catalog merge (same as other x402 tools).

Does not add a fourth presell SKU or change `catalog/registry.json`.