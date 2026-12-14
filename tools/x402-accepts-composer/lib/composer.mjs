/**
 * Build x402 `accepts[]` payloads for Solana and Base USDC (exact scheme).
 * Zero dependencies — safe for Workers, browsers, and Node.
 */

export const PRESETS = {
  solana: {
    network: "solana-mainnet",
    asset: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    decimals: 6,
    payToHint: "Solana USDC token account (ATA)",
  },
  base: {
    network: "base",
    asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    decimals: 6,
    payToHint: "EVM address receiving USDC on Base",
  },
};

const SOLANA_BASE58 =
  /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

const EVM_ADDRESS = /^0x[a-fA-F0-9]{40}$/;

export function usdToAtomic(usd, decimals = 6) {
  const n = Number(usd);
  if (!Number.isFinite(n) || n < 0) {
    throw new Error("amount_usd must be a non-negative number");
  }
  const factor = 10 ** decimals;
  return String(Math.round(n * factor));
}

export function validatePayTo(network, payTo) {
  const t = (payTo || "").trim();
  if (!t) return "payTo is required";
  if (network === "solana-mainnet" && !SOLANA_BASE58.test(t)) {
    return "Solana payTo should look like a base58 pubkey (32–44 chars)";
  }
  if (network === "base" && !EVM_ADDRESS.test(t)) {
    return "Base payTo must be a 0x-prefixed 20-byte address";
  }
  return null;
}

/**
 * @param {{
 *   rails: Array<{ preset: keyof typeof PRESETS, payTo: string, amountAtomic?: string, amountUsd?: number }>,
 *   resource: string,
 *   description?: string,
 *   mimeType?: string,
 *   maxTimeoutSeconds?: number,
 * }} opts
 */
export function buildAccepts(opts) {
  const resource = (opts.resource || "").trim();
  if (!resource) throw new Error("resource URL is required");

  const rails = opts.rails || [];
  if (rails.length === 0) throw new Error("at least one rail is required");

  const accepts = rails.map((rail) => {
    const preset = PRESETS[rail.preset];
    if (!preset) throw new Error(`unknown preset: ${rail.preset}`);

    let atomic = rail.amountAtomic;
    if (atomic != null) {
      atomic = String(atomic).trim();
    } else if (rail.amountUsd != null) {
      atomic = usdToAtomic(rail.amountUsd, preset.decimals);
    } else {
      throw new Error("each rail needs amountUsd or amountAtomic");
    }

    const payErr = validatePayTo(preset.network, rail.payTo);
    if (payErr) throw new Error(`${rail.preset}: ${payErr}`);

    const entry = {
      scheme: "exact",
      network: preset.network,
      maxAmountRequired: atomic,
      resource,
      description: (opts.description || "Paid API call").trim(),
      mimeType: opts.mimeType || "application/json",
      payTo: rail.payTo.trim(),
      maxTimeoutSeconds: opts.maxTimeoutSeconds ?? 120,
    };

    if (preset.asset) {
      entry.asset = preset.asset;
    }

    return entry;
  });

  return accepts;
}

export function build402Body(accepts, x402Version = 1) {
  return { x402Version, accepts };
}

/**
 * Some gateways return PAYMENT-REQUIRED (RFC draft) as base64 JSON.
 */
export function encodePaymentRequiredHeader(body) {
  const json = JSON.stringify(body);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(json, "utf8").toString("base64");
  }
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export function decodePaymentRequiredHeader(b64) {
  const raw = (b64 || "").trim();
  if (!raw) throw new Error("empty payment-required header");
  let json;
  if (typeof Buffer !== "undefined") {
    json = Buffer.from(raw, "base64").toString("utf8");
  } else {
    json = atob(raw);
  }
  return JSON.parse(json);
}

/**
 * Lint an existing accepts array (from probe or paste).
 */
export function lintAccepts(accepts) {
  const issues = [];
  if (!Array.isArray(accepts)) {
    return [{ level: "error", message: "accepts must be an array" }];
  }
  accepts.forEach((a, i) => {
    const prefix = `accepts[${i}]`;
    if (a.scheme !== "exact") {
      issues.push({ level: "warn", message: `${prefix}: scheme "${a.scheme}" — composer only validates exact` });
    }
    if (!a.network) issues.push({ level: "error", message: `${prefix}: missing network` });
    if (!a.maxAmountRequired) issues.push({ level: "error", message: `${prefix}: missing maxAmountRequired` });
    if (!a.resource) issues.push({ level: "warn", message: `${prefix}: missing resource` });
    if (!a.payTo) issues.push({ level: "error", message: `${prefix}: missing payTo` });
    else if (a.network === "base" && !EVM_ADDRESS.test(a.payTo)) {
      issues.push({ level: "error", message: `${prefix}: invalid Base payTo` });
    } else if (a.network === "solana-mainnet" && !SOLANA_BASE58.test(a.payTo)) {
      issues.push({ level: "error", message: `${prefix}: invalid Solana payTo` });
    }
    if (a.network === "base" && !a.asset) {
      issues.push({ level: "warn", message: `${prefix}: Base USDC asset address recommended` });
    }
  });
  return issues;
}

export function exportManifest({ accepts, resource, label }) {
  return {
    version: "lvl-x-accepts-composer-1",
    generated_at: new Date().toISOString(),
    label: label || "multi-rail-api",
    resource,
    x402: build402Body(accepts),
    deployment: {
      env_var: "X402_ACCEPTS",
      hint: "JSON-stringify accepts[] into X402_ACCEPTS for tools/x402-gate-worker",
    },
    links: {
      price_sheet: "../x402-price-sheet/index.html",
      gate_worker: "../x402-gate-worker/README.md",
    },
  };
}