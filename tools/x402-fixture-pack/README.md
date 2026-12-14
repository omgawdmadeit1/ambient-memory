# x402 Fixture Pack

**QA / integration-testing niche:** deterministic **HTTP 402** JSON files and a minimal **Postman** collection for mocking paid APIs in unit tests (msw, nock, Vitest, CI).

Does not overlap rails workers, merchant calculators, scout reports, DevRel docs, or compliance kits.

## CLI

```bash
node tools/x402-fixture-pack/test/smoke.mjs

node tools/x402-fixture-pack/pack.mjs \
  --out ./my-fixtures \
  --resource https://api.example.com/v1/run
```

Browser: open `index.html` and download individual files.

## Earn model

1. **Test pack SKU** ($29–$79) — ship with “paid API integration” engagements.
2. **Reduces client CI setup** before facilitator wiring is live.
3. **Zero capital** — offline JSON only.