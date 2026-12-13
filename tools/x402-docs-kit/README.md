# x402 Docs Kit

**DevRel / documentation niche:** generate **README + INTEGRATION.md** blocks for x402-paid APIs — Mermaid flow, `curl` 402 example, sample `accepts[]` JSON — without touching rails, pricing sheets, scouts, or OpenAPI maps.

## Usage

```bash
node tools/x402-docs-kit/test/smoke.mjs

node tools/x402-docs-kit/gen.mjs --stdout \
  --name "My API" \
  --resource https://api.example.com/v1/run \
  --usd 0.01 --network base \
  --base 0xYourAddress

node tools/x402-docs-kit/gen.mjs --out ./my-api-docs/ \
  --name "My API" --resource https://api.example.com/v1/run \
  --usd 0.01 --network dual --base 0x… --solana …
```

Open `index.html` for the visual generator.

## Earn model

1. **Launch package SKU** — “x402 API docs drop-in” ($79–$199) bundled with go-live (distinct from done-for-you rail wiring).
2. **Portfolio** — publish one redacted `INTEGRATION.md` beside other Lvl X tools.
3. **Zero capital** — static generator only; no deploy, no posts.

Does not add a fourth presell lane.