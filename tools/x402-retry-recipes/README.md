# x402 Retry Recipes (no-capital buyer code kit)

From a **402 probe JSON**, emit copy-paste **curl**, **fetch (ESM)**, and **Python** retry scripts with `PAYMENT_PROOF` placeholders.

Agents use this to **call** paid endpoints in code. Companion to **Agent Playbook** (SKILL prose) on PR #15.

- Never signs or spends
- No npm install
- `node test/smoke.mjs` for CI

## CLI

```bash
node recipes.mjs probe.json --mode curl
node recipes.mjs probe.json --mode fetch
node recipes.mjs probe.json --mode python
node recipes.mjs probe.json --mode bundle
```

## Browser

Open `index.html` locally or on static hosting — same inputs as other x402 tools.

## Sell

“x402 buyer integration snippet pack” bundled with a Scout Report: vendor drops your `retry.sh` / `client.mjs` into their agent repo after audit.