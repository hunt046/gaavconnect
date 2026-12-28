import { NextResponse } from "next/server.js";
import { z } from "zod";
import { connectDB } from "../../../../lib/db.js";
import FitLedgerDailyMetric from "../../../../models/FitLedgerDailyMetric.js";
import { parseUserAgent } from "../../../../lib/analytics/user-agent.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_ORIGINS = new Set([
    "https://fitledger.gaavconnect.in",
    "https://www.gaavconnect.in",
    "https://gaavconnect.in",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
]);

function getCorsHeaders(request) {
    const origin = request?.headers?.get("origin") || "";
    const isAllowed =
        ALLOWED_ORIGINS.has(origin) || origin.endsWith(".gaavconnect.in");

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
        let rawBody;
        const contentType = request.headers.get("content-type") || "";

        if (contentType.includes("application/json") || contentType.includes("text/plain")) {
            const text = await request.text();
            if (!text) {
                return NextResponse.json({ error: "Empty payload" }, { status: 400, headers: corsHeaders });
            }
            try {
                rawBody = JSON.parse(text);
            } catch {
                return NextResponse.json({ error: "Malformed JSON" }, { status: 400, headers: corsHeaders });
            }
        } else {
            return NextResponse.json({ error: "Unsupported Content-Type" }, { status: 415, headers: corsHeaders });
        }

        const parseResult = trackSchema.safeParse(rawBody);
        if (!parseResult.success) {
            return NextResponse.json({ error: "Invalid payload schema" }, { status: 400, headers: corsHeaders });
        }

        const { action, placement, sourcePage, path, referrer } = parseResult.data;
        const today = getTodayDateString();

        const userAgent = request.headers.get("user-agent") || "";
        const clientIp = getClientIp(request);
        const isDevIp = isDeveloperIp(clientIp);
        const isBotOrTestAgent =
            /HeadlessChrome|Playwright|Puppeteer|Selenium|Cypress|Lighthouse|bot|crawler|spider|curl|wget|node-fetch/i.test(
                userAgent
            );
        const isAdminSource = sourcePage.startsWith("/admin");
        const isDevFlag =
            parseResult.data.isDev || request.headers.get("x-fitledger-dev") === "true";

        if (isBotOrTestAgent || isDevIp || isDevFlag || isAdminSource) {
            return NextResponse.json(
                {
                    success: true,
                    filtered: true,
                    reason: isDevIp
                        ? "developer_ip"
                        : isBotOrTestAgent
                        ? "automated_test_agent"
                        : isAdminSource
                        ? "admin_route"
                        : "dev_flag",
                },
                { status: 200, headers: corsHeaders }
            );
        }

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

        const incFields = {
            gaavconnectClicks:
                action === "gaavconnect_click" || action === "pricing_click" ? 1 : 0,
            pricingClicks: action === "pricing_click" ? 1 : 0,
            pageViews: action === "view" ? 1 : 0,
            signups: action === "signup" ? 1 : 0,
            demos: action === "demo" ? 1 : 0,
            billingActions: action === "billing_action" ? 1 : 0,
            [`devices.${deviceKey}`]: 1,
            [`pages.${cleanPath}`]: 1,
        };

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
            { success: true, recorded: action },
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
    const corsHeaders = getCorsHeaders(request);

    try {
        await connectDB();

        const recent = await FitLedgerDailyMetric.find({})
            .sort({ date: -1 })
            .limit(14)
            .lean()
            .exec();

        const totals = await FitLedgerDailyMetric.aggregate([
            {
                $group: {
                    _id: null,
                    totalReferralClicks: { $sum: "$gaavconnectClicks" },
                    totalPricingClicks: { $sum: "$pricingClicks" },
                    totalViews: { $sum: "$pageViews" },
                    totalSignups: { $sum: "$signups" },
                    totalDemos: { $sum: "$demos" },
                    totalBillingActions: { $sum: "$billingActions" },
                },
            },
        ]);

        const summary = totals[0] || {
            totalReferralClicks: 0,
            totalPricingClicks: 0,
            totalViews: 0,
            totalSignups: 0,
            totalDemos: 0,
            totalBillingActions: 0,
        };

        const allMetrics = await FitLedgerDailyMetric.find({}).lean().exec();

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

        for (const doc of allMetrics) {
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

        return NextResponse.json(
            {
                success: true,
                product: "FitLedger Gym Billing OS",
                totals: summary,
                breakdown,
                recent: recent.reverse(),
            },
            { status: 200, headers: corsHeaders }
        );
    } catch (err) {
        return NextResponse.json(
            { error: err?.message || "Failed to retrieve FitLedger metrics" },
            { status: 500, headers: corsHeaders }
        );
    }
}
