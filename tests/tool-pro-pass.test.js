import test from "node:test";
import assert from "node:assert/strict";
import {
  FREE_DAILY_TOOL_LIMIT,
  TOOL_PRO_PRICE_INR,
  getTodayDateKey,
  hashToolClientIp,
  signToolProToken,
  verifyToolProToken,
} from "../lib/tools/pro-pass.js";

test("Tools Pro Pass constants and date key are valid", () => {
  assert.equal(FREE_DAILY_TOOL_LIMIT, 2);
  assert.equal(TOOL_PRO_PRICE_INR, 49);
  assert.match(getTodayDateKey(new Date("2026-12-14T10:00:00Z")), /^\d{4}-\d{2}-\d{2}$/);
});

test("hashToolClientIp produces deterministic HMAC digests", () => {
  const h1 = hashToolClientIp("103.21.44.5");
  const h2 = hashToolClientIp("103.21.44.5");
  const h3 = hashToolClientIp("103.21.44.6");
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.equal(h1.length, 64);
});

test("signToolProToken and verifyToolProToken validate active tokens and reject expired/tampered ones", () => {
  const future = new Date(Date.now() + 86400_000);
  const token = signToolProToken("pass_123", future);
  const verified = verifyToolProToken(token);
  assert.ok(verified);
  assert.equal(verified.passId, "pass_123");

  const expiredToken = signToolProToken("pass_123", new Date(Date.now() - 1000));
  assert.equal(verifyToolProToken(expiredToken), null);
  assert.equal(verifyToolProToken(`${token}tamper`), null);
});
