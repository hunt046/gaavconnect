import crypto from "crypto";
import Razorpay from "razorpay";
import { BUSINESS_PLANS, getBusinessPlan } from "./plans.js";

export { BUSINESS_PLANS, getBusinessPlan };

export function validateRazorpayOrderAmount(amount) {
  const num = Number(amount);
  return Number.isInteger(num) && num >= 100;
}

export function getRazorpayCredentials() {
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();
  const publicKeyId = String(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId).trim();

  if (!keyId || !keySecret) {
    const err = new Error("Razorpay credentials are not configured.");
    err.statusCode = 401;
    throw err;
  }

  return { keyId, keySecret, publicKeyId };
}

export function createRazorpayClient() {
  const { keyId, keySecret, publicKeyId } = getRazorpayCredentials();
  const client = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
  return { client, keyId, publicKeyId, keySecret };
}

export function generateRazorpaySignature({ orderId, paymentId, secret }) {
  return crypto
    .createHmac("sha256", String(secret || ""))
    .update(`${String(orderId || "")}|${String(paymentId || "")}`)
    .digest("hex");
}

export function verifyRazorpaySignature({ orderId, paymentId, signature, secret }) {
  if (!orderId || !paymentId || !signature || !secret) {
    return false;
  }

  const expected = generateRazorpaySignature({ orderId, paymentId, secret });
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(String(signature).trim(), "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
