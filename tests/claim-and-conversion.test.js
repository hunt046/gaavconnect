import test from "node:test";
import assert from "node:assert/strict";

import { BUSINESS_PLANS } from "../lib/payments/plans.js";
import { resolveAuthorizedPlan } from "../lib/payments/membership.js";
import { buildUnpaidLeadWhatsAppUrl } from "../lib/payments/whatsapp-reminder.js";
import { wrapCanvasLines } from "../lib/business/qr-standee-poster.js";

test("resolveAuthorizedPlan enforces authoritative paid amount over tampered planCode", () => {
  assert.equal(
    resolveAuthorizedPlan({ planCode: "featured_annual", amountPaise: 69900 }).code,
    "verified_annual"
  );
  assert.equal(
    resolveAuthorizedPlan({ planCode: "verified_annual", amountPaise: 149900 }).code,
    "featured_annual"
  );
  assert.equal(
    resolveAuthorizedPlan({ planCode: "featured_annual", amountPaise: 149900 }).priceInr,
    BUSINESS_PLANS.featured_annual.priceInr
  );
  assert.equal(
    resolveAuthorizedPlan({ planCode: "unknown", amountPaise: 0 }).code,
    "verified_annual"
  );
});

test("buildUnpaidLeadWhatsAppUrl includes 1-click resume payment link and normalizes Indian phone numbers", () => {
  const url = buildUnpaidLeadWhatsAppUrl({
    _id: "6b1aea0ee0b51f4fd52c9a15",
    businessName: "Sai Dhaba",
    contactName: "Ramesh",
    phone: "09876543210",
    amountPaise: 69900,
    planLabel: "Verified Annual Listing",
  });

  assert.ok(url.startsWith("https://wa.me/919876543210?text="));
  const decoded = decodeURIComponent(url.split("text=")[1]);
  assert.ok(decoded.includes("https://www.gaavconnect.in/add-business?pay=6b1aea0ee0b51f4fd52c9a15"));
  assert.ok(decoded.includes("Sai Dhaba"));
  assert.ok(decoded.includes("₹699/वर्ष"));
});

test("wrapCanvasLines splits long business names cleanly within maxWidth and maxLines", () => {
  const mockCtx = { measureText: (s) => ({ width: s.length * 10 }) };
  const lines = wrapCanvasLines(mockCtx, "Shree Swami Samartha Tours & Travels Pvt Ltd", 200, 2);
  assert.equal(lines.length, 2);
  assert.ok(lines[0].length <= 20);
  assert.ok(lines[1].endsWith("…"));
});
