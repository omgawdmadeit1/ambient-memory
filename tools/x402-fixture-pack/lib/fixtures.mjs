/**
 * Deterministic HTTP 402 test fixtures for integration / CI (zero deps).
 */

const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const SOL_PAYTO = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const EVM_PAYTO = "0x0000000000000000000000000000000000000001";

export function baseAccept(overrides = {}) {
  return {
    scheme: "exact",
    network: "base",
    maxAmountRequired: "10000",
    resource: "https://api.example.com/v1/run",
    description: "Fixture paid call",
    mimeType: "application/json",
    payTo: EVM_PAYTO,
    asset: BASE_USDC,
    maxTimeoutSeconds: 120,
    ...overrides,
  };
}

/** Named scenarios for client integration tests */
export function buildFixturePack(opts = {}) {
  const resource = opts.resource || "https://api.example.com/v1/run";

  const validSingle = {
    id: "valid_402_base",
    http_status: 402,
    body: { x402Version: 1, accepts: [baseAccept({ resource })] },
  };

  const validDual = {
    id: "valid_402_dual_rail",
    http_status: 402,
    body: {
      x402Version: 1,
      accepts: [
        baseAccept({ resource }),
        {
          scheme: "exact",
          network: "solana-mainnet",
          maxAmountRequired: "10000",
          resource,
          description: "Fixture paid call",
          mimeType: "application/json",
          payTo: SOL_PAYTO,
          maxTimeoutSeconds: 120,
        },
      ],
    },
  };

  const missingPayTo = {
    id: "invalid_missing_payto",
    http_status: 402,
    lint_expect_errors: true,
    body: {
      x402Version: 1,
      accepts: [{ scheme: "exact", network: "base", maxAmountRequired: "10000", resource }],
    },
  };

  const wrongStatus = {
    id: "invalid_status_200",
    http_status: 200,
    lint_expect_errors: true,
    body: { ok: true, message: "should have been 402" },
  };

  const paidSuccess = {
    id: "paid_200_stub",
    http_status: 200,
    note: "Example shape after payment — not a real facilitator response",
    body: { ok: true, result: { text: "fixture success" } },
  };

  const scenarios = [validSingle, validDual, missingPayTo, wrongStatus, paidSuccess];

  const files = {};
  for (const s of scenarios) {
    files[`fixtures/${s.id}.json`] = JSON.stringify(
      { http_status: s.http_status, body: s.body, ...(s.note ? { note: s.note } : {}) },
      null,
      2,
    );
  }

  files["fixtures/README.md"] = [
    "# x402 fixture pack",
    "",
    "Use these JSON files to mock HTTP responses in unit tests (msw, nock, WireMock, etc.).",
    "",
    "| File | Purpose |",
    "|------|---------|",
    "| `valid_402_base.json` | Happy-path 402 with Base USDC accept |",
    "| `valid_402_dual_rail.json` | 402 with Base + Solana accepts |",
    "| `invalid_missing_payto.json` | Negative test — lint should fail |",
    "| `invalid_status_200.json` | Negative — unpaid 200 |",
    "| `paid_200_stub.json` | Post-payment 200 stub |",
    "",
  ].join("\n");

  const postman = {
    info: { name: "x402 fixture routes", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
    item: [
      {
        name: "Expect 402 (fixture)",
        request: { method: "POST", header: [], url: resource, body: { mode: "raw", raw: '{"prompt":"test"}' } },
        response: [
          {
            name: "402 valid base",
            status: "Payment Required",
            code: 402,
            header: [{ key: "Content-Type", value: "application/json" }],
            body: JSON.stringify(validSingle.body),
          },
        ],
      },
    ],
  };
  files["postman/x402-fixtures.postman_collection.json"] = JSON.stringify(postman, null, 2);

  return {
    version: "lvl-x-fixture-pack-1",
    generated_at: new Date().toISOString(),
    resource,
    scenarios: scenarios.map((s) => ({ id: s.id, http_status: s.http_status, lint_expect_errors: !!s.lint_expect_errors })),
    files,
  };
}