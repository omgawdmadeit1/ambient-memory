# x402 Agent Playbook (no-capital agent kit)

Turn a **402 probe** or **`.well-known/x402` resource** into installable agent artifacts:

- **Buyer `SKILL.md`** — how a Cursor / Claude agent calls the endpoint (stops before spend)
- **Seller `SKILL.md`** — listing copy + ship checklist for selling the same endpoint
- **`mcp-tool.json` stub** — paste into MCP server definitions
- **Dry-run steps** — human-readable pay choreography without signing

Zero dependencies. No build step. This kit never signs, pays, posts, or deploys.

## Why this kit (vs other x402 tools in repo)

| Tool | Job |
|------|-----|
| Price Sheet | unit economics |
| Accepts Composer | `accepts[]` manifest |
| Scout Report | graded 402 audit |
| OpenAPI Route Map | gate plan from spec |
| Break-Even Sheet | Whop vs per-call rail choice |
| **Agent Playbook** | **SKILL + MCP files agents actually install** |

## Run locally

```bash
cd tools/x402-agent-playbook
node test/smoke.mjs

# Buyer skill to stdout
node playbook.mjs ../path/to/probe.json --mode buyer

# Full JSON bundle
node playbook.mjs probe.json --mode bundle

# Pick resource[2] from well-known catalog
node playbook.mjs ../../../.well-known-snippet.json --resource-index 2 --mode seller
```

Browser (no backend):

```bash
python3 -m http.server 8766
# open http://127.0.0.1:8766/index.html
```

## Earn path

1. **Product SKU** — “x402 agent kit for your API” ($49–$149): deliver buyer + seller SKILL + dry-run doc from one probe call.
2. **Lead gen** — host the static page next to Scout Report; footer → Ten Send when distribution is the bottleneck.
3. **LVL catalog** — use seller SKILL checklist to list on `lvlltd.com` discovery after Joseph OK.

Not a make.fun submission.