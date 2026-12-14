/**
 * Copy-paste retry recipes (curl, fetch, Python) for x402 buyer agents.
 * Emits placeholders — never real payment proofs. Zero dependencies.
 */

export function extractAccepts(payload) {
  if (!payload || typeof payload !== "object") return [];
  if (Array.isArray(payload.accepts)) return payload.accepts;
  if (payload.body?.accepts) return payload.body.accepts;
  return [];
}

export function normalizeProbe(payload, opts = {}) {
  const resource = (opts.resource || payload.resource || payload.url || "").trim();
  const method = (opts.method || payload.method || "GET").toUpperCase();
  const accepts = extractAccepts(payload);
  const res = resource || accepts[0]?.resource || "";
  if (!res) throw new Error("resource URL required");
  return { resource: res, method, accepts };
}

function shellEscape(s) {
  return `'${String(s).replace(/'/g, `'\\''`)}'`;
}

/**
 * @param {{ resource: string, method: string, accepts: object[] }} ctx
 */
export function renderCurl(ctx) {
  const lines = [
    "#!/bin/sh",
    "# x402 buyer retry — fill PAYMENT_PROOF before step 2. No spend in this generator.",
    "set -eu",
    "",
    `# Step 1: unpaid ${ctx.method} (expect HTTP 402)`,
    `curl -sS -D /tmp/x402.headers -o /tmp/x402.body -X ${ctx.method} ${shellEscape(ctx.resource)}`,
    'grep -q " 402 " /tmp/x402.headers || { echo "expected 402"; cat /tmp/x402.headers; exit 1; }',
    'cat /tmp/x402.body | head -c 2000',
    "",
    "# Step 2: set proof from your facilitator (CDP x402, Paybox, etc.)",
    'PAYMENT_PROOF="${PAYMENT_PROOF:-REPLACE_WITH_SETTLED_PAYMENT_HEADER_VALUE}"',
    `# Retry with payment header (rename header to match your stack)`,
    `curl -sS -X ${ctx.method} ${shellEscape(ctx.resource)} \\`,
    '  -H "PAYMENT-SIGNATURE: $PAYMENT_PROOF" \\',
    '  -H "Accept: application/json"',
    "",
  ];
  if (ctx.accepts[0]) {
    lines.push("# Default accept rail from probe:", "#", JSON.stringify(ctx.accepts[0], null, 2));
  }
  return lines.join("\n");
}

export function renderFetch(ctx) {
  return `// x402 buyer retry (Node 18+ / browser with fetch)
// Set process.env.PAYMENT_PROOF only after user-approved settle — never auto-pay.

const resource = ${JSON.stringify(ctx.resource)};
const method = ${JSON.stringify(ctx.method)};

async function unpaid() {
  const res = await fetch(resource, { method, headers: { Accept: "application/json" } });
  const text = await res.text();
  if (res.status !== 402) throw new Error(\`Expected 402, got \${res.status}: \${text.slice(0, 500)}\`);
  return JSON.parse(text);
}

async function paid(proof) {
  const res = await fetch(resource, {
    method,
    headers: {
      Accept: "application/json",
      "PAYMENT-SIGNATURE": proof,
    },
  });
  if (!res.ok) throw new Error(\`Paid call failed \${res.status}: \${await res.text()}\`);
  return res.json();
}

export async function run() {
  const challenge = await unpaid();
  console.log("accepts", challenge.accepts?.length ?? 0);
  const proof = process.env.PAYMENT_PROOF;
  if (!proof) {
    console.error("Set PAYMENT_PROOF after settle; stopping (no-capital kit).");
    return { challenge };
  }
  const data = await paid(proof);
  return { data };
}
`;
}

export function renderPython(ctx) {
  return `"""x402 buyer retry recipe — stdlib only. No auto-pay."""

from __future__ import annotations

import json
import os
import urllib.request

RESOURCE = ${JSON.stringify(ctx.resource)}
METHOD = ${JSON.stringify(ctx.method)}


def unpaid() -> dict:
    req = urllib.request.Request(RESOURCE, method=METHOD, headers={"Accept": "application/json"})
    try:
        with urllib.request.urlopen(req) as resp:
            raise RuntimeError(f"expected 402, got {resp.status}")
    except urllib.error.HTTPError as e:
        if e.code != 402:
            raise
        body = e.read().decode()
        return json.loads(body)


def paid(proof: str) -> dict:
    req = urllib.request.Request(
        RESOURCE,
        method=METHOD,
        headers={
            "Accept": "application/json",
            "PAYMENT-SIGNATURE": proof,
        },
    )
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())


if __name__ == "__main__":
    challenge = unpaid()
    print("accepts:", len(challenge.get("accepts") or []))
    proof = os.environ.get("PAYMENT_PROOF")
    if not proof:
        raise SystemExit("Set PAYMENT_PROOF after user-approved settle")
    print(paid(proof))
`;
}

export function renderBundle(ctx) {
  return {
    curl: renderCurl(ctx),
    fetch: renderFetch(ctx),
    python: renderPython(ctx),
    meta: { resource: ctx.resource, method: ctx.method, acceptCount: ctx.accepts.length },
  };
}