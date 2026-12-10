import crypto from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";

import { BUSINESS_PLANS, getBusinessPlan } from "../lib/payments/plans.js";
import {
  generateRazorpaySignature,
  getRazorpayCredentials,
  validateRazorpayOrderAmount,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from "../lib/payments/razorpay.js";

test("BUSINESS_PLANS exposes exact INR pricing for verified and featured listings", () => {
  assert.equal(BUSINESS_PLANS.verified_annual.priceInr, 699);
  assert.equal(BUSINESS_PLANS.verified_annual.amountPaise, 69900);
  assert.equal(BUSINESS_PLANS.featured_annual.priceInr, 1499);
  assert.equal(BUSINESS_PLANS.featured_annual.amountPaise, 149900);
  assert.equal(getBusinessPlan("featured_annual").code, "featured_annual");
  assert.equal(getBusinessPlan("unknown_code").code, "verified_annual");
});

test("validateRazorpayOrderAmount requires integers >= 100 paise", () => {
  assert.equal(validateRazorpayOrderAmount(100), true);
  assert.equal(validateRazorpayOrderAmount(69900), true);
  assert.equal(validateRazorpayOrderAmount(149900), true);

  assert.equal(validateRazorpayOrderAmount(99), false);
  assert.equal(validateRazorpayOrderAmount(0), false);
  assert.equal(validateRazorpayOrderAmount(-500), false);
  assert.equal(validateRazorpayOrderAmount(699.5), false);
  assert.equal(validateRazorpayOrderAmount("invalid"), false);
});

test("verifyRazorpaySignature validates HMAC-SHA256 strictly", () => {
  const secret = "test_secret_123456";
  const orderId = "order_Test12345";
  const paymentId = "pay_Test98765";
  const validSig = generateRazorpaySignature({ orderId, paymentId, secret });

  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: validSig, secret }),
    true
  );
  assert.equal(
    verifyRazorpaySignature({
      orderId,
      paymentId: "pay_tampered",
      signature: validSig,
      secret,
    }),
    false
  );
  assert.equal(
    verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: validSig,
      secret: "wrong_secret",
    }),
    false
  );
  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: "", secret }),
    false
  );
});

test("getRazorpayCredentials enforces presence of keyId and keySecret with 401", () => {
  const prevId = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  try {
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    assert.throws(
      () => getRazorpayCredentials(),
      (err) => err && err.statusCode === 401
    );

    process.env.RAZORPAY_KEY_ID = "rzp_test_demo";
    process.env.RAZORPAY_KEY_SECRET = "secret_demo";
    const creds = getRazorpayCredentials();
    assert.equal(creds.keyId, "rzp_test_demo");
    assert.equal(creds.keySecret, "secret_demo");
  } finally {
    if (prevId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = prevId;
    if (prevSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test("verifyRazorpayWebhookSignature validates raw body HMAC-SHA256 strictly", () => {
  const secret = "webhook_secret_demo";
  const rawBody = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_123" } } } });
  const validSig = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  assert.equal(verifyRazorpayWebhookSignature({ rawBody, signature: validSig, secret }), true);
  assert.equal(
    verifyRazorpayWebhookSignature({ rawBody: rawBody + " ", signature: validSig, secret }),
    false
  );
  assert.equal(verifyRazorpayWebhookSignature({ rawBody, signature: validSig, secret: "wrong" }), false);
  assert.equal(verifyRazorpayWebhookSignature({ rawBody, signature: "", secret }), false);
});
