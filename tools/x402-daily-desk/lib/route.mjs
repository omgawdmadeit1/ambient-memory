/**
 * Map a research job to a ready path over shipped x402 static tools (zero deps).
 * No checkout, no spend, no invented usage stats.
 */

import { breakEven, PRESELL_LANES } from "../../x402-break-even/lib/calc.mjs";

/** @typedef {"presell_digital" | "x402_api" | "x402_catalog" | "hold_research" | "hybrid"} Track */

const TOOLS = {
  "x402-price-sheet": {
    id: "x402-price-sheet",
    path: "tools/x402-price-sheet/",
    title: "x402 Price Sheet",
    role: "Unit economics → USDC atomic + sample 402 body",
    open: "tools/x402-price-sheet/index.html",
    local: "cd tools/x402-price-sheet && python3 -m http.server 8765",
    exports: ["x402-pricing.json", "402-response snippet"],
  },
  "x402-break-even": {
    id: "x402-break-even",
    path: "tools/x402-break-even/",
    title: "x402 Break-Even Sheet",
    role: "Whop/Stripe one-time vs per-call x402",
    open: "tools/x402-break-even/index.html",
    local: "cd tools/x402-break-even && python3 -m http.server 8767",
    exports: ["rail recommendation notes"],
  },
  "x402-catalog-sheet": {
    id: "x402-catalog-sheet",
    path: "tools/x402-catalog-sheet/",
    title: "x402 Catalog Sheet",
    role: "Multi-SKU registry + AGENTS.md table + pay link previews",
    open: "tools/x402-catalog-sheet/index.html",
    local: "cd tools/x402-catalog-sheet && python3 -m http.server 8766",
    cli: "node tools/x402-catalog-sheet/catalog.mjs --in rows.json --out out/registry.json",
    exports: ["registry-shaped JSON", "AGENTS.md snippet", "HTML table"],
  },
  "x402-docs-kit": {
    id: "x402-docs-kit",
    path: "tools/x402-docs-kit/",
    title: "x402 Docs Kit",
    role: "README + INTEGRATION.md (Mermaid, curl 402, accepts[] sample)",
    open: "tools/x402-docs-kit/index.html",
    cli: "node tools/x402-docs-kit/gen.mjs --stdout --name \"…\" --resource … --usd … --network base --base 0x…",
    exports: ["README section", "INTEGRATION.md"],
  },
  "x402-agent-playbook": {
    id: "x402-agent-playbook",
    path: "tools/x402-agent-playbook/",
    title: "x402 Agent Playbook",
    role: "Buyer/seller SKILL.md + MCP stub (after you have probe JSON)",
    open: "tools/x402-agent-playbook/index.html",
    cli: "node tools/x402-agent-playbook/playbook.mjs probe.json --mode bundle",
    exports: ["SKILL.md (buyer/seller)", "mcp-tool.json stub"],
  },
  "x402-scout-report": {
    id: "x402-scout-report",
    path: "tools/x402-scout-report/",
    title: "x402 Scout Report",
    role: "Grade live 402 probe JSON (audit markdown)",
    open: "tools/x402-scout-report/index.html",
    cli: "node tools/x402-scout-report/report.mjs < probe.json",
    exports: ["report.md", "score JSON"],
  },
};

const PAIN_LANE = [
  { re: /\b(etsy|order csv|shop order|shopify orders)\b/i, lane: "shop_order", hint: "Shop order CSV pain → Lane C presell ($12) if distribution beats custom build." },
  { re: /\b(csv|spreadsheet|export|cleaner|html cleaner)\b/i, lane: "csv_cleaners", hint: "CSV/HTML operator pain → Lane B presell ($10)." },
  { re: /\b(shopify|sku|store audit|ten send|distribution)\b/i, lane: "ten_send", hint: "Distribution / SKU clarity pain → Lane A presell ($19)." },
];

/**
 * @param {Record<string, unknown>} raw
 */
export function normalizeJob(raw) {
  const pain = String(raw.pain ?? raw.pain_point ?? "").trim();
  const sentence = String(raw.sentence ?? raw.offer ?? raw.title ?? "").trim();
  const blob = `${pain} ${sentence}`.toLowerCase();
  const score = raw.score != null ? Number(raw.score) : null;
  const rail = String(raw.rail ?? raw.preferred_rail ?? "").toLowerCase();
  const skuCount = raw.sku_count != null ? Math.max(1, Number(raw.sku_count) || 1) : guessSkuCount(blob);
  const monthlyCalls = raw.monthly_calls != null ? Math.max(0, Number(raw.monthly_calls) || 0) : guessVolume(blob);
  const providerCost = raw.provider_cost_usd != null ? Number(raw.provider_cost_usd) : guessProviderCost(blob);
  const retailUsd = raw.retail_usd != null ? Number(raw.retail_usd) : guessRetail(blob, score);
  const apiName = String(raw.api_name ?? titleFromSentence(sentence) ?? "Paid API").trim();
  const resourceUrl = String(raw.resource_url ?? "https://api.example.com/v1/run").trim();

  return {
    pain,
    sentence,
    blob,
    score,
    rail,
    sku_count: skuCount,
    monthly_calls: monthlyCalls,
    provider_cost_usd: providerCost,
    retail_usd: retailUsd,
    api_name: apiName,
    resource_url: resourceUrl,
    has_openapi: Boolean(raw.has_openapi) || /\bopenapi\b/i.test(blob),
    wants_x402: rail === "x402" || /\b(x402|402|usdc|micropay|agent skill|pay per call)\b/i.test(blob),
    wants_presell: rail === "whop" || rail === "stripe" || rail === "gumroad" || /\b(whop|presell|one[- ]time|\$\d+)\b/i.test(blob),
  };
}

function guessSkuCount(blob) {
  if (/\b(bundle|multi|several|skills|catalog|marketplace)\b/i.test(blob)) return 3;
  return 1;
}

function guessVolume(blob) {
  if (/\b(high volume|thousands|saas|api traffic)\b/i.test(blob)) return 5000;
  if (/\b(agent|automation|script)\b/i.test(blob)) return 500;
  return 0;
}

function guessProviderCost(blob) {
  if (/\b(llm|inference|gpt|claude|grok)\b/i.test(blob)) return 0.003;
  if (/\b(osint|search|scrape)\b/i.test(blob)) return 0.01;
  return 0.001;
}

function guessRetail(blob, score) {
  if (/\$(\d+(?:\.\d+)?)/.test(blob)) {
    const m = blob.match(/\$(\d+(?:\.\d+)?)/);
    if (m) return Number(m[1]);
  }
  if (score != null && score >= 16) return 12;
  return 0.01;
}

function titleFromSentence(sentence) {
  if (!sentence) return null;
  const trimmed = sentence.replace(/\.\s*$/, "").slice(0, 48);
  return trimmed || null;
}

/**
 * @param {string} pain
 * @param {string} sentence
 */
export function slugFromPain(pain, sentence) {
  const src = (pain || sentence || "skill").toLowerCase();
  return src
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "skill";
}

/**
 * @param {ReturnType<typeof normalizeJob>} job
 * @returns {{ track: Track, lane_key?: string, lane?: typeof PRESELL_LANES[keyof typeof PRESELL_LANES], note?: string }}
 */
export function classifyTrack(job) {
  if (job.score != null && job.score < 16) {
    return { track: "hold_research", note: "Score under 16 — do not open a presell lane; keep researching cited pains." };
  }

  for (const row of PAIN_LANE) {
    if (row.re.test(job.blob)) {
      const lane = PRESELL_LANES[row.lane];
      if (job.wants_x402 && job.monthly_calls > 0) {
        return { track: "hybrid", lane_key: row.lane, lane, note: row.hint };
      }
      if (!job.wants_x402 || job.sku_count === 1) {
        return { track: "presell_digital", lane_key: row.lane, lane, note: row.hint };
      }
    }
  }

  if (job.wants_presell && !job.wants_x402) {
    return {
      track: "presell_digital",
      lane_key: "ten_send",
      lane: PRESELL_LANES.ten_send,
      note: "Digital $9–$29 pain without x402 signals → compare lanes in Break-Even, default Ten Send framing.",
    };
  }

  if (job.sku_count > 1 || /\bcatalog\b/i.test(job.blob)) {
    return { track: "x402_catalog", note: "Multi-SKU / catalog intent — Price Sheet once, then Catalog Sheet + Docs Kit per row." };
  }

  return { track: "x402_api", note: "Single paid endpoint / agent skill — Price Sheet + Docs Kit (+ Playbook after probe)." };
}

/**
 * @param {ReturnType<typeof normalizeJob>} job
 */
export function catalogIdeas(job) {
  const slug = slugFromPain(job.pain, job.sentence);
  const title = job.api_name || titleFromSentence(job.sentence) || slug.replace(/-/g, " ");
  const usd = job.retail_usd >= 1 ? job.retail_usd : 0.099;
  const rows = [
    {
      slug,
      title,
      usd,
      network: "eip155:8453",
      payTo: "0x…",
      note: "Primary row derived from research sentence — replace payTo before any live URL.",
    },
  ];
  if (job.sku_count > 1) {
    rows.push({
      slug: `${slug}-probe`,
      title: `${title} (probe fixture)`,
      usd: 0.005,
      network: "eip155:8453",
      payTo: "0x…",
      note: "Optional low-cost probe skill for agent dry-runs; pair with Agent Playbook.",
    });
  }
  if (job.sku_count > 2) {
    rows.push({
      slug: `${slug}-bundle`,
      title: `${title} bundle`,
      usd: Math.min(0.99, Math.round(usd * 3 * 100) / 100),
      network: "eip155:8453",
      payTo: "0x…",
      note: "Bundle row for Catalog Sheet export only — merchant decides ship order.",
    });
  }
  return rows;
}

/**
 * @param {ReturnType<typeof normalizeJob>} job
 */
export function planPath(job) {
  const classification = classifyTrack(job);
  /** @type {Array<object>} */
  const steps = [];
  /** @type {string[]} */
  const skip = [];
  let cheaperSummary = "Use shipped static tools in repo order ($0 to run locally). No checkout on this planner.";

  const be = breakEven({
    oneTimeUsd: classification.lane?.one_time_usd ?? PRESELL_LANES.ten_send.one_time_usd,
    perCallUsd: job.retail_usd < 1 ? job.retail_usd : 0.01,
    callsPerMonth: job.monthly_calls,
    providerCostPerCall: job.provider_cost_usd,
  });

  if (classification.track === "hold_research") {
    return finalize(job, classification, steps, skip, cheaperSummary, be, null);
  }

  if (classification.track === "presell_digital" || classification.track === "hybrid") {
    cheaperSummary = `Cheaper than bespoke build: existing presell lane (${classification.lane?.label}, $${classification.lane?.one_time_usd} one-time) plus free Break-Even math — skip full x402 assembly until call volume justifies it.`;
    steps.push(stepTool("x402-break-even", 1, {
      prefill: {
        one_time_usd: classification.lane?.one_time_usd ?? 19,
        per_call_usd: job.retail_usd < 1 ? 0.01 : job.retail_usd,
        calls_per_month: job.monthly_calls,
        provider_cost_usd: job.provider_cost_usd,
      },
      note: classification.note ?? be.recommendation,
    }));
    if (classification.track === "hybrid") {
      pushX402Core(steps, job, 2);
    } else {
      skip.push("x402-catalog-sheet", "x402-docs-kit", "x402-agent-playbook", "x402-scout-report");
    }
  } else {
    cheaperSummary =
      "Cheaper than hand-assembling manifests: run Price Sheet → Catalog Sheet (if multi) → Docs Kit with prefilled names; optional Playbook/Scout only after you have real probe JSON.";
    pushX402Core(steps, job, 1);
  }

  return finalize(job, classification, steps, skip, cheaperSummary, be, catalogIdeas(job));
}

/**
 * @param {Array<object>} steps
 * @param {ReturnType<typeof normalizeJob>} job
 * @param {number} startOrder
 */
function pushX402Core(steps, job, startOrder) {
  let order = startOrder;
  steps.push(
    stepTool("x402-price-sheet", order++, {
      prefill: {
        provider_cost_usd: job.provider_cost_usd,
        target_margin: 0.7,
        suggested_retail_usd: job.retail_usd < 1 ? job.retail_usd : 0.01,
      },
      note: "Export pricing JSON before editing accepts[] elsewhere.",
    }),
  );

  if (job.sku_count > 1 || classifyTrack(job).track === "x402_catalog") {
    steps.push(
      stepTool("x402-catalog-sheet", order++, {
        prefill: { rows: catalogIdeas(job) },
        note: "Paste catalog ideas JSON or rebuild rows in the browser.",
      }),
    );
  } else {
    // still mention catalog for registry merge idea without extra step
  }

  steps.push(
    stepTool("x402-docs-kit", order++, {
      prefill: {
        name: job.api_name,
        resource: job.resource_url,
        usd: job.retail_usd < 1 ? job.retail_usd : 0.01,
        network: "base",
        base: "0xYourAddress",
      },
      note: job.sentence ? `Lead sentence for docs: ${job.sentence}` : undefined,
    }),
  );

  steps.push(
    stepTool("x402-agent-playbook", order++, {
      optional: true,
      prefill: { mode: "bundle" },
      note: "Only after a real 402 probe JSON exists — never pays or signs.",
    }),
  );
  steps.push(
    stepTool("x402-scout-report", order++, {
      optional: true,
      note: "Grade probe output before listing; paste JSON in browser or CLI.",
    }),
  );
}

function stepTool(toolId, order, extra) {
  const t = TOOLS[toolId];
  return {
    order,
    ...t,
    ...extra,
  };
}

function finalize(job, classification, steps, skip, cheaperSummary, be, ideas) {
  const path = {
    schema: "x402-daily-desk-v1",
    static_tool_cost_usd: 0,
    job: {
      pain: job.pain,
      sentence: job.sentence,
      score: job.score,
      rail: job.rail || null,
      sku_count: job.sku_count,
      monthly_calls: job.monthly_calls,
    },
    classification: {
      track: classification.track,
      lane_key: classification.lane_key ?? null,
      presell_label: classification.lane?.label ?? null,
      presell_one_time_usd: classification.lane?.one_time_usd ?? null,
      note: classification.note ?? null,
    },
    cheaper_ready_path: cheaperSummary,
    break_even: be,
    catalog_ideas: ideas,
    steps,
    skip_tools: skip.map((id) => TOOLS[id]?.title ?? id),
    assembly_avoided:
      "Without this plan, agents manually discover tool order, re-type USD/network fields in three UIs, and rebuild registry rows from scratch.",
  };
  path.runbook_md = renderRunbook(path);
  return path;
}

/**
 * @param {ReturnType<typeof planPath>} path
 */
export function renderRunbook(path) {
  const lines = [
    "# Daily Desk runbook (generated)",
    "",
    path.cheaper_ready_path,
    "",
    `**Track:** \`${path.classification.track}\`${path.classification.presell_label ? ` · **Presell:** ${path.classification.presell_label} ($${path.classification.presell_one_time_usd})` : ""}`,
    "",
    "## Steps (in order)",
    "",
  ];
  for (const s of path.steps) {
    lines.push(`### ${s.order}. ${s.title}${s.optional ? " (optional)" : ""}`);
    lines.push(s.role);
    if (s.note) lines.push(`> ${s.note}`);
    lines.push(`- Open: \`${s.open}\``);
    if (s.local) lines.push(`- Local: \`${s.local}\``);
    if (s.cli) lines.push(`- CLI: \`${s.cli}\``);
    if (s.exports?.length) lines.push(`- Export: ${s.exports.join(", ")}`);
    lines.push("");
  }
  if (path.catalog_ideas?.length) {
    lines.push("## Catalog ideas (for Catalog Sheet)");
    lines.push("```json");
    lines.push(JSON.stringify(path.catalog_ideas, null, 2));
    lines.push("```");
    lines.push("");
  }
  if (path.skip_tools?.length) {
    lines.push("## Skip for this job");
    lines.push(path.skip_tools.map((t) => `- ${t}`).join("\n"));
    lines.push("");
  }
  lines.push("---");
  lines.push("*Planner only — no checkout, no spend, no wallet.*");
  return lines.join("\n");
}

export { TOOLS };