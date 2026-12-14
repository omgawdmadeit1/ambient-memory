/**
 * Research desk: map a pasted job to one cited cheaper catalog row per core slot.
 * No usage stats, no checkout — selection is keyword match + catalog prices only.
 */

export const DESK_SLOTS = [
  { key: "model", category: "models", label: "Model" },
  { key: "data", category: "data", label: "Data" },
  { key: "tool", category: "tools", label: "Tool" },
  { key: "payment", category: "payments", label: "Payment" },
];

/** Extra match terms per catalog row id (does not change prices). */
export const DESK_KEYWORDS = {
  "model-claude-sonnet-input": ["claude", "anthropic", "sonnet", "reasoning", "write", "draft"],
  "model-claude-sonnet-output": ["claude", "anthropic", "sonnet", "completion"],
  "model-gpt4o-input": ["openai", "gpt", "chatgpt", "azure"],
  "model-grok47-input": ["grok", "xai", "code", "coding", "repository", "repo", "mcp", "build"],
  "model-grok47-output": ["grok", "xai", "code"],
  "model-cursor-ultra": ["cursor", "ide", "developer", "human"],
  "tool-tavily-search": ["search", "research", "web", "browse", "osint", "news"],
  "tool-mcp-bridge": ["mcp", "tool", "api", "gateway", "server", "http"],
  "tool-browser-automation": ["browser", "playwright", "scrape", "qa", "screenshot"],
  "tool-composer-agent": ["ship", "implement", "coding agent", "cloud agent", "pr"],
  "data-brave-search-api": ["search", "index", "web", "news", "brave"],
  "data-neon-launch-compute": ["postgres", "sql", "database", "db", "neon", "state", "rows"],
  "data-huggingface-inference": ["embedding", "vector", "rag", "huggingface", "tei"],
  "pay-stripe-card": ["stripe", "card", "human", "customer", "checkout", "fiat"],
  "pay-whop-platform": ["whop", "marketplace", "creator", "membership"],
  "pay-x402-skill-pack": ["x402", "usdc", "agent", "micropay", "machine", "crypto", "skill"],
  "payments-paypal-micropay": ["paypal", "micropay"],
};

const DEFAULT_ITEM_ID = {
  models: "model-grok47-input",
  data: "data-neon-launch-compute",
  tools: "tool-mcp-bridge",
  payments: "pay-x402-skill-pack",
};

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s/_-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

/**
 * @param {string} jobText
 * @param {{ id: string, title: string, description: string, category: string, cheaper_note?: string }} item
 */
export function scoreItem(jobText, item) {
  const tokens = new Set(tokenize(jobText));
  if (tokens.size === 0) return 0;
  const extra = DESK_KEYWORDS[item.id] || [];
  const hay = tokenize(
    [item.id, item.title, item.description, item.cheaper_note || "", ...extra].join(" "),
  );
  let score = 0;
  for (const word of hay) {
    if (tokens.has(word)) score += 1;
    for (const t of tokens) {
      if (t.length >= 4 && word.includes(t)) score += 0.5;
    }
  }
  return score;
}

/**
 * @param {Array<{ id: string, category: string, cheaper?: { amount?: number } }>} items
 * @param {string} category
 * @param {string} jobText
 */
export function pickForCategory(items, category, jobText) {
  const pool = items.filter((i) => i.category === category);
  if (pool.length === 0) return null;

  const scored = pool.map((item) => ({ item, score: scoreItem(jobText, item) }));
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const ca = typeof a.item.cheaper?.amount === "number" ? a.item.cheaper.amount : Infinity;
    const cb = typeof b.item.cheaper?.amount === "number" ? b.item.cheaper.amount : Infinity;
    return ca - cb;
  });

  const best = scored[0];
  if (best.score > 0) {
    return {
      item: best.item,
      match: "keyword",
      score: best.score,
    };
  }

  const fallbackId = DEFAULT_ITEM_ID[category];
  const fallback = pool.find((i) => i.id === fallbackId) || pool[0];
  return {
    item: fallback,
    match: "default",
    score: 0,
  };
}

/**
 * @param {{ items: Array<Record<string, unknown>> }} catalog
 * @param {string} jobText
 */
export function planCheapestPath(catalog, jobText) {
  const job = String(jobText || "").trim();
  const slots = DESK_SLOTS.map(({ key, category, label }) => {
    const picked = pickForCategory(catalog.items, category, job);
    return {
      key,
      label,
      category,
      item: picked.item,
      match: picked.match,
      score: picked.score,
    };
  });

  return {
    job,
    slots,
    generated_at: new Date().toISOString(),
    note: "Rows are catalog list prices only. Match is keyword overlap, not a usage or savings forecast.",
  };
}