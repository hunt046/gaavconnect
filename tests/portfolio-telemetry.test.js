import test, { after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { OPTIONS, GET, POST } from "../app/api/external-metrics/portfolio/route.js";

after(async () => {
    if (mongoose.connection?.readyState !== 0) {
        await mongoose.disconnect();
    }
});

test("Portfolio Telemetry API: OPTIONS returns 204 with CORS headers for omshinde.site", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/portfolio", {
        method: "OPTIONS",
        headers: {
            origin: "https://www.omshinde.site",
        },
    });

    const response = await OPTIONS(request);
    assert.equal(response.status, 204);
    assert.equal(
        response.headers.get("access-control-allow-origin"),
        "https://www.omshinde.site"
    );
    assert.match(
        response.headers.get("access-control-allow-methods"),
        /POST/
    );
});

test("Portfolio Telemetry API: POST filters out automated test agents and headless bots", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/portfolio", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36 Playwright/1.65.0",
        },
        body: JSON.stringify({
            action: "view",
            path: "/resume",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.filtered, true);
    assert.equal(json.reason, "automated_test_agent");
});

test("Portfolio Telemetry API: POST filters out developer workstation IP", async () => {
    const request = new Request("https://www.gaavconnect.in/api/external-metrics/portfolio", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            origin: "https://omshinde.site",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "x-forwarded-for": "103.137.154.202, 141.101.69.50",
            "x-vercel-ip-city": "Nashik",
            "x-vercel-ip-country": "IN",
        },
        body: JSON.stringify({
            action: "view",
            path: "/",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.filtered, true);
    assert.equal(json.reason, "developer_ip");
});

test("Portfolio Telemetry API: POST filters out localhost developer traffic", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/portfolio", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            origin: "http://localhost:3000",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        },
        body: JSON.stringify({
            action: "view",
            path: "/",
            referrer: "http://localhost:3000/contact",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.filtered, true);
    assert.equal(json.reason, "localhost_dev");
});

test("Portfolio Telemetry API: POST records edge geolocation headers for authentic external visitors", async () => {
    const request = new Request("https://www.gaavconnect.in/api/external-metrics/portfolio", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            origin: "https://omshinde.site",
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
            "x-forwarded-for": "203.0.113.195",
            "x-vercel-ip-city": "Bengaluru",
            "x-vercel-ip-country-region": "KA",
            "x-vercel-ip-country": "IN",
        },
        body: JSON.stringify({
            action: "view",
            path: "/",
            referrer: "https://www.linkedin.com/",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.success, true);
    assert.equal(json.recorded, "view");
});

test("Portfolio Telemetry API: POST records project clicks and resume downloads", async () => {
    const request = new Request("https://www.gaavconnect.in/api/external-metrics/portfolio", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            origin: "https://omshinde.site",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
            "x-forwarded-for": "198.51.100.88",
            "x-vercel-ip-city": "San Francisco",
            "x-vercel-ip-country-region": "CA",
            "x-vercel-ip-country": "US",
        },
        body: JSON.stringify({
            action: "project_click",
            path: "/#projects",
            target: "gaavconnect",
            referrer: "https://omshinde.site/",
        }),
    });

    const response = await POST(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.success, true);
    assert.equal(json.recorded, "project_click");
});

test("Portfolio Telemetry API: GET returns breakdown with locations, countries, projects", async () => {
    const request = new Request("http://localhost:3000/api/external-metrics/portfolio", {
        method: "GET",
    });

    const response = await GET(request);
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.success, true);
    assert.ok(json.breakdown, "breakdown should exist");
    assert.ok(typeof json.breakdown.locations === "object", "breakdown.locations should be an object");
    assert.ok(typeof json.breakdown.countries === "object", "breakdown.countries should be an object");
    assert.ok(typeof json.breakdown.projects === "object", "breakdown.projects should be an object");
    assert.ok(json.totals.totalViews >= 1, "totals should reflect recorded views");
});
