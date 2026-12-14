/**
 * Lint x402_skill registry rows before merchants list or merge catalogs.
 */

export const KNOWN_NETWORKS = new Set(["solana-mainnet", "eip155:8453", "eip155:1"]);

const PLACEHOLDER_PAY = /^(REPLACE|CHANGE|TODO|0x0+|So111)+/i;

/**
 * @param {unknown} input — one item, { items: [] }, or catalog-sheet export
 * @returns {{ ok: boolean, issues: Array<{ severity: 'error'|'warn', code: string, sku?: string, message: string }>, item_count: number }}
 */
export function lintCatalog(input) {
  const items = normalizeItems(input);
  const issues = [];
  const slugs = new Map();

  for (const item of items) {
    const sku = item.sku || "(missing sku)";
    const x = item.channels?.x402;
    if (!x) {
      issues.push({ severity: "error", code: "NO_X402_CHANNEL", sku, message: "Missing channels.x402 block." });
      continue;
    }

    if (!String(item.sku || "").startsWith("x402:")) {
      issues.push({
        severity: "warn",
        code: "SKU_PREFIX",
        sku,
        message: "SKU should start with x402: for registry consistency.",
      });
    }

    const slugFromSku = String(item.sku || "").replace(/^x402:/, "");
    const slugFromUrl = parseSkillFromUrl(x.url);
    if (slugFromUrl && slugFromSku && slugFromUrl !== slugFromSku) {
      issues.push({
        severity: "error",
        code: "SLUG_MISMATCH",
        sku,
        message: `SKU slug "${slugFromSku}" does not match pay URL skill "${slugFromUrl}".`,
      });
    }

    if (!x.url || !/^https?:\/\//i.test(x.url)) {
      issues.push({ severity: "error", code: "BAD_URL", sku, message: "Pay URL must be an absolute https URL." });
    } else if (!x.url.includes("skill=") && !x.url.match(/\/[a-z0-9-]+$/i)) {
      issues.push({
        severity: "warn",
        code: "URL_SHAPE",
        sku,
        message: "Pay URL has no ?skill= query; confirm agents can discover the skill id.",
      });
    }

    if (!x.amount_atomic_usdc || !/^\d+$/.test(String(x.amount_atomic_usdc))) {
      issues.push({
        severity: "error",
        code: "ATOMIC_AMOUNT",
        sku,
        message: "amount_atomic_usdc must be a non-negative integer string (USDC 6 decimals).",
      });
    } else {
      const atomic = Number(x.amount_atomic_usdc);
      if (atomic <= 0) {
        issues.push({ severity: "error", code: "ZERO_PRICE", sku, message: "Atomic amount is zero." });
      } else if (atomic < 1000) {
        issues.push({
          severity: "warn",
          code: "MICRO_PRICE",
          sku,
          message: `Price is very small (~${(atomic / 1e6).toFixed(6)} USDC); confirm intentional.`,
        });
      }
    }

    if (!x.network) {
      issues.push({ severity: "error", code: "NO_NETWORK", sku, message: "network is required." });
    } else if (!KNOWN_NETWORKS.has(x.network)) {
      issues.push({
        severity: "warn",
        code: "UNKNOWN_NETWORK",
        sku,
        message: `Network "${x.network}" is not in the preset list; verify CAIP id.`,
      });
    }

    if (!x.payTo || !String(x.payTo).trim()) {
      issues.push({ severity: "error", code: "MISSING_PAYTO", sku, message: "payTo wallet is empty." });
    } else if (PLACEHOLDER_PAY.test(String(x.payTo).trim())) {
      issues.push({
        severity: "error",
        code: "PLACEHOLDER_PAYTO",
        sku,
        message: "payTo still looks like a placeholder.",
      });
    }

    if (x.network === "eip155:8453" && x.payTo && !/^0x[a-fA-F0-9]{40}$/.test(String(x.payTo).trim())) {
      issues.push({
        severity: "warn",
        code: "BASE_ADDRESS_SHAPE",
        sku,
        message: "Base payTo should be a 0x… 20-byte address.",
      });
    }

    const key = slugFromSku || sku;
    if (slugs.has(key)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_SLUG",
        sku,
        message: `Duplicate slug "${key}" (also on ${slugs.get(key)}).`,
      });
    } else {
      slugs.set(key, sku);
    }
  }

  const errors = issues.filter((i) => i.severity === "error");
  return {
    ok: errors.length === 0,
    issues,
    item_count: items.length,
    error_count: errors.length,
    warn_count: issues.length - errors.length,
  };
}

/**
 * @param {ReturnType<typeof lintCatalog>} result
 */
export function renderLintMarkdown(result) {
  const lines = [
    `# x402 catalog lint`,
    ``,
    `**Items:** ${result.item_count} · **Errors:** ${result.error_count} · **Warnings:** ${result.warn_count}`,
    `**Shippable:** ${result.ok ? "yes (no errors)" : "no — fix errors first"}`,
    ``,
  ];
  if (result.issues.length === 0) {
    lines.push(`No issues found.`);
    return lines.join("\n");
  }
  lines.push(`| Severity | SKU | Code | Message |`, `| --- | --- | --- | --- |`);
  for (const i of result.issues) {
    lines.push(`| ${i.severity} | \`${i.sku || "—"}\` | ${i.code} | ${i.message.replace(/\|/g, "\\|")} |`);
  }
  return lines.join("\n");
}

function normalizeItems(input) {
  if (!input || typeof input !== "object") return [];
  if (Array.isArray(input)) return input;
  if (Array.isArray(input.items)) return input.items;
  if (input.channels?.x402) return [input];
  return [];
}

function parseSkillFromUrl(url) {
  if (!url) return "";
  try {
    const u = new URL(url);
    return u.searchParams.get("skill") || "";
  } catch {
    return "";
  }
}