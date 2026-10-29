import test from "node:test";
import assert from "node:assert/strict";
import {
  isIOSDevice,
  isMobileDevice,
  downloadFileOnAnyDevice,
  downloadMultipleFiles,
} from "../lib/device-download.js";

test("device-download helper functions are defined and return booleans", () => {
  assert.strictEqual(typeof isIOSDevice, "function");
  assert.strictEqual(typeof isMobileDevice, "function");
  assert.strictEqual(typeof downloadFileOnAnyDevice, "function");
  assert.strictEqual(typeof downloadMultipleFiles, "function");

  // In Node environment (no window), returns false safely
  assert.strictEqual(isIOSDevice(), false);
  assert.strictEqual(isMobileDevice(), false);
});

test("downloadFileOnAnyDevice handles null or missing blob gracefully", async () => {
  const result = await downloadFileOnAnyDevice(null, "photo.jpg");
  assert.strictEqual(result, false);
});

test("downloadMultipleFiles handles empty array without throwing", async () => {
  await downloadMultipleFiles([]);
  await downloadMultipleFiles(null);
  assert.ok(true);
});
