/**
 * Generate README / DevRel snippets for x402-paid APIs (zero dependencies).
 */

const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

export function usdToAtomic(usd) {
  const n = Number(usd);
  if (!Number.isFinite(n) || n < 0) throw new Error("invalid usd");
  return String(Math.round(n * 1_000_000));
}

/**
 * @param {{
 *   apiName: string,
 *   resourceUrl: string,
 *   usdPerCall: number,
 *   network: "base" | "solana" | "dual",
 *   payToBase?: string,
 *   payToSolana?: string,
 *   description?: string,
 * }} opts
 */
export function buildReadmeSection(opts) {
  const name = (opts.apiName || "API").trim();
  const resource = (opts.resourceUrl || "https://api.example.com/v1/run").trim();
  const usd = Number(opts.usdPerCall) || 0.01;
  const atomic = usdToAtomic(usd);
  const desc = (opts.description || `Paid call to ${name}`).trim();

  const accepts = [];
  if (opts.network === "base" || opts.network === "dual") {
    if (!opts.payToBase) throw new Error("payToBase required for Base");
    accepts.push({
      scheme: "exact",
      network: "base",
      maxAmountRequired: atomic,
      resource,
      description: desc,
      mimeType: "application/json",
      payTo: opts.payToBase.trim(),
      asset: BASE_USDC,
      maxTimeoutSeconds: 120,
    });
  }
  if (opts.network === "solana" || opts.network === "dual") {
    if (!opts.payToSolana) throw new Error("payToSolana required for Solana");
    accepts.push({
      scheme: "exact",
      network: "solana-mainnet",
      maxAmountRequired: atomic,
      resource,
      description: desc,
      mimeType: "application/json",
      payTo: opts.payToSolana.trim(),
      maxTimeoutSeconds: 120,
    });
  }
  if (!accepts.length) throw new Error("pick network base, solana, or dual");

  const body402 = { x402Version: 1, accepts };
  const bodyStr = JSON.stringify(body402, null, 2);
  const curlPath = resource.replace(/^https?:\/\/[^/]+/, "") || "/v1/run";

  const mermaid = [
    "sequenceDiagram",
    "    participant Client",
    "    participant API as Paid API",
    "    participant Wallet",
    "    Client->>API: POST (no payment yet)",
    "    API-->>Client: HTTP 402 + accepts[]",
    "    Client->>Wallet: Sign USDC transfer",
    "    Wallet-->>Client: Payment proof",
    "    Client->>API: POST + payment header",
    "    API-->>Client: HTTP 200 + result",
  ].join("\n");

  const md = [
    `## ${name} — micropayments (x402)`,
    ``,
    `Each **paid** call costs **$${usd} USDC** (atomic \`${atomic}\`). Unpaid requests receive **HTTP 402** with payment instructions.`,
    ``,
    `### Flow`,
    ``,
    "```mermaid",
    mermaid,
    "```",
    ``,
    `### Try unpaid (expect 402)`,
    ``,
    "```bash",
    `curl -sS -D - -X POST \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -d '{"prompt":"hello"}' \\`,
    `  "https://REPLACE_HOST${curlPath}"`,
    "```",
    ``,
    `### 402 body shape`,
    ``,
    "```json",
    bodyStr,
    "```",
    ``,
    `### Integrating as a client`,
    ``,
    "1. Call the route; on **402**, parse `accepts[]` and pay via your wallet/facilitator.",
    "2. Retry the same request with the **payment proof** header your gateway expects.",
    "3. On **200**, use the response body as normal.",
    ``,
    `> Payment verification is implemented by the API operator (facilitator, on-chain settle, or custom). This snippet documents the **402 contract** only.`,
    ``,
  ].join("\n");

  return {
    version: "lvl-x-docs-kit-1",
    generated_at: new Date().toISOString(),
    api_name: name,
    resource,
    economics: { usd_per_call: usd, usdc_atomic: atomic },
    accepts,
    readme_markdown: md,
    files: {
      "402-response.example.json": JSON.stringify(body402, null, 2),
      "INTEGRATION.md": md,
    },
  };
}