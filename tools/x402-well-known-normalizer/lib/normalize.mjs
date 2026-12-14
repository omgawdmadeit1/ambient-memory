/**
 * Normalize merchant .well-known/x402 and registry shapes into accepts[].
 * Zero dependencies. Read-only — no payments.
 */

const USDC = {
  base: {
    asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  },
  solana: {
    asset: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  },
};

const EVM = /^0x[a-fA-F0-9]{40}$/i;

/**
 * @param {string | undefined} network
 */
function mapNetwork(network) {
  const n = (network || "").trim().toLowerCase();
  if (n === "base" || n === "eip155:8453" || n === "base-mainnet") {
    return { network: "base", asset: USDC.base.asset };
  }
  if (n.includes("solana")) {
    return { network: "solana-mainnet", asset: USDC.solana.asset };
  }
  if (n === "usdc" || !n) {
    return { network: "base", asset: USDC.base.asset };
  }
  return { network: n, asset: undefined };
}

/**
 * @param {Record<string, unknown>} skill
 * @param {string} baseUrl
 */
function acceptFromSkillEntry(skill, baseUrl) {
  const x = /** @type {Record<string, unknown>} */ (skill.x402 || skill.payment || {});
  const challenge = String(x.challenge || x.url || x.resource || "").trim();
  const resource =
    challenge ||
    (skill.id ? `${baseUrl.replace(/\/$/, "")}/api/pay?skill=${skill.id}` : baseUrl);

  const { network, asset } = mapNetwork(
    String(x.network || x.chain || "base"),
  );
  const amount =
    x.maxAmountRequired ||
    x.amount_atomic_usdc ||
    x.amountAtomic ||
    (x.priceUsd != null ? String(Math.round(Number(x.priceUsd) * 1e6)) : null);

  const payTo = x.payTo || x.pay_to || x.recipient;
  if (!payTo || !amount) return null;

  return {
    scheme: "exact",
    network,
    asset: x.assetContract || x.asset || asset,
    payTo: String(payTo),
    maxAmountRequired: String(amount),
    resource,
    description: skill.name || skill.title || skill.id,
    extra: { skill_id: skill.id },
  };
}

/**
 * @param {Record<string, unknown>} channel
 * @param {string} sku
 */
function acceptFromRegistryChannel(channel, sku) {
  const url = String(channel.url || "").trim();
  if (!url) return null;
  const net = String(channel.network || "eip155:8453");
  const { network, asset } = mapNetwork(net);
  return {
    scheme: "exact",
    network,
    asset,
    payTo: String(channel.payTo || channel.pay_to || ""),
    maxAmountRequired: String(channel.amount_atomic_usdc || channel.maxAmountRequired || ""),
    resource: url,
    description: sku,
    extra: { sku },
  };
}

/**
 * @param {unknown} raw
 * @param {{ baseUrl?: string }} [opts]
 */
export function normalizeDocument(raw, opts = {}) {
  const warnings = /** @type {string[]} */ ([]);
  /** @type {object[]} */
  const accepts = [];

  if (!raw || typeof raw !== "object") {
    return { accepts, warnings: ["Document is not a JSON object"], merchant: {} };
  }

  const doc = /** @type {Record<string, unknown>} */ (raw);
  const baseUrl = (opts.baseUrl || doc.url || doc.origin || "https://merchant.example").toString();

  if (Array.isArray(doc.accepts)) {
    for (const a of doc.accepts) accepts.push({ ...a });
  }

  const skills = doc.skills || doc.services || doc.listings;
  if (Array.isArray(skills)) {
    for (const s of skills) {
      const row = acceptFromSkillEntry(s, baseUrl);
      if (row) accepts.push(row);
      else warnings.push(`Skipped skill without payTo/amount: ${s.id || s.name || "?"}`);
    }
  }

  if (doc.payment && typeof doc.payment === "object" && accepts.length === 0) {
    const p = /** @type {Record<string, unknown>} */ (doc.payment);
    warnings.push("Top-level payment block present; add skills[] or accepts[] for full map.");
    if (p.payTo && p.maxAmountRequired) {
      const { network, asset } = mapNetwork(String(p.network || "base"));
      accepts.push({
        scheme: "exact",
        network,
        asset: p.asset || asset,
        payTo: String(p.payTo),
        maxAmountRequired: String(p.maxAmountRequired),
        resource: String(p.resource || baseUrl),
        description: String(doc.name || "merchant default"),
      });
    }
  }

  if (doc.skus && Array.isArray(doc.skus)) {
    for (const row of doc.skus) {
      const ch = row.channels?.x402;
      if (ch) {
        const a = acceptFromRegistryChannel(ch, row.sku);
        if (a) accepts.push(a);
      }
    }
  }

  if (doc.registry && typeof doc.registry === "object" && Array.isArray(doc.registry.skus)) {
    for (const row of doc.registry.skus) {
      if (row.kind === "x402_skill" && row.channels?.x402) {
        const a = acceptFromRegistryChannel(row.channels.x402, row.sku);
        if (a) accepts.push(a);
      }
    }
  }

  const deduped = dedupeAccepts(accepts, warnings);

  return {
    accepts: deduped,
    warnings,
    merchant: {
      name: doc.name || doc.title,
      url: baseUrl,
      protocol: doc.protocol || doc.payment?.protocol || "x402",
      x402_version: doc.x402Version || doc.x402_version || 1,
    },
  };
}

/**
 * @param {object[]} accepts
 * @param {string[]} warnings
 */
function dedupeAccepts(accepts, warnings) {
  const seen = new Set();
  const out = [];
  for (const a of accepts) {
    const key = `${a.network}:${a.resource}:${a.maxAmountRequired}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!a.payTo || !EVM.test(String(a.payTo)) && a.network === "base") {
      if (!a.payTo) warnings.push(`Missing payTo on ${a.resource || "?"}`);
    }
    out.push(a);
  }
  return out;
}

/**
 * @param {ReturnType<typeof normalizeDocument>} normalized
 */
export function buildDeployManifest(normalized) {
  return {
    tool: "x402-well-known-normalizer",
    version: 1,
    generated_at: new Date().toISOString(),
    merchant: normalized.merchant,
    warnings: normalized.warnings,
    x402Version: 1,
    accepts: normalized.accepts.map(stripExtra),
    deploy_hints: {
      routes: normalized.accepts.map((a) => ({
        resource: a.resource,
        methods: ["GET", "POST"],
        http_status: 402,
        payTo: a.payTo,
        maxAmountRequired: a.maxAmountRequired,
        network: a.network,
      })),
      note: "Manifest only — import accepts[] into your Worker/Hono 402 handler. No deploy from this tool.",
    },
  };
}

function stripExtra(a) {
  const { extra, ...rest } = a;
  return rest;
}