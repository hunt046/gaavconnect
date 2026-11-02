import test from "node:test";
import assert from "node:assert/strict";
import { affiliateProductSchema, affiliateProductUpdateSchema } from "../lib/products/validation.js";
import { UPLOAD_PURPOSES } from "../lib/cloudinary/upload-signature.js";

test("Affiliate product validation accepts valid product payload", () => {
    const valid = {
        title: "PD 20W Fast Car Charger",
        tagline: "Dual Port Fast Charging for Highway Travel",
        description: "Essential road-trip car charger for Maharashtra expressways.",
        price: 569,
        originalPrice: 1499,
        badge: "Amazon's Choice",
        affiliateUrl: "https://www.amazon.in/dp/B0GTVRDSHT?tag=gaavconnect-21",
        image: {
            url: "https://m.media-amazon.com/images/I/61Nl5mK86gL._SX679_.jpg",
            publicId: "",
            alt: "Wozoyo Car Charger",
        },
        placement: "travel",
        category: "Travel & Automotive",
        status: "active",
        priority: 10,
    };

    const parsed = affiliateProductSchema.safeParse(valid);
    assert.equal(parsed.success, true);
    assert.equal(parsed.data.title, valid.title);
    assert.equal(parsed.data.placement, "travel");
});

test("Affiliate product validation rejects invalid or malicious URLs", () => {
    const invalidUrl = {
        title: "Test Product",
        price: 199,
        affiliateUrl: "javascript:alert(1)",
    };

    const parsed = affiliateProductSchema.safeParse(invalidUrl);
    assert.equal(parsed.success, false);
});

test("Affiliate product validation rejects negative prices", () => {
    const invalidPrice = {
        title: "Test Product",
        price: -50,
        affiliateUrl: "https://www.amazon.in/dp/B07YDJFHR8?tag=gaavconnect-21",
    };

    const parsed = affiliateProductSchema.safeParse(invalidPrice);
    assert.equal(parsed.success, false);
});

test("Affiliate product validation enforces allowed placement categories", () => {
    const invalidPlacement = {
        title: "Test Product",
        price: 100,
        affiliateUrl: "https://www.amazon.in/dp/B07YDJFHR8?tag=gaavconnect-21",
        placement: "unsupported-placement",
    };

    const parsed = affiliateProductSchema.safeParse(invalidPlacement);
    assert.equal(parsed.success, false);

    const validPlacement = {
        title: "Test Product",
        price: 100,
        affiliateUrl: "https://www.amazon.in/dp/B07YDJFHR8?tag=gaavconnect-21",
        placement: "tools",
    };

    const parsedValid = affiliateProductSchema.safeParse(validPlacement);
    assert.equal(parsedValid.success, true);
});

test("Affiliate product update schema allows partial fields", () => {
    const partialUpdate = {
        price: 499,
        status: "paused",
    };

    const parsed = affiliateProductUpdateSchema.safeParse(partialUpdate);
    assert.equal(parsed.success, true);
    assert.equal(parsed.data.price, 499);
    assert.equal(parsed.data.status, "paused");
});

test("Cloudinary upload purposes includes affiliate-product with correct folder", () => {
    assert.equal(UPLOAD_PURPOSES["affiliate-product"], "seo-product/products");
});

