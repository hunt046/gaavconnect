import test from "node:test";
import assert from "node:assert/strict";
import { toDomainImageUrl } from "../lib/cloudinary/url.js";

test("toDomainImageUrl converts Cloudinary URL to relative /media/ path when siteUrl is omitted", () => {
  const cloudinaryUrl = "https://res.cloudinary.com/dxqpqgu8s/image/upload/v1793188536/seo-product/businesses/covers/5cfdc65a.jpg";
  const result = toDomainImageUrl(cloudinaryUrl);
  assert.equal(result, "/media/v1793188536/seo-product/businesses/covers/5cfdc65a.jpg");
});

test("toDomainImageUrl preserves isomorphic parity between SSR and client without window branch", () => {
  const cloudinaryUrl = "https://res.cloudinary.com/dxqpqgu8s/image/upload/v1793188536/demo.jpg";
  const resultWithoutSiteUrl = toDomainImageUrl(cloudinaryUrl);
  assert.equal(resultWithoutSiteUrl.startsWith("/media/"), true);
  assert.equal(resultWithoutSiteUrl.includes("http"), false);
});

test("toDomainImageUrl prepends siteUrl when explicitly provided for sitemaps or SEO schemas", () => {
  const cloudinaryUrl = "https://res.cloudinary.com/dxqpqgu8s/image/upload/v1793188536/seo-product/businesses/covers/5cfdc65a.jpg";
  const siteUrl = "https://www.gaavconnect.in";
  const result = toDomainImageUrl(cloudinaryUrl, siteUrl);
  assert.equal(result, "https://www.gaavconnect.in/media/v1793188536/seo-product/businesses/covers/5cfdc65a.jpg");
});

test("toDomainImageUrl handles trailing slashes in siteUrl cleanly", () => {
  const cloudinaryUrl = "https://res.cloudinary.com/dxqpqgu8s/image/upload/v1793188536/seo-product/businesses/covers/5cfdc65a.jpg";
  const siteUrl = "https://www.gaavconnect.in/";
  const result = toDomainImageUrl(cloudinaryUrl, siteUrl);
  assert.equal(result, "https://www.gaavconnect.in/media/v1793188536/seo-product/businesses/covers/5cfdc65a.jpg");
});

test("toDomainImageUrl returns non-Cloudinary URLs untouched", () => {
  assert.equal(toDomainImageUrl("https://example.com/photo.jpg"), "https://example.com/photo.jpg");
  assert.equal(toDomainImageUrl("/local-image.png"), "/local-image.png");
});

test("toDomainImageUrl returns empty string for falsy or invalid input", () => {
  assert.equal(toDomainImageUrl(""), "");
  assert.equal(toDomainImageUrl(null), "");
  assert.equal(toDomainImageUrl(undefined), "");
});
