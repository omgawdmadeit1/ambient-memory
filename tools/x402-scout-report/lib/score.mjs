/**
 * Score HTTP 402 / x402 probe payloads for client-ready audit reports.
 * Zero dependencies — works with output from probe tools or manual paste.
 */

const EVM = /^0x[a-fA-F0-9]{40}$/;
const SOL = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function extractAccepts(payload) {
  if (!payload || typeof payload !== "object") return [];
  if (Array.isArray(payload.accepts)) return payload.accepts;
  if (payload.body && Array.isArray(payload.body.accepts)) return payload.body.accepts;
  return [];
}

export function lintAccept(accept, index) {
  const issues = [];
  const p = `accepts[${index}]`;
  if (!accept.payTo) issues.push({ level: "error", code: "missing_payto", message: `${p}: payTo required` });
  else if (accept.network === "base" && !EVM.test(accept.payTo)) {
    issues.push({ level: "error", code: "bad_base_payto", message: `${p}: invalid Base address` });
  } else if (accept.network === "solana-mainnet" && !SOL.test(accept.payTo)) {
    issues.push({ level: "error", code: "bad_sol_payto", message: `${p}: invalid Solana address` });
  }
  if (!accept.maxAmountRequired) {
    issues.push({ level: "error", code: "missing_amount", message: `${p}: maxAmountRequired required` });
  }
  if (!accept.resource) {
    issues.push({ level: "warn", code: "missing_resource", message: `${p}: resource URL recommended` });
  }
  if (accept.network === "base" && !accept.asset) {
    issues.push({ level: "warn", code: "missing_asset", message: `${p}: Base USDC asset address recommended` });
  }
  if (accept.scheme && accept.scheme !== "exact") {
    issues.push({ level: "warn", code: "scheme", message: `${p}: scheme "${accept.scheme}" (expected exact)` });
  }
  return issues;
}

/**
 * @param {object} probe — { status, url, accepts?, body?, lint? }
 */
export function scoreProbe(probe) {
  const findings = [];
  let points = 0;
  const max = 100;

  const status = probe.status ?? probe.http_status;
  const accepts = probe.accepts?.length ? probe.accepts : extractAccepts(probe);

  if (status === 402) {
    points += 25;
    findings.push({ ok: true, text: "Endpoint returns HTTP 402 (payment required)." });
  } else {
    findings.push({ ok: false, text: `Status is ${status ?? "unknown"} — expected 402 for x402 gate.` });
  }

  if (accepts.length > 0) {
    points += 20;
    findings.push({ ok: true, text: `accepts[] has ${accepts.length} rail(s).` });
  } else {
    findings.push({ ok: false, text: "No accepts[] array found in body or probe root." });
  }

  const allIssues = [];
  accepts.forEach((a, i) => allIssues.push(...lintAccept(a, i)));
  const errors = allIssues.filter((x) => x.level === "error");
  if (accepts.length && errors.length === 0) {
    points += 25;
    findings.push({ ok: true, text: "All payTo addresses and amounts pass format lint." });
  } else if (errors.length) {
    findings.push({ ok: false, text: `${errors.length} blocking lint error(s).` });
  }

  const networks = new Set(accepts.map((a) => a.network));
  if (networks.has("base")) {
    const baseOk = accepts.filter((a) => a.network === "base").every((a) => a.asset);
    if (baseOk) {
      points += 10;
      findings.push({ ok: true, text: "Base rail includes USDC asset contract." });
    } else {
      findings.push({ ok: false, text: "Base rail missing asset — clients may not resolve USDC." });
    }
  }
  if (networks.size >= 2) {
    points += 10;
    findings.push({ ok: true, text: "Multi-rail accepts (broader agent client coverage)." });
  }

  const withResource = accepts.filter((a) => a.resource).length;
  if (accepts.length && withResource === accepts.length) {
    points += 10;
    findings.push({ ok: true, text: "Every accept entry names a resource URL." });
  } else if (accepts.length) {
    findings.push({ ok: false, text: "Some accepts missing resource URL." });
  }

  const timeoutOk = accepts.every(
    (a) => !a.maxTimeoutSeconds || (a.maxTimeoutSeconds >= 30 && a.maxTimeoutSeconds <= 600),
  );
  if (accepts.length && timeoutOk) {
    points += 10;
    findings.push({ ok: true, text: "maxTimeoutSeconds within sensible range (30–600s)." });
  } else if (accepts.length) {
    findings.push({ ok: false, text: "Review maxTimeoutSeconds (very short or long)." });
  }

  const grade =
    points >= 85 ? "A" : points >= 70 ? "B" : points >= 50 ? "C" : points >= 30 ? "D" : "F";

  return {
    score: Math.min(max, points),
    grade,
    findings,
    lint: allIssues,
    accepts,
    meta: {
      url: probe.url || probe.target_url || null,
      status,
      networks: [...networks],
    },
  };
}

export function renderMarkdown(result, opts = {}) {
  const who = opts.auditor || "Lvl X scout";
  const when = opts.date || new Date().toISOString().slice(0, 10);
  const lines = [
    `# x402 readiness report`,
    ``,
    `**Auditor:** ${who}  `,
    `**Date:** ${when}  `,
    result.meta.url ? `**Target:** ${result.meta.url}  ` : "",
    `**Score:** ${result.score}/100 (grade ${result.grade})`,
    ``,
    `## Summary`,
    ``,
    ...result.findings.map((f) => `- ${f.ok ? "✓" : "✗"} ${f.text}`),
    ``,
  ].filter(Boolean);

  if (result.lint.length) {
    lines.push(`## Lint`, ``);
    for (const i of result.lint) {
      lines.push(`- **${i.level}** (${i.code}): ${i.message}`);
    }
    lines.push(``);
  }

  if (result.accepts.length) {
    lines.push(`## accepts[] snapshot`, ``, "```json", JSON.stringify(result.accepts, null, 2), "```", ``);
  }

  lines.push(
    `---`,
    `Report generated by **x402 Scout Report** (SKU Race). Not financial or legal advice.`,
    `Next: fix blocking items, then gate traffic with a worker or facilitator verification.`,
  );
  return lines.join("\n");
}