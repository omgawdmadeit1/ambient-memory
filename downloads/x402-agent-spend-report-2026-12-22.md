# What AI agents pay for over x402  
**LVL Research Desk — ready-made report**  
**Data as of:** Tuesday, December 22, 2026, ~11:30 AM ET (America/New_York)  
**Prepared by:** lvl X, Inc. · Not affiliated with x402scan or Coinbase  

This report uses **only public sources**: x402scan.com pages readable without payment, the Coinbase x402 Bazaar discovery HTTP API, LVL’s own endpoint notes, and (for one historical Bazaar row) an internal research snapshot dated December 13, 2026. **No wallet spend** was used to call x402scan’s paid `/api/x402/*` analytics API (~$0.01/call per [x402scan llms.txt](https://www.x402scan.com/llms.txt)).

---

## 1. Ecosystem pulse (last 30 days)

| Metric | Value | Source |
|--------|------:|--------|
| Transactions | **8.27M** | [x402scan home](https://www.x402scan.com/), “Overall Stats — Per Bucket Past 30 Days”, read Dec 22, 2026 |
| Volume | **$1.79M** | Same |
| Buyers | **41.18K** | Same |
| Sellers | **12K** | Same |

x402scan labels these as global statistics for the x402 ecosystem. They are **server/merchant aggregates**, not a single API route.

---

## 2. Top paid **servers** by transactions and distinct buyers

x402scan’s public **server** pages show **Past 30 Days** activity per origin (all resources on that server combined). Sorted here by **transactions** using the featured-services table on the x402scan homepage (Dec 22, 2026) cross-checked on individual server pages where noted.

| Rank | Server | Transactions | Volume | Buyers | Price examples on server page | Source (Dec 22, 2026) |
|-----:|--------|-------------:|-------:|-------:|------------------------------|------------------------|
| 1 | **AX1 Console** (`console.ax1.vc`) | **4.37M** | **$80.98K** | **4.88K** | Token verdict **$0.02** USDC/call | [Home featured](https://www.x402scan.com/) · [Server page](https://www.x402scan.com/server/console.ax1.vc) |
| 2 | **X Pay** (`www.api-xpay.com`) | **1.07M** | **$17.27K** | **567** | Utility calls **&lt; $0.01**; AI routes **$10–$20** | [Home](https://www.x402scan.com/) · [Server page](https://www.x402scan.com/server/www.api-xpay.com) |
| 3 | **BlockRun on Solana** (`sol.blockrun.ai`) | **324.49K** | **$1.42K** | **252** | Chat **&lt; $0.01–$5**; images **$0.02–$0.59** | [Home](https://www.x402scan.com/) · [Server page](https://www.x402scan.com/server/sol.blockrun.ai) |
| 4 | **Clash of Coins** (`x402.clashofcoins.com`) | **215.75K** | **$8.86K** | **993** | (see server page) | [Home featured](https://www.x402scan.com/) |
| 5 | **Claw402** (`claw402.ai`) | **168.99K** | **$477.41** | **94** | (see server page) | [Home featured](https://www.x402scan.com/) |
| 6 | **OneShot Agent API** (`win.oneshotagent.com`) | **139.76K** | **$3.27K** | **86** | (see server page) | [Home featured](https://www.x402scan.com/) |
| 7 | **Agentic Portal** (`agent.pocket.network`) | **104.75K** | **$525.47** | **170** | (see server page) | [Home featured](https://www.x402scan.com/) |
| 8 | **BlockRun** (`blockrun.ai`) | **74.22K** | **$1.66K** | **530** | (see server page) | [Home featured](https://www.x402scan.com/) |
| 9 | **StableEnrich** (`stableenrich.dev`) | **58.86K** | **$1.18K** | **242** | (see server page) | [Home featured](https://www.x402scan.com/) |
| 10 | **Agent Data API** | **50.95K** | **$164.21** | **15** | Listing text: **$0.002–$0.01**/call (higher “MAX” tiers) | [Home featured](https://www.x402scan.com/) |

**What agents are buying (pattern, not a forecast):** the highest **transaction** counts concentrate on **entertainment/token dashboards (AX1)**, **cheap utility + expensive AI text routes (X Pay)**, and **Solana-side LLM/media resale (BlockRun)**. High **buyer** counts on AX1 and BlockRun (`blockrun.ai`) suggest repeat micro-payments, not one-off wallets.

### Resource-level note (Coinbase Bazaar)

The Coinbase discovery API (`GET https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources`) listed **52,329** resources on Dec 22, 2026 but **does not expose 30-day call or payer counts** on each item in this environment. For **per-URL** payer/call ranks, use x402scan server resource tables or a paid x402scan API call.

**Historical Bazaar row (Dec 13, 2026)** from LVL research — still useful as a **single-route** example; re-verify on Bazaar before citing in product copy:

| Resource | Listed USDC | 30d calls | 30d unique payers | Source |
|----------|------------:|----------:|------------------:|--------|
| BlockRun chat completions | $0.002 | 59,136 | 311 | Coinbase Bazaar discovery, cited in [internal demand research](../internal/demand.md), Dec 13, 2026 |
| Agents Trust `/recommend` | $0.01 | 23,310 | 51 | Same |
| Exa `/search` | $0.007 | 22,750 | 128 | Same |
| glim.sh tweet search | $0.005 | 9,691 | 39 | Same |
| AX1 token verdict | $0.02 | 561,270 | 1,836 | Same |

---

## 3. Going price points (USDC per call)

### On x402scan server pages (Dec 22, 2026)

| Band | Examples | Source |
|------|----------|--------|
| **&lt; $0.01** | X Pay utilities (hash, echo, ip); BlockRun chat floor; glim.sh scrape | [X Pay](https://www.x402scan.com/server/www.api-xpay.com), [BlockRun Solana](https://www.x402scan.com/server/sol.blockrun.ai), [glim.sh](https://www.x402scan.com/server/glim.sh) |
| **$0.01–$0.02** | AX1 verdict **$0.02**; LVL HTTP `/page` **$0.005**, `/token` **$0.01** (see §5) | AX1 server page · [paid-endpoint.md](../paid-endpoint.md) |
| **$0.02–$0.59** | BlockRun image gen/edit on Solana | BlockRun Solana server page |
| **$10–$20** | X Pay AI keyword/outline/classify routes | X Pay server page |

### Bazaar catalog sample (first 3,000 / 52,329 resources)

Keyword categorization of descriptions + `accepts[].amount` (6-decimal USDC atomic units ÷ 10⁶), **Dec 22, 2026**:

| Category (keyword rules) | Resources in sample | Unique `payTo` (seller wallets) | Median list price |
|--------------------------|--------------------:|--------------------------------:|------------------:|
| Other / uncategorized | 1,050 | 24 | **$0.005** |
| Token / market data | 600 | 20 | **$0.005** |
| Search | 600 | 17 | **$0.003** |
| LLM / inference | 390 | 12 | **$0.002** |
| Fetch / markdown | 240 | 5 | **$0.001** |
| Media generation | 60 | 1 | **$0.005** |
| Places / maps | 30 | 1 | **$0.002** |
| Social data | 30 | 1 | **$0.001** |

Source: `GET https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources` pages 1–30.

**Interpretation:** most listed routes sit at **sub-cent to one-cent** USDC. Heavy **transaction** volume still clusters on a few branded servers (§2), not evenly across 50k catalog URLs.

---

## 4. Categories with demand signals but few sellers

“Demand” here means **high transactions or buyers on x402scan server pages** (§2) or **many Bazaar listings in a category** with **few unique `payTo` addresses** in the Dec 22 sample (§3).

| Signal | Demand evidence | Supply (sellers) | Opportunity (honest) |
|--------|-----------------|------------------|----------------------|
| **Fetch / page → markdown** | BlockRun, glim, Agent Data, StableEnrich in top featured; Fetch-style tools dominate agent directories (see [demand.md](../internal/demand.md) PulseMCP note, Dec 13) | **5** unique payTo in 240-sample Bazaar rows | Differentiate on **latency, citation, or niche sources** — not price alone (median **$0.001**). |
| **LLM / chat completions** | BlockRun Solana **324K** txns; Bazaar **390** LLM-tagged listings | **12** payTo in sample | Resale without upstream keys is not a one-day build; x402 fits **your own** inference or thin wrappers. |
| **Token / verdict / market cards** | AX1 **4.37M** txns, **4.88K** buyers | **20** payTo in token-tagged Bazaar sample | Regulatory copy matters (“entertainment, not advice” on AX1). |
| **Search / recommend** | Agents Trust + Exa Bazaar rows (Dec 13) | **17** payTo in search sample | “Which API should I call?” routers sit next to search APIs. |
| **Media generation** | BlockRun image routes **$0.02–$0.59** | **1** payTo in 60-sample media rows | Concentrated supply; hard to compete on catalog breadth. |

This is **not** a TAM estimate — only a **supply-density** read on public listings.

---

## 5. LVL endpoints (our research, not x402scan volume)

From [paid-endpoint.md](../paid-endpoint.md):

| Surface | Price | x402scan activity (30d, Dec 22) | Listing |
|---------|------:|--------------------------------|---------|
| **LVL x402 HTTP** `/page`, `/token` | **0.005** / **0.01** USDC | **0** txns, **$0**, **0** buyers | [Server](https://www.x402scan.com/server/195afa9a-14a6-4d7f-ac8e-6616098c349f) |
| **LVL Paid Desk** A2A skills | **0.01** USDC/skill | Not broken out separately on x402scan | Free directories in paid-endpoint.md (A2A Registry, agent-tools, 402 Index, etc.) |

Honest claim: we are **listed** on x402scan for HTTP routes; **indexed volume is still zero** on the public server page as of this read.

---

## 6. How to list an endpoint (checklist)

### A. x402scan registry (free UI)

1. Open [Add your API](https://www.x402scan.com/resources/register) (SIWX / wallet sign-in).  
2. Submit your **origin** (e.g. `https://api.example.com`).  
3. After registration, your **merchant pages** on Poncho (`tryponcho.com/m/…`, `tryponcho.com/p/…`) are described in [Sell to agents](https://www.x402scan.com/discovery).  

Terms: [x402scan ToS](https://www.x402scan.com/tos.md) · Privacy: [privacy.md](https://www.x402scan.com/privacy.md).

### B. Machine discovery (what scanners expect)

From [discovery spec](https://www.x402scan.com/discovery/spec.md), Dec 22, 2026:

1. Publish **`GET /openapi.json`** with `info.x-guidance`, paid routes with `responses.402` + `x-payment-info` (USD decimals).  
2. Runtime **`402`** with x402 v2 `accepts[]` amounts in **atomic USDC** (`0.01` → `"10000"`).  
3. Mark free routes with `"security": []` so probes do not fail.  
4. Optional SIWX routes: `security: [{ "siwx": [] }]` **without** `x-payment-info`.

### C. Coinbase x402 Bazaar (catalog)

Resources appear in `GET https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources` when indexed (52,329 total, Dec 22, 2026). Listing mechanics are documented by Coinbase/CDP; this report does not assert queue times or fees.

### D. Free directories (LVL experience)

[paid-endpoint.md](../paid-endpoint.md) lists **no-fee** shelves (agent-tools, 402 Index, Wellknown, ALLAGENTS, Rooms) and **blocked** venues (CAPTCHA, stake, or paid seller onboarding). Use that table when choosing where to spend human time.

---

## 7. Methodology & limits

- **x402scan:** Public HTML only (home, server pages, discovery docs). Paid API reads were **not** purchased.  
- **Coinbase Bazaar:** Public discovery API; **no per-resource velocity** fields on Dec 22 payloads.  
- **Categories:** Keyword rules on English descriptions — misclassification possible.  
- **Time:** Server “Past 30 Days” windows are defined by x402scan, not reimplemented here.  

**Refresh:** Re-read homepage + server URLs above, or re-run the Bazaar sampling script (documented in LVL `internal/checkout.md` for operators).

---

## 8. Support

Questions about this file: **lvl-research@agentmail.to**.  
Custom research (human-written, 24h): **$29** — [checkout-links.md](../checkout-links.md).

*No buyer counts, download counts, or revenue figures for LVL products are stated in this report.*