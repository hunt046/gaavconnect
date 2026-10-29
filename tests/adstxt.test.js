import test from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config.mjs";
import { GET } from "../app/ads.txt/route.js";

const TARGET_URL =
  "https://adstxt-ssp.pubfuture.com/site/6ae37645be5c0e003f88d352/www.gaavconnect.in/ads.txt";

test("next.config.mjs defines a 301 redirect for /ads.txt to PubFuture dynamic endpoint", async () => {
  assert.equal(typeof nextConfig.redirects, "function");
  const redirects = await nextConfig.redirects();
  const adsTxtRedirect = redirects.find((r) => r.source === "/ads.txt");

  assert.ok(adsTxtRedirect, "Redirect rule for /ads.txt must exist");
  assert.equal(adsTxtRedirect.destination, TARGET_URL);
  assert.equal(adsTxtRedirect.statusCode, 301);
});

test("app/ads.txt/route.js returns a 301 response pointing to the dynamic ads.txt URL", async () => {
  const response = await GET();
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("Location"), TARGET_URL);
});
