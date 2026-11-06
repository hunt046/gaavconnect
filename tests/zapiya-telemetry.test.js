import test from "node:test";
import assert from "node:assert/strict";
import { OPTIONS, GET } from "../app/api/external-metrics/zapiya/route.js";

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
