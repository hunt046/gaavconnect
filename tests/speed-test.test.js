import { test } from "node:test";
import assert from "node:assert/strict";
import { GET, POST } from "../app/api/tools/speed-test/route.js";
import {
  SPEED_TEST_KEYWORDS,
  SPEED_TEST_SPECS,
  SPEED_TEST_FAQS,
  SPEED_TEST_HOWTO,
} from "../lib/seo/keywords.js";
import { ONLINE_TOOLS } from "../lib/tools-data.js";

test("Speed Test API: GET ping returns instant JSON status", async () => {
  const req = new Request("http://localhost:3000/api/tools/speed-test?type=ping");
  const res = await GET(req);

  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Cache-Control").includes("no-store"), true);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.ok(typeof data.timestamp === "number");
});

test("Speed Test API: GET download returns byte buffer with specified size", async () => {
  const targetBytes = 10000; // 10 KB
  const req = new Request(`http://localhost:3000/api/tools/speed-test?type=download&bytes=${targetBytes}`);
  const res = await GET(req);

  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Content-Type"), "application/octet-stream");
  const buffer = await res.arrayBuffer();
  assert.equal(buffer.byteLength, targetBytes);
});

test("Speed Test API: POST upload accurately receives payload and measures time", async () => {
  const testPayload = new Uint8Array(50000); // 50 KB
  const req = new Request("http://localhost:3000/api/tools/speed-test", {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream" },
    body: testPayload,
  });

  const res = await POST(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.receivedBytes, 50000);
  assert.ok(data.durationMs >= 0);
});

test("Speed Test Registry & SEO verification", () => {
  const speedTool = ONLINE_TOOLS.find((t) => t.id === "speed-test");
  assert.ok(speedTool, "Speed Test must be registered in ONLINE_TOOLS");
  assert.equal(speedTool.href, "/tools/speed-test");
  assert.equal(speedTool.categorySlug, "utilities");

  assert.ok(SPEED_TEST_KEYWORDS.length >= 20, "Keywords must be 20+");
  assert.ok(SPEED_TEST_SPECS.length >= 4, "Specs must be 4+");
  assert.ok(SPEED_TEST_FAQS.length >= 4, "FAQs must be 4+");
  assert.equal(SPEED_TEST_HOWTO.length, 3, "HowTo must have 3 steps");
});
