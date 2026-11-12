import test from "node:test";
import assert from "node:assert/strict";
import { OPTIONS, GET, POST } from "../app/api/external-metrics/zapiya/route.js";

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
