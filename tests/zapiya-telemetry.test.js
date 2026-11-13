import test, { after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { OPTIONS, GET, POST } from "../app/api/external-metrics/zapiya/route.js";

after(async () => {
    if (mongoose.connection?.readyState !== 0) {
        await mongoose.disconnect();
    }
});

test("Zapiya Telemetry API: OPTIONS returns 204 with permissive CORS headers", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/zapiya", {
        method: "OPTIONS",
        headers: {
            origin: "https://www.zapiya.com",
        },
    });

    const response = await OPTIONS(request);
    assert.equal(response.status, 204);
    assert.equal(
        response.headers.get("access-control-allow-origin"),
        "https://www.zapiya.com"
    );
    assert.match(
        response.headers.get("access-control-allow-methods"),
        /POST/
    );
});

test("Zapiya Telemetry API: POST filters out automated test agents and headless bots", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/zapiya", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36 Playwright/1.65.0",
        },
        body: JSON.stringify({
            action: "view",
            path: "/builder/classic-ats",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.filtered, true);
    assert.equal(json.reason, "automated_test_agent");
});

test("Zapiya Telemetry API: POST filters out localhost developer traffic", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/zapiya", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            origin: "http://localhost:3000",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        },
        body: JSON.stringify({
            action: "view",
            path: "/",
            referrer: "http://localhost:3000/templates",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.filtered, true);
    assert.equal(json.reason, "localhost_dev");
});

test("Zapiya Telemetry API: OPTIONS supports localhost dev testing", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/zapiya", {
        method: "OPTIONS",
        headers: {
            origin: "http://localhost:3001",
        },
    });

    const response = await OPTIONS(request);
    assert.equal(response.status, 204);
    assert.equal(
        response.headers.get("access-control-allow-origin"),
        "http://localhost:3001"
    );
});

test("Zapiya Telemetry API: GET returns breakdown with locations and countries keys", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/zapiya", {
        method: "GET",
    });

    const response = await GET(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.success, true);
    assert.ok(json.breakdown, "breakdown should exist");
    assert.ok(typeof json.breakdown.locations === "object", "breakdown.locations should be an object");
    assert.ok(typeof json.breakdown.countries === "object", "breakdown.countries should be an object");
});

test("Zapiya Telemetry API: POST filters out developer workstation IP", async () => {
    const request = new Request("https://www.gaavconnect.in/api/external-metrics/zapiya", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            origin: "https://www.zapiya.com",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "x-forwarded-for": "103.137.154.202, 141.101.69.50",
            "x-vercel-ip-city": "Nashik",
            "x-vercel-ip-country": "IN",
        },
        body: JSON.stringify({
            action: "view",
            path: "/builder/classic-ats",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.filtered, true);
    assert.equal(json.reason, "developer_ip");
});

test("Zapiya Telemetry API: POST records edge geolocation headers for authentic external visitors", async () => {
    const request = new Request("https://www.gaavconnect.in/api/external-metrics/zapiya", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            origin: "https://www.zapiya.com",
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
            "x-forwarded-for": "203.0.113.195",
            "x-vercel-ip-city": "Pune",
            "x-vercel-ip-country-region": "MH",
            "x-vercel-ip-country": "IN",
        },
        body: JSON.stringify({
            action: "view",
            path: "/builder/classic-ats",
            referrer: "https://www.google.com/",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.success, true);
    assert.equal(json.recorded, "view");
});
