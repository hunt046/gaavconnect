import { NextResponse } from "next/server.js";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import FitLedgerDailyMetric from "@/models/FitLedgerDailyMetric";
import { parseUserAgent } from "@/lib/analytics/user-agent";
import { requireAdmin } from "@/lib/api/require-admin";
import { getOrSetCache, delCache } from "@/lib/cache/redis";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CACHE_KEY = "admin:external-metrics:fitledger";
const CACHE_TTL_SECONDS = 60;
const MAX_PAYLOAD_BYTES = 2048;

const ALLOWED_ORIGINS = new Set([
    "https://fitledger.gaavconnect.in",
    "https://www.gaavconnect.in",
    "https://gaavconnect.in",
]);

// Bounded in-memory burst & session dedupe guard (runs BEFORE connectDB so spam/loops cost zero DB ops)
const RATE_WINDOW_MS = 60 * 1000;
const MAX_HITS_PER_IP_PER_MIN = 20;
const MAX_GUARD_ENTRIES = 1500;
const ipHitsMap = new Map();
const sessionDedupeMap = new Map();

const BOT_UA_REGEX =
    /Googlebot|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|PageSpeed|Lighthouse|GTmetrix|Pingdom|HeadlessChrome|Playwright|Puppeteer|Selenium|Cypress|bot|crawler|spider|curl|wget|node-fetch|python-requests|Go-http-client|axios|undici/i;

function pruneBoundedMap(map, maxAgeMs) {
    const now = Date.now();
    if (map.size < MAX_GUARD_ENTRIES) return;
    for (const [k, v] of map.entries()) {
        const ts = typeof v === "number" ? v : v.windowStart;
        if (now - ts > maxAgeMs) {
            map.delete(k);
        }
    }
    while (map.size >= MAX_GUARD_ENTRIES) {
        const firstKey = map.keys().next().value;
        if (firstKey === undefined) break;
        map.delete(firstKey);
    }
}

function isRateLimitedOrDuplicate(ip, sessionId, action, placement, ua) {
    const now = Date.now();

    if (ip) {
        pruneBoundedMap(ipHitsMap, RATE_WINDOW_MS);
        const rec = ipHitsMap.get(ip);
        if (!rec || now - rec.windowStart > RATE_WINDOW_MS) {
            ipHitsMap.set(ip, { windowStart: now, count: 1 });
        } else {
            rec.count += 1;
            if (rec.count > MAX_HITS_PER_IP_PER_MIN) {
                return "rate_limited";
            }
        }
    }

    // Deduplicate repeat view/demo/pricing_click/gaavconnect_click BEFORE hitting MongoDB
    const dedupable = action !== "signup" && action !== "billing_action";
    if (dedupable) {
        if (sessionId) {
            pruneBoundedMap(sessionDedupeMap, 15 * 60 * 1000);
            const dedupeKey = `sid|${sessionId}|${action}|${placement || ""}`;
            const seenAt = sessionDedupeMap.get(dedupeKey);
            if (seenAt && now - seenAt < 15 * 60 * 1000) {
                return "duplicate_session_event";
            }
            sessionDedupeMap.set(dedupeKey, now);
        } else if (ip) {
            // Short 5s burst dedupe when sessionId is omitted (protects against tight loops without blocking shared Wi-Fi/CGNAT)
            pruneBoundedMap(sessionDedupeMap, 15 * 60 * 1000);
            const burstKey = `burst|${ip}|${(ua || "").slice(0, 60)}|${action}|${placement || ""}`;
            const seenAt = sessionDedupeMap.get(burstKey);
            if (seenAt && now - seenAt < 5000) {
                return "burst_duplicate";
            }
            sessionDedupeMap.set(burstKey, now);
        }
    }

    return null;
}

function getCorsHeaders(request) {
    const origin = request?.headers?.get("origin") || "";
    const isAllowed =
        ALLOWED_ORIGINS.has(origin) ||
        origin.endsWith(".gaavconnect.in");

    return {
        "Access-Control-Allow-Origin": isAllowed ? origin : "https://fitledger.gaavconnect.in",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Accept, X-FitLedger-Dev",
        "Access-Control-Max-Age": "86400",
    };
}

export async function OPTIONS(request) {
    return new NextResponse(null, {
        status: 204,
        headers: getCorsHeaders(request),
    });
}

const trackSchema = z.object({
    action: z
        .enum([
            "gaavconnect_click",
            "pricing_click",
            "view",
            "signup",
            "demo",
            "billing_action",
        ])
        .default("gaavconnect_click"),
    placement: z.string().max(100).optional().default(""),
    sourcePage: z.string().max(200).optional().default(""),
    path: z.string().max(300).optional().default("/"),
    sessionId: z.string().max(64).optional().default(""),
    referrer: z.string().max(500).optional().default(""),
    timezone: z.string().max(100).optional().default(""),
    language: z.string().max(20).optional().default(""),
    isDev: z.boolean().optional().default(false),
});

function getClientIp(request) {
    const headers = request?.headers;
    if (!headers) return "";
    const forwardedFor = headers.get("x-forwarded-for");
    if (forwardedFor) {
        const first = forwardedFor.split(",")[0]?.trim();
        if (first) return first;
    }
    const realIp = headers.get("x-real-ip");
    if (realIp) return realIp.trim();
    const cfIp = headers.get("cf-connecting-ip");
    if (cfIp) return cfIp.trim();
    return "";
}

function isDeveloperIp(ip) {
    if (!ip) return false;
    const envIps = process.env.FITLEDGER_DEV_IPS
        ? process.env.FITLEDGER_DEV_IPS.split(",").map((s) => s.trim())
        : [];
    return envIps.includes(ip);
}

function isLocalhostValue(value) {
    if (!value || typeof value !== "string") return false;
    const v = value.toLowerCase();
    return (
        v.includes("localhost") ||
        v.includes("127.0.0.1") ||
        v.includes("::1") ||
        v.endsWith(".local") ||
        v.includes(".local/") ||
        v.includes(".local:")
    );
}

function getTodayDateString() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

function sanitizeKey(str, fallback = "unknown") {
    if (!str || typeof str !== "string") return fallback;
    const cleaned = str.trim().replace(/[.$]/g, "_").slice(0, 80);
    return cleaned || fallback;
}

function sanitizePathKey(str) {
    if (!str || typeof str !== "string") return "/";
    let normalized = str.trim();
    try {
        if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
            const parsed = new URL(normalized);
            normalized = `${parsed.pathname}${parsed.hash || ""}` || "/";
        }
    } catch {}
    return normalized.replace(/[.$]/g, "_").slice(0, 120) || "/";
}

function sanitizeGeoKey(str) {
    if (!str || typeof str !== "string") return "";
    try {
        const decoded = decodeURIComponent(str);
        return decoded.trim().replace(/[.$/\\]/g, "_").slice(0, 80);
    } catch {
        return str.trim().replace(/[.$/\\]/g, "_").slice(0, 80);
    }
}

function extractGeoLocation(request, body = {}) {
    const headers = request?.headers;

    const rawCity = headers?.get?.("x-vercel-ip-city") || headers?.get?.("cf-ipcity") || "";
    const rawRegion = headers?.get?.("x-vercel-ip-country-region") || headers?.get?.("cf-region-code") || "";
    const rawCountry = headers?.get?.("x-vercel-ip-country") || headers?.get?.("cf-ipcountry") || "";
    const rawTz = headers?.get?.("x-vercel-ip-timezone") || body?.timezone || "";

    let city = sanitizeGeoKey(rawCity);
    const region = sanitizeGeoKey(rawRegion).toUpperCase();
    let country = sanitizeGeoKey(rawCountry).toUpperCase();

    if (!country && rawTz) {
        const tz = String(rawTz).toLowerCase();
        if (tz.includes("kolkata") || tz.includes("calcutta") || tz.includes("asia/ko")) {
            country = "IN";
            if (!city) city = "India";
        } else if (tz.startsWith("america/")) {
            country = "US";
        } else if (tz.startsWith("europe/london")) {
            country = "GB";
        }
    }

    if (!country) country = "Unknown";

    let locationKey = "Unknown";
    if (city && city !== "Unknown") {
        const parts = [city];
        if (region) parts.push(region);
        if (country && country !== "Unknown") parts.push(country);
        locationKey = parts.join(", ");
    } else if (country && country !== "Unknown") {
        locationKey = country;
    }

    return {
        city: city || "Unknown",
        region,
        country: sanitizeKey(country),
        location: sanitizeKey(locationKey),
    };
}

function extractReferrerDomain(referrer) {
    if (!referrer || typeof referrer !== "string") return "direct";
    try {
        const parsed = new URL(referrer);
        return sanitizeKey(parsed.hostname.replace(/^www\./i, ""), "direct");
    } catch {
        return "direct";
    }
}

export async function POST(request) {
    const corsHeaders = getCorsHeaders(request);

    try {
        // 1. Pre-DB Prerender / Prefetch Guard
        const purpose =
            request.headers.get("sec-purpose") ||
            request.headers.get("purpose") ||
            request.headers.get("x-purpose") ||
            request.headers.get("x-moz") ||
            "";
        if (/prefetch|preview|prerender/i.test(purpose)) {
            return new NextResponse(null, { status: 204, headers: corsHeaders });
        }

        // 2. Pre-DB Bot / Empty UA Guard
        const userAgent = request.headers.get("user-agent") || "";
        if (!userAgent || BOT_UA_REGEX.test(userAgent)) {
            return NextResponse.json(
                { ok: true, filtered: "bot" },
                { status: 200, headers: corsHeaders }
            );
        }

        // 3. Pre-DB Localhost / Dev Origin Guard
        const origin = request.headers.get("origin") || "";
        const headerRef = request.headers.get("referer") || "";
        const clientIp = getClientIp(request);
        if (
            isLocalhostValue(origin) ||
            isLocalhostValue(headerRef) ||
            isDeveloperIp(clientIp) ||
            request.headers.get("x-fitledger-dev") === "true"
        ) {
            return NextResponse.json(
                { ok: true, filtered: "dev" },
                { status: 200, headers: corsHeaders }
            );
        }

        // 4. Content-Type & Size Guard before parsing
        const contentType = request.headers.get("content-type") || "";
        if (!contentType.includes("application/json") && !contentType.includes("text/plain")) {
            return NextResponse.json(
                { error: "Unsupported Content-Type" },
                { status: 415, headers: corsHeaders }
            );
        }

        const text = await request.text();
        if (!text || text.length > MAX_PAYLOAD_BYTES) {
            return NextResponse.json(
                { error: text ? "Payload too large" : "Empty payload" },
                { status: text ? 413 : 400, headers: corsHeaders }
            );
        }

        let rawBody;
        try {
            rawBody = JSON.parse(text);
        } catch {
            return NextResponse.json(
                { error: "Malformed JSON" },
                { status: 400, headers: corsHeaders }
            );
        }

        const parseResult = trackSchema.safeParse(rawBody);
        if (!parseResult.success) {
            return NextResponse.json(
                { error: "Invalid payload schema" },
                { status: 400, headers: corsHeaders }
            );
        }

        const { action, placement, sourcePage, path, sessionId, referrer, isDev } =
            parseResult.data;

        if (
            isDev ||
            sourcePage.startsWith("/admin") ||
            isLocalhostValue(referrer)
        ) {
            return NextResponse.json(
                { ok: true, filtered: "dev_or_admin" },
                { status: 200, headers: corsHeaders }
            );
        }

        // 5. Pre-DB In-Memory Rate Limit & Session Dedupe Guard
        const guardReason = isRateLimitedOrDuplicate(clientIp, sessionId, action, placement, userAgent);
        if (guardReason) {
            return NextResponse.json(
                { ok: true, filtered: guardReason },
                { status: 200, headers: corsHeaders }
            );
        }

        const today = getTodayDateString();
        const { deviceType } = parseUserAgent(userAgent);
        const deviceKey = ["mobile", "tablet", "desktop"].includes(deviceType)
            ? deviceType
            : "unknown";

        const cleanRef = extractReferrerDomain(referrer);
        const cleanPlacement = placement ? sanitizeKey(placement) : "";
        const cleanSourcePage = sourcePage ? sanitizePathKey(sourcePage) : "";
        const cleanPath = sanitizePathKey(path || "/");
        const geo = extractGeoLocation(request, parseResult.data);

        await connectDB();

        // Sparse atomic $inc: only mutate non-zero counters
        const incFields = {
            [`devices.${deviceKey}`]: 1,
            [`pages.${cleanPath}`]: 1,
        };

        if (action === "gaavconnect_click") {
            incFields.gaavconnectClicks = 1;
        } else if (action === "pricing_click") {
            incFields.gaavconnectClicks = 1;
            incFields.pricingClicks = 1;
        } else if (action === "view") {
            incFields.pageViews = 1;
        } else if (action === "signup") {
            incFields.signups = 1;
        } else if (action === "demo") {
            incFields.demos = 1;
        } else if (action === "billing_action") {
            incFields.billingActions = 1;
        }

        if (cleanPlacement && cleanPlacement !== "unknown") {
            incFields[`placements.${cleanPlacement}`] = 1;
        }
        if (cleanSourcePage) {
            incFields[`sourcePages.${cleanSourcePage}`] = 1;
        }
        if (cleanRef) {
            incFields[`referrers.${cleanRef}`] = 1;
        }
        if (geo.location && geo.location !== "unknown" && geo.location !== "Unknown") {
            incFields[`locations.${geo.location}`] = 1;
        }
        if (geo.country && geo.country !== "unknown" && geo.country !== "Unknown") {
            incFields[`countries.${geo.country}`] = 1;
        }

        await FitLedgerDailyMetric.updateOne(
            { date: today },
            {
                $inc: incFields,
                $set: { updatedAt: new Date() },
            },
            { upsert: true }
        );

        return NextResponse.json(
            { ok: true, recorded: action },
            { status: 200, headers: corsHeaders }
        );
    } catch (err) {
        console.error("[FITLEDGER METRICS] Tracking error:", err?.message);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500, headers: corsHeaders }
        );
    }
}

export async function GET(request) {
    try {
        const auth = await requireAdmin();
        if (auth.response) return auth.response;

        const { searchParams } = new URL(request.url);
        const forceRefresh = searchParams.get("refresh") === "true";

        if (forceRefresh) {
            await delCache(CACHE_KEY).catch(() => {});
        }

        const { data } = await getOrSetCache(
            CACHE_KEY,
            CACHE_TTL_SECONDS,
            async () => {
                await connectDB();

                // Single lean query (last 365 days) -> replaces 3 separate queries
                const docs = await FitLedgerDailyMetric.find({})
                    .sort({ date: -1 })
                    .limit(365)
                    .lean()
                    .exec();

                const totals = {
                    totalReferralClicks: 0,
                    totalPricingClicks: 0,
                    totalViews: 0,
                    totalSignups: 0,
                    totalDemos: 0,
                    totalBillingActions: 0,
                };

                const breakdown = {
                    devices: { desktop: 0, mobile: 0, tablet: 0 },
                    placements: {},
                    sourcePages: {},
                    pages: {},
                    referrers: {},
                    locations: {},
                    countries: {},
                };

                const mergeMap = (target, source, skipUnknown = false) => {
                    if (!source) return;
                    for (const [key, val] of Object.entries(source)) {
                        if (skipUnknown && (key === "unknown" || key === "Unknown")) continue;
                        const count = typeof val === "number" ? val : 0;
                        target[key] = (target[key] || 0) + count;
                    }
                };

                for (const doc of docs) {
                    totals.totalReferralClicks += doc.gaavconnectClicks || 0;
                    totals.totalPricingClicks += doc.pricingClicks || 0;
                    totals.totalViews += doc.pageViews || 0;
                    totals.totalSignups += doc.signups || 0;
                    totals.totalDemos += doc.demos || 0;
                    totals.totalBillingActions += doc.billingActions || 0;

                    if (doc.devices) {
                        breakdown.devices.desktop += doc.devices.desktop || 0;
                        breakdown.devices.mobile += doc.devices.mobile || 0;
                        breakdown.devices.tablet += doc.devices.tablet || 0;
                    }
                    mergeMap(breakdown.placements, doc.placements, true);
                    mergeMap(breakdown.sourcePages, doc.sourcePages, true);
                    mergeMap(breakdown.pages, doc.pages, false);
                    mergeMap(breakdown.referrers, doc.referrers, false);
                    mergeMap(breakdown.locations, doc.locations, true);
                    mergeMap(breakdown.countries, doc.countries, true);
                }

                const recent = docs.slice(0, 14).reverse();

                return {
                    success: true,
                    product: "FitLedger Gym Billing OS",
                    totals,
                    breakdown,
                    recent,
                };
            }
        );

        return NextResponse.json(data, {
            status: 200,
            headers: {
                "Cache-Control": "private, max-age=30, stale-while-revalidate=60",
            },
        });
    } catch (err) {
        return NextResponse.json(
            { error: err?.message || "Failed to retrieve FitLedger metrics" },
            { status: 500 }
        );
    }
}
