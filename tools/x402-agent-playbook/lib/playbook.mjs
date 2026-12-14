/**
 * Generate agent-operable playbooks (SKILL.md + MCP stubs) from x402 402 probes
 * or `.well-known/x402` resource entries. Zero dependencies.
 */

const EVM = /^0x[a-fA-F0-9]{40}$/;

export function atomicToUsd(atomic, decimals = 6) {
  const n = BigInt(String(atomic).trim() || "0");
  const div = 10n ** BigInt(decimals);
  const whole = n / div;
  const frac = n % div;
  if (frac === 0n) return whole.toString();
  const fracStr = frac.toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${whole}.${fracStr}`;
}

export function networkLabel(network) {
  switch (network) {
    case "base":
    case "eip155:8453":
      return "Base USDC";
    case "solana-mainnet":
      return "Solana USDC";
    default:
      return network || "unknown";
  }
}

export function normalizeNetwork(network) {
  if (network === "eip155:8453") return "base";
  return network;
}

export function extractAccepts(payload) {
  if (!payload || typeof payload !== "object") return [];
  if (Array.isArray(payload.accepts)) return payload.accepts;
  if (payload.body && Array.isArray(payload.body.accepts)) return payload.body.accepts;
  if (Array.isArray(payload.resources) && payload.resources[0]?.accepts) {
    return payload.resources[0].accepts;
  }
  return [];
}

/**
 * Normalize probe JSON, raw 402 body, or a single well-known resource object.
 */
export function normalizeInput(payload, opts = {}) {
  if (!payload || typeof payload !== "object") {
    throw new Error("input must be a JSON object");
  }

  let resource = (opts.resource || payload.resource || payload.url || "").trim();
  let method = (opts.method || payload.method || "GET").toUpperCase();
  let name = (opts.name || payload.name || "").trim();
  let description = (opts.description || payload.description || "").trim();
  let accepts = extractAccepts(payload);

  if (Array.isArray(payload.resources)) {
    const idx = opts.resourceIndex ?? 0;
    const pick = payload.resources[idx];
    if (!pick) throw new Error(`resources[${idx}] not found`);
    resource = (pick.resource || pick.url || resource).trim();
    method = (pick.method || method).toUpperCase();
    name = (pick.name || name).trim();
    description = (pick.description || description).trim();
    if (Array.isArray(pick.accepts)) accepts = pick.accepts;
  }

  if (!resource && accepts[0]?.resource) resource = accepts[0].resource.trim();
  if (!resource) throw new Error("could not determine resource URL");

  return { resource, method, name, description, accepts, status: payload.status };
}

export function pickAccept(accepts, prefer = "base") {
  if (!accepts?.length) return null;
  const want = normalizeNetwork(prefer);
  const exact = accepts.find((a) => normalizeNetwork(a.network) === want);
  return exact || accepts[0];
}

export function dryRunSteps(ctx) {
  const accept = pickAccept(ctx.accepts, "base");
  if (!accept) {
    return [
      `1. ${ctx.method} ${ctx.resource}`,
      "2. Expect HTTP 402 with accepts[] — input JSON had none.",
    ];
  }
  const usd = atomicToUsd(accept.maxAmountRequired || accept.amount || "0");
  const rail = networkLabel(accept.network);
  return [
    `1. ${ctx.method} ${ctx.resource} (no payment headers).`,
    "2. Assert status 402 and parse JSON body.accepts or PAYMENT-REQUIRED header.",
    `3. Choose rail: ${rail}, maxAmountRequired ${accept.maxAmountRequired} (~$${usd} USDC), payTo ${accept.payTo}.`,
    "4. STOP — this kit does not sign or spend. Human or funded wallet signs per facilitator docs, then retries with payment proof header.",
    `5. Retry ${ctx.method} ${accept.resource || ctx.resource} with PAYMENT-SIGNATURE / x-payment (per your facilitator).`,
    "6. On 200, parse response body per mimeType (usually application/json).",
  ];
}

function slugify(name) {
  return (name || "x402-endpoint")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

/**
 * @param {ReturnType<normalizeInput>} ctx
 * @param {{ skillName?: string, facilitatorUrl?: string }} opts
 */
export function renderBuyerSkill(ctx, opts = {}) {
  const accept = pickAccept(ctx.accepts, "base");
  const skillName = opts.skillName || slugify(ctx.name || "x402-buyer");
  const priceLine = accept
    ? `~$${atomicToUsd(accept.maxAmountRequired || accept.amount || "0")} USDC (${networkLabel(accept.network)}) per call`
    : "price from accepts[] after probe";

  const lines = [
    "---",
    `name: ${skillName}`,
    "description: Call a paid x402 HTTP endpoint as an autonomous buyer agent — discover 402, select rail, stop before spend unless the user explicitly funds payment.",
    "---",
    "",
    `# ${ctx.name || "x402 paid endpoint"} (buyer)`,
    "",
    "## When to use",
    "",
    `Use when the user or task needs data from **${ctx.resource}** and payment is x402 USDC micropayment, not Stripe.`,
    "",
    "## Constraints (no-capital kit)",
    "",
    "- **Never** sign transactions or call pay/settle APIs unless the user explicitly approves spend and provides wallet access.",
    "- This skill is planning + retry choreography only; run **dry-run steps** first.",
    "- Prefer Base rail when listed; fall back to first accept entry.",
    "",
    "## Endpoint",
    "",
    `- **Resource:** ${ctx.resource}`,
    `- **Method:** ${ctx.method}`,
    `- **List price (indicative):** ${priceLine}`,
    "",
  ];

  if (ctx.description) {
    lines.push("## What you get after pay", "", ctx.description.trim(), "");
  }

  lines.push("## Dry-run procedure", "");
  for (const step of dryRunSteps(ctx)) {
    lines.push(`- ${step}`);
  }

  if (accept) {
    lines.push(
      "",
      "## Selected accept (default rail)",
      "",
      "```json",
      JSON.stringify(accept, null, 2),
      "```",
      "",
    );
  }

  const fac = opts.facilitatorUrl || "https://docs.cdp.coinbase.com/x402";
  lines.push(
    "## Payment handoff",
    "",
    `Facilitator reference: ${fac}`,
    "",
    "After payment is confirmed out-of-band, retry the same resource with the payment proof header your stack expects (CDP x402, Paybox, or custom).",
    "",
    "## Verification without spend",
    "",
    "Use `tools/x402-scout-report` or `tools/x402-accepts-composer/probe.mjs` on this URL to capture accepts[] for audits — no wallet required.",
    "",
  );

  return lines.join("\n");
}

export function renderSellerSkill(ctx, opts = {}) {
  const skillName = opts.skillName || slugify(ctx.name || "x402-seller");
  const usd = ctx.accepts[0]
    ? atomicToUsd(ctx.accepts[0].maxAmountRequired || ctx.accepts[0].amount || "0")
    : "?";

  return [
    "---",
    `name: ${skillName}`,
    "description: List and describe an x402-gated API for agent buyers — manifest copy, discovery, and sales collateral without deploying or spending.",
    "---",
    "",
    `# ${ctx.name || "Sell this x402 endpoint"}`,
    "",
    "## Positioning",
    "",
    ctx.description ||
      "Paid API unlock for autonomous agents. Free outline in chat; sealed response after USDC on Base.",
    "",
    "## Offer card (paste into listings)",
    "",
    `- **SKU slug:** \`${slugify(ctx.name)}\``,
    `- **URL:** ${ctx.resource}`,
    `- **Method:** ${ctx.method}`,
    `- **From:** ~$${usd} USDC per call`,
    "",
    "## Agent buyer instructions (summary)",
    "",
    "1. Call endpoint unauthenticated → receive HTTP 402 + accepts[].",
    "2. Buyer agent stops and asks human to fund ~$X USDC on listed rail.",
    "3. After settle, buyer retries with payment proof header.",
    "",
    "## Ship checklist (seller agent, no deploy in this kit)",
    "",
    "- [ ] `accepts[]` linted with Accepts Composer or Scout Report",
    "- [ ] Resource URL matches gated route exactly",
    "- [ ] Add entry to site `.well-known/x402` `resources[]` when live",
    "- [ ] Optional: register on discovery (`lvlltd.com` catalog / CDP bazaar after first settle)",
    "- [ ] Pair with OpenAPI Route Map if the API has a spec",
    "",
    "## Upsell path",
    "",
    "Deliver **buyer SKILL.md** (from this playbook kit) + **scout report** as the paid digital good. Ten Send if distribution is the bottleneck.",
    "",
  ].join("\n");
}

export function renderMcpToolStub(ctx) {
  const toolName = slugify(ctx.name).replace(/-/g, "_");
  const accept = pickAccept(ctx.accepts, "base");
  return {
    name: toolName,
    description: `${ctx.name || "Paid API"} via x402. First call may return payment required; agent must not pay without user approval.`,
    inputSchema: {
      type: "object",
      properties: {
        dry_run: {
          type: "boolean",
          description: "If true, only document the 402 challenge — do not pay.",
          default: true,
        },
      },
    },
    x402: {
      resource: ctx.resource,
      method: ctx.method,
      preferredAccept: accept || null,
    },
  };
}

export function renderBundle(ctx, opts = {}) {
  return {
    buyerSkill: renderBuyerSkill(ctx, opts),
    sellerSkill: renderSellerSkill(ctx, opts),
    mcpTool: renderMcpToolStub(ctx),
    dryRun: dryRunSteps(ctx),
  };
}

export function lintPayToBase(accept) {
  if (normalizeNetwork(accept?.network) !== "base") return null;
  if (!accept.payTo || !EVM.test(accept.payTo)) {
    return "Base accept needs valid 0x payTo";
  }
  return null;
}