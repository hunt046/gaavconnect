import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../next.config.mjs";
import { GET } from "../app/ads.txt/route.js";

const GOOGLE_ADSENSE_RECORD = "google.com, pub-7778964423995383, DIRECT, f08c47fec0942fa0";

test("app/ads.txt/route.js returns a 200 OK response with Google AdSense record", async () => {
  const response = await GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), "text/plain; charset=utf-8");
  const body = await response.text();
  assert.ok(body.includes(GOOGLE_ADSENSE_RECORD), "ads.txt must include Google AdSense publisher record");
});

test("public/ads.txt exists and contains Google AdSense publisher record", () => {
  const filePath = path.join(process.cwd(), "public", "ads.txt");
  assert.ok(fs.existsSync(filePath), "public/ads.txt must exist");
  const content = fs.readFileSync(filePath, "utf-8");
  assert.ok(content.includes(GOOGLE_ADSENSE_RECORD), "public/ads.txt must include Google AdSense publisher record");
});

test("next.config.mjs does not redirect /ads.txt to external SSP endpoints", async () => {
  if (typeof nextConfig.redirects === "function") {
    const redirects = await nextConfig.redirects();
    const adsTxtRedirect = redirects.find((r) => r.source === "/ads.txt");
    assert.equal(adsTxtRedirect, undefined, "There must be no external redirect for /ads.txt");
  }
});
