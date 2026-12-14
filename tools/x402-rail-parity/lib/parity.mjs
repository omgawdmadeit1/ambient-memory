/**
 * Multi-rail parity checks for x402 accepts[] (Solana + Base USDC).
 * Zero dependencies — browsers, Node, Workers.
 */

export const USDC = {
  solana: {
    network: "solana-mainnet",
    asset: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    decimals: 6,
    label: "Solana USDC",
  },
  base: {
    network: "base",
    networkCaip: "eip155:8453",
    asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    decimals: 6,
    label: "Base USDC",
  },
};

const EVM = /^0x[a-fA-F0-9]{40}$/i;
const SOL = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** @param {string | undefined} network */
export function normalizeNetwork(network) {
  const n = (network || "").trim().toLowerCase();
  if (!n) return "unknown";
  if (n === "base" || n === "eip155:8453" || n === "base-mainnet") return "base";
  if (n === "solana-mainnet" || n === "solana" || n.startsWith("solana:")) return "solana";
  return n;
}

/**
 * @param {unknown} payload
 * @returns {object[]}
 */
export function extractAccepts(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  const p = /** @type {Record<string, unknown>} */ (payload);
  if (Array.isArray(p.accepts)) return p.accepts;
  if (p.body && typeof p.body === "object" && Array.isArray(/** @type {object} */ (p.body).accepts)) {
    return /** @type {{ accepts: object[] }} */ (p.body).accepts;
  }
  if (p.x402 && typeof p.x402 === "object" && Array.isArray(/** @type {object} */ (p.x402).accepts)) {
    return /** @type {{ accepts: object[] }} */ (p.x402).accepts;
  }
  return [];
}

/**
 * @typedef {{ level: "error" | "warn" | "info", code: string, message: string }} Issue
 */

/**
 * @param {object[]} accepts
 * @returns {{ score: number, maxScore: number, passed: boolean, issues: Issue[], rails: Record<string, object[]>, summary: string[] }}
 */
export function analyzeParity(accepts) {
  /** @type {Issue[]} */
  const issues = [];
  /** @type {Record<string, object[]>} */
  const rails = { solana: [], base: [], other: [] };
  let score = 0;
  const maxScore = 100;
  /** @type {string[]} */
  const summary = [];

  if (!accepts.length) {
    issues.push({ level: "error", code: "empty", message: "accepts[] is empty" });
    return { score: 0, maxScore, passed: false, issues, rails, summary: ["No accepts to analyze."] };
  }

  score += 10;
  summary.push(`${accepts.length} accept entr${accepts.length === 1 ? "y" : "ies"}.`);

  for (let i = 0; i < accepts.length; i++) {
    const a = accepts[i];
    const rail = normalizeNetwork(a.network);
    const bucket = rail === "solana" || rail === "base" ? rail : "other";
    rails[bucket].push(a);

    const p = `accepts[${i}]`;
    if (a.scheme && a.scheme !== "exact") {
      issues.push({ level: "warn", code: "scheme", message: `${p}: scheme "${a.scheme}" (expected exact)` });
    }
    if (!a.maxAmountRequired) {
      issues.push({ level: "error", code: "missing_amount", message: `${p}: maxAmountRequired required` });
    }
    if (!a.payTo) {
      issues.push({ level: "error", code: "missing_payto", message: `${p}: payTo required` });
    } else if (rail === "base" && !EVM.test(String(a.payTo))) {
      issues.push({ level: "error", code: "bad_base_payto", message: `${p}: invalid Base payTo` });
    } else if (rail === "solana" && !SOL.test(String(a.payTo))) {
      issues.push({ level: "error", code: "bad_sol_payto", message: `${p}: invalid Solana payTo` });
    }

    if (rail === "base" && a.asset && a.asset.toLowerCase() !== USDC.base.asset.toLowerCase()) {
      issues.push({
        level: "warn",
        code: "asset_base",
        message: `${p}: asset is not canonical Base USDC (${USDC.base.asset})`,
      });
    }
    if (rail === "solana" && a.asset && a.asset !== USDC.solana.asset) {
      issues.push({
        level: "warn",
        code: "asset_sol",
        message: `${p}: asset is not canonical Solana USDC`,
      });
    }
    if (!a.resource) {
      issues.push({ level: "warn", code: "missing_resource", message: `${p}: resource URL recommended for retries` });
    }
  }

  const amounts = new Set(
    accepts.map((a) => String(a.maxAmountRequired || "").trim()).filter(Boolean),
  );
  if (amounts.size === 1) {
    score += 25;
    const amt = [...amounts][0];
    summary.push(`Single maxAmountRequired across rails (${amt} atomic USDC).`);
  } else if (amounts.size > 1) {
    issues.push({
      level: "error",
      code: "amount_mismatch",
      message: `Rails disagree on maxAmountRequired: ${[...amounts].join(", ")}`,
    });
    summary.push("Amount mismatch between rails — agents may pick a cheaper rail by accident.");
  }

  const resources = new Set(
    accepts.map((a) => String(a.resource || "").trim()).filter(Boolean),
  );
  if (resources.size <= 1 && resources.size > 0) {
    score += 20;
    summary.push("resource URL aligned across entries.");
  } else if (resources.size > 1) {
    issues.push({
      level: "error",
      code: "resource_mismatch",
      message: `Multiple resource URLs in one 402: ${[...resources].join(" | ")}`,
    });
  }

  const payTos = new Set(accepts.map((a) => `${normalizeNetwork(a.network)}:${String(a.payTo || "").toLowerCase()}`));
  if (payTos.size === accepts.length) {
    score += 10;
  }

  const hasSol = rails.solana.length > 0;
  const hasBase = rails.base.length > 0;
  if (hasSol && hasBase) {
    score += 25;
    summary.push("Dual-rail: Solana and Base both present.");
  } else if (hasSol || hasBase) {
    score += 12;
    summary.push(`Single rail only (${hasSol ? "Solana" : "Base"}). Add the other for buyer choice.`);
    issues.push({
      level: "info",
      code: "single_rail",
      message: "Only one chain rail — OK for MVP; parity tool expects both for full score.",
    });
  }

  if (rails.other.length) {
    issues.push({
      level: "warn",
      code: "unknown_network",
      message: `${rails.other.length} accept(s) on unrecognized network values`,
    });
  }

  const errors = issues.filter((x) => x.level === "error");
  const passed = errors.length === 0 && accepts.length > 0;

  return {
    score: Math.min(score, maxScore),
    maxScore,
    passed,
    issues,
    rails: {
      solana: rails.solana,
      base: rails.base,
      other: rails.other,
    },
    summary,
  };
}

/**
 * CI-friendly manifest from parity analysis.
 * @param {object[]} accepts
 * @param {{ resourceHint?: string }} [opts]
 */
export function buildParityManifest(accepts, opts = {}) {
  const analysis = analyzeParity(accepts);
  return {
    tool: "x402-rail-parity",
    version: 1,
    generated_at: new Date().toISOString(),
    resource_hint: opts.resourceHint || accepts[0]?.resource || null,
    parity: {
      passed: analysis.passed,
      score: analysis.score,
      max_score: analysis.maxScore,
      rails: {
        solana: analysis.rails.solana.length,
        base: analysis.rails.base.length,
        other: analysis.rails.other.length,
      },
    },
    canonical_usdc: USDC,
    issues: analysis.issues,
    accepts_snapshot: accepts,
  };
}

/**
 * @param {ReturnType<typeof analyzeParity>} analysis
 * @param {{ title?: string, url?: string }} [meta]
 */
export function formatMarkdownReport(analysis, meta = {}) {
  const lines = [
    `# ${meta.title || "x402 rail parity report"}`,
    "",
    meta.url ? `**Probe URL:** ${meta.url}` : null,
    `**Score:** ${analysis.score}/${analysis.maxScore} · **${analysis.passed ? "PASS" : "FAIL"}**`,
    "",
    "## Summary",
    ...analysis.summary.map((s) => `- ${s}`),
    "",
    "## Issues",
  ].filter(Boolean);

  if (!analysis.issues.length) {
    lines.push("- None");
  } else {
    for (const i of analysis.issues) {
      lines.push(`- [${i.level}] **${i.code}** — ${i.message}`);
    }
  }
  lines.push("", "---", "_Generated by sku-race tools/x402-rail-parity (no wallet, no spend)._");
  return lines.join("\n");
}