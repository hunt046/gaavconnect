import test from "node:test";
import assert from "node:assert/strict";
import {
  computeLeadScore,
  escapeCsvCell,
  extractDomain,
  isSafeHttpUrl,
  normalizeEmail,
  normalizePhone,
} from "../lib/leads/intelligence.js";

test("Lead Intelligence normalizers and SSRF URL guard work accurately", () => {
  assert.equal(normalizePhone("+91 93735-45169"), "9373545169");
  assert.equal(normalizeEmail("  Test@Example.COM "), "test@example.com");
  assert.equal(extractDomain("https://www.gaavconnect.in/deals"), "gaavconnect.in");

  assert.equal(isSafeHttpUrl("https://example.com/post"), true);
  assert.equal(isSafeHttpUrl("http://127.0.0.1:3000/admin"), false);
  assert.equal(isSafeHttpUrl("http://169.254.169.254/latest"), false);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
});

test("computeLeadScore distinguishes Active Buyer (Hot) from Potential Prospect (Cold/Warm)", () => {
  const hot = computeLeadScore({
    buyingIntentEvidence: "Looking for a website developer in Nashik urgently",
    requiredService: "Website Development",
    city: "Nashik",
    phone: "9373545169",
    sourceUrl: "https://example.com/req/1",
    sourcePublishedAt: new Date().toISOString(),
  });
  assert.equal(hot.leadQuality, "Hot");
  assert.equal(hot.intentType, "Active Buyer");
  assert.ok(hot.leadScore >= 75);
  assert.ok(hot.scoringReasons.length >= 4);

  const prospect = computeLeadScore({
    requirementDescription: "Local shop",
    city: "Pune",
  });
  assert.equal(prospect.intentType, "Potential Prospect");
  assert.ok(prospect.leadScore < 75);
});

test("escapeCsvCell escapes commas and quotes safely", () => {
  assert.equal(escapeCsvCell('Nashik, "MH"'), '"Nashik, ""MH"""');
  assert.equal(escapeCsvCell("Simple"), "Simple");
});
