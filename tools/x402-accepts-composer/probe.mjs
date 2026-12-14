#!/usr/bin/env node
/**
 * Probe a URL for HTTP 402 + x402 accepts[], lint, and optional manifest diff.
 * No wallet, no spend — read-only scout helper.
 *
 *   node probe.mjs https://api.example.com/v1/run
 *   node probe.mjs --method POST --body '{}' https://...
 */
import { lintAccepts, decodePaymentRequiredHeader } from "./lib/composer.mjs";

async function read402Body(res) {
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  const paymentHdr =
    res.headers.get("payment-required") ||
    res.headers.get("PAYMENT-REQUIRED") ||
    res.headers.get("x-payment-required");

  if (paymentHdr) {
    try {
      const parsed = decodePaymentRequiredHeader(paymentHdr);
      return { source: "payment-required-header", body: parsed };
    } catch (e) {
      return { source: "payment-required-header", error: e.message };
    }
  }

  if (ct.includes("application/json")) {
    const body = await res.json();
    return { source: "json-body", body };
  }

  const text = await res.text();
  try {
    return { source: "text-body", body: JSON.parse(text) };
  } catch {
    return { source: "text-body", raw: text.slice(0, 2000) };
  }
}

function extractAccepts(body) {
  if (!body || typeof body !== "object") return null;
  if (Array.isArray(body.accepts)) return body.accepts;
  if (body.x402 && Array.isArray(body.x402.accepts)) return body.x402.accepts;
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  let method = "GET";
  let body;
  const urls = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--method" && args[i + 1]) {
      method = args[++i].toUpperCase();
    } else if (a === "--body" && args[i + 1]) {
      body = args[++i];
    } else if (a.startsWith("http")) {
      urls.push(a);
    }
  }

  if (urls.length === 0) {
    console.error("Usage: node probe.mjs [--method GET|POST] [--body '{}'] <url>");
    process.exit(1);
  }

  const url = urls[0];
  const init = {
    method,
    headers: {
      Accept: "application/json",
      "User-Agent": "lvl-x-accepts-probe/1.0 (+https://github.com/omgawdmadeit1/sku-race)",
    },
    redirect: "manual",
  };
  if (body && method !== "GET") {
    init.headers["Content-Type"] = "application/json";
    init.body = body;
  }

  const res = await fetch(url, init);
  const report = {
    url,
    method,
    status: res.status,
    ok: res.ok,
    is_402: res.status === 402,
    headers: {
      "payment-required": res.headers.has("payment-required"),
      "content-type": res.headers.get("content-type"),
    },
  };

  const parsed = await read402Body(res);
  report.payload_source = parsed.source;
  if (parsed.error) report.parse_error = parsed.error;
  if (parsed.raw) report.raw_preview = parsed.raw;

  const accepts = parsed.body ? extractAccepts(parsed.body) : null;
  if (accepts) {
    report.accepts_count = accepts.length;
    report.lint = lintAccepts(accepts);
    report.accepts = accepts;
  } else if (parsed.body) {
    report.body_keys = Object.keys(parsed.body);
  }

  console.log(JSON.stringify(report, null, 2));

  const errors = (report.lint || []).filter((x) => x.level === "error");
  if (report.is_402 && errors.length === 0 && accepts?.length) {
    process.exit(0);
  }
  if (!report.is_402) {
    process.exit(2);
  }
  process.exit(errors.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});