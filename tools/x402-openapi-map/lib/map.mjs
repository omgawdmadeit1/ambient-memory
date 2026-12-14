/**
 * Map OpenAPI 3 paths to x402 monetization candidates (zero dependencies).
 */

const GATE_METHODS = new Set(["post", "put", "patch"]);
const READ_METHODS = new Set(["get", "head"]);

export function parseOpenApi(raw) {
  const spec = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!spec || typeof spec !== "object") throw new Error("invalid OpenAPI document");
  if (spec.openapi && !String(spec.openapi).startsWith("3.")) {
    throw new Error("only OpenAPI 3.x supported in v1");
  }
  if (!spec.paths || typeof spec.paths !== "object") throw new Error("missing paths");
  return spec;
}

export function serverBase(spec) {
  const servers = spec.servers;
  if (!Array.isArray(servers) || !servers.length) return "https://api.example.com";
  const url = servers[0].url || "";
  if (url.startsWith("/")) return `https://api.example.com${url.replace(/\/$/, "")}`;
  return url.replace(/\/$/, "");
}

function operationId(path, method, op) {
  if (op?.operationId) return op.operationId;
  return `${method.toUpperCase()} ${path}`;
}

/**
 * @param {object} spec - parsed OpenAPI
 * @param {{ usdPerCall?: number, payToSolana?: string, payToBase?: string }} opts
 */
export function buildRouteMap(spec, opts = {}) {
  const base = serverBase(spec);
  const usd = opts.usdPerCall ?? 0.01;
  const atomic = String(Math.round(usd * 1_000_000));
  const routes = [];

  for (const [path, item] of Object.entries(spec.paths)) {
    if (!item || typeof item !== "object") continue;
    for (const method of Object.keys(item)) {
      const m = method.toLowerCase();
      if (!GATE_METHODS.has(m) && !READ_METHODS.has(m)) continue;
      const op = item[method];
      const resource = `${base}${path.startsWith("/") ? path : `/${path}`}`;
      const priority = GATE_METHODS.has(m) ? "gate" : "optional";
      const accepts = [];

      if (opts.payToBase) {
        accepts.push({
          scheme: "exact",
          network: "base",
          maxAmountRequired: atomic,
          resource,
          description: operationId(path, m, op),
          mimeType: "application/json",
          payTo: opts.payToBase,
          asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
          maxTimeoutSeconds: 120,
        });
      }
      if (opts.payToSolana) {
        accepts.push({
          scheme: "exact",
          network: "solana-mainnet",
          maxAmountRequired: atomic,
          resource,
          description: operationId(path, m, op),
          mimeType: "application/json",
          payTo: opts.payToSolana,
          maxTimeoutSeconds: 120,
        });
      }

      routes.push({
        path,
        method: m.toUpperCase(),
        operation_id: operationId(path, m, op),
        summary: op?.summary || null,
        priority,
        resource,
        suggested_retail_usd: usd,
        suggested_atomic: atomic,
        accepts_template: accepts.length ? accepts : null,
      });
    }
  }

  routes.sort((a, b) => {
    const rank = (p) => (p === "gate" ? 0 : 1);
    return rank(a.priority) - rank(b.priority) || a.path.localeCompare(b.path);
  });

  const gateCount = routes.filter((r) => r.priority === "gate").length;

  return {
    version: "lvl-x-openapi-x402-map-1",
    generated_at: new Date().toISOString(),
    openapi_title: spec.info?.title || "API",
    server_base: base,
    economics: { usd_per_call: usd, usdc_atomic: atomic },
    summary: {
      total_operations: routes.length,
      gate_candidates: gateCount,
      optional_reads: routes.length - gateCount,
    },
    routes,
    notes: [
      "Gate candidates are mutating methods (POST/PUT/PATCH); GET/HEAD marked optional.",
      "Fill payTo in UI/CLI to emit full accepts[] templates per route.",
      "Import gate routes into Accepts Composer or Gate Worker X402_ACCEPTS.",
    ],
  };
}