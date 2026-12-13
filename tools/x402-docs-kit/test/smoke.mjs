#!/usr/bin/env node
import assert from "node:assert/strict";
import { buildReadmeSection } from "../lib/docs.mjs";

const pack = buildReadmeSection({
  apiName: "Demo Agent",
  resourceUrl: "https://api.demo.com/v1/chat",
  usdPerCall: 0.05,
  network: "dual",
  payToBase: "0x0000000000000000000000000000000000000001",
  payToSolana: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
});

assert.match(pack.readme_markdown, /mermaid/);
assert.match(pack.readme_markdown, /402/);
assert.equal(pack.accepts.length, 2);
assert.ok(pack.files["402-response.example.json"]);

console.log("smoke ok: docs kit", pack.accepts.length, "rails");