import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWhatsAppNumber, getBusinessWhatsAppUrl } from "../lib/business/whatsapp-share.js";

test("WhatsApp normalizer auto-prefixes 10-digit Indian numbers with country code 91", () => {
    assert.equal(normalizeWhatsAppNumber("8432505051"), "918432505051");
    assert.equal(normalizeWhatsAppNumber("9876543210"), "919876543210");
    assert.equal(normalizeWhatsAppNumber("7020000000"), "917020000000");
    assert.equal(normalizeWhatsAppNumber("6200000000"), "916200000000");
});

test("WhatsApp normalizer strips leading zeros from 11-digit numbers and prefixes 91", () => {
    assert.equal(normalizeWhatsAppNumber("08432505051"), "918432505051");
    assert.equal(normalizeWhatsAppNumber("09876543210"), "919876543210");
});

test("WhatsApp normalizer handles formatted strings with spaces, hyphens, and +91", () => {
    assert.equal(normalizeWhatsAppNumber("+91 84325-05051"), "918432505051");
    assert.equal(normalizeWhatsAppNumber("+91 (9876) 543210"), "919876543210");
    assert.equal(normalizeWhatsAppNumber("918432505051"), "918432505051");
});

test("WhatsApp normalizer strips URL prefixes pasted accidentally by users", () => {
    assert.equal(normalizeWhatsAppNumber("https://wa.me/8432505051"), "918432505051");
    assert.equal(normalizeWhatsAppNumber("https://wa.me/918432505051"), "918432505051");
    assert.equal(normalizeWhatsAppNumber("https://api.whatsapp.com/send/?phone=8432505051"), "918432505051");
});

test("WhatsApp normalizer safely returns empty string on null, undefined, or empty input", () => {
    assert.equal(normalizeWhatsAppNumber(""), "");
    assert.equal(normalizeWhatsAppNumber(null), "");
    assert.equal(normalizeWhatsAppNumber(undefined), "");
});

test("getBusinessWhatsAppUrl generates a universal desktop & mobile click-to-chat link with greeting", () => {
    const url = getBusinessWhatsAppUrl("8432505051", "Bhanushali Traders");
    assert.ok(url.startsWith("https://api.whatsapp.com/send/?phone=918432505051&text="));
    assert.ok(url.includes("Bhanushali%20Traders"));
    assert.ok(url.includes("GaavConnect.in"));
});

test("getBusinessWhatsAppUrl supports generating link without greeting text", () => {
    const url = getBusinessWhatsAppUrl("8432505051", "Bhanushali Traders", false);
    assert.equal(url, "https://api.whatsapp.com/send/?phone=918432505051");
});
