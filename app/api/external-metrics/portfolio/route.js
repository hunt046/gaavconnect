import { NextResponse } from "next/server.js";
import { z } from "zod";
import { connectDB } from "../../../../lib/db.js";
import PortfolioDailyMetric from "../../../../models/PortfolioDailyMetric.js";
import { parseUserAgent } from "../../../../lib/analytics/user-agent.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_ORIGINS = new Set([
    "https://www.omshinde.site",
    "https://omshinde.site",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://localhost:3003",
]);

function getCorsHeaders(request) {
    const origin = request?.headers?.get("origin") || "";
    const isAllowed = ALLOWED_ORIGINS.has(origin) || origin.endsWith(".omshinde.site") || origin === "https://omshinde.site";

    return {
        "Access-Control-Allow-Origin": isAllowed ? origin : "https://omshinde.site",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Accept, X-Portfolio-Dev",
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
    action: z.enum(["view", "resume_download", "resume", "project_click", "project", "contact_click", "contact"]).default("view"),
    path: z.string().max(300).default("/"),
    target: z.string().max(100).optional().default(""),
    sessionId: z.string().max(64).optional().default(""),
    referrer: z.string().max(500).optional().default(""),
    timezone: z.string().max(100).optional().default(""),
    language: z.string().max(20).optional().default(""),
    isDev: z.boolean().optional().default(false),
});

// Developer IPs strictly filtered from production telemetry
const DEVELOPER_IPS = new Set([
    "103.137.154.202", // Primary developer workstation & network (Nashik, Intech Online)
    "127.0.0.1",
    "::1",
]);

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
    if (DEVELOPER_IPS.has(ip)) return true;
    const envIps = process.env.PORTFOLIO_DEV_IPS ? process.env.PORTFOLIO_DEV_IPS.split(",").map(s => s.trim()) : [];
    if (envIps.includes(ip)) return true;
    if (ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.16.") || ip.startsWith("127.")) {
        return true;
    }
    return false;
}

function getTodayDateString() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

function sanitizeKey(str) {
    if (!str || typeof str !== "string") return "unknown";
    return str.replace(/[.$]/g, "_").slice(0, 80);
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

    let rawCity = headers?.get?.("x-vercel-ip-city") || headers?.get?.("cf-ipcity") || "";
    let rawRegion = headers?.get?.("x-vercel-ip-country-region") || headers?.get?.("cf-region-code") || "";
    let rawCountry = headers?.get?.("x-vercel-ip-country") || headers?.get?.("cf-ipcountry") || "";
    const rawTz = headers?.get?.("x-vercel-ip-timezone") || body?.timezone || "";

    let city = sanitizeGeoKey(rawCity);
    let region = sanitizeGeoKey(rawRegion).toUpperCase();
    let country = sanitizeGeoKey(rawCountry).toUpperCase();

    // Fallback using timezone if country is missing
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
        return sanitizeKey(parsed.hostname.replace(/^www\./i, ""));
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

        const { action, path, target, referrer } = parseResult.data;
        const today = getTodayDateString();

        const userAgent = request.headers.get("user-agent") || "";
        const origin = request.headers.get("origin") || "";
        const cleanRef = extractReferrerDomain(referrer);

        // Server-side filter: drop automated test suites, headless browsers, bots, localhost dev sessions, and developer IPs
        const clientIp = getClientIp(request);
        const isDevIp = isDeveloperIp(clientIp);
        const isBotOrTestAgent = /HeadlessChrome|Playwright|Puppeteer|Selenium|Cypress|Lighthouse|bot|crawler|spider|curl|wget|node-fetch/i.test(userAgent);
        const isLocalTraffic = origin.includes("localhost") || cleanRef.includes("localhost") || cleanRef.includes("127.0.0.1");
        const isDevFlag = parseResult.data.isDev || request.headers.get("x-portfolio-dev") === "true";

        if (isBotOrTestAgent || isLocalTraffic || isDevIp || isDevFlag) {
            return NextResponse.json(
                {
                    success: true,
                    filtered: true,
                    reason: isDevIp
                        ? "developer_ip"
                        : isBotOrTestAgent
                        ? "automated_test_agent"
                        : isDevFlag
                        ? "dev_flag"
                        : "localhost_dev",
                },
                { status: 200, headers: corsHeaders }
            );
        }

        const { deviceType } = parseUserAgent(userAgent);
        const deviceKey = ["mobile", "tablet", "desktop"].includes(deviceType) ? deviceType : "unknown";

        const cleanPath = sanitizeKey(path || "/");
        const cleanTarget = sanitizeKey(target);

        // Extract edge-resolved geolocation
        const geo = extractGeoLocation(request, parseResult.data);

        await connectDB();

        const isView = action === "view";
        const isResume = action === "resume_download" || action === "resume";
        const isProject = action === "project_click" || action === "project";
        const isContact = action === "contact_click" || action === "contact";

        const incFields = {
            pageViews: isView ? 1 : 0,
            resumeDownloads: isResume ? 1 : 0,
            projectClicks: isProject ? 1 : 0,
            contactClicks: isContact ? 1 : 0,
            [`devices.${deviceKey}`]: 1,
            [`pages.${cleanPath}`]: 1,
        };

        if (cleanTarget) {
            if (isProject) {
                incFields[`projects.${cleanTarget}`] = 1;
            } else if (isContact) {
                incFields[`projects.contact_${cleanTarget}`] = 1;
            } else if (isResume) {
                incFields[`projects.resume_${cleanTarget}`] = 1;
            }
        }
        if (cleanRef) {
            incFields[`referrers.${cleanRef}`] = 1;
        }
        if (geo.location && geo.location !== "unknown") {
            incFields[`locations.${geo.location}`] = 1;
        }
        if (geo.country && geo.country !== "unknown") {
            incFields[`countries.${geo.country}`] = 1;
        }

        await PortfolioDailyMetric.updateOne(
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
        console.error("[PORTFOLIO METRICS] Tracking error:", err?.message);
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

        // 7-day recent overview
        const recent = await PortfolioDailyMetric.find({})
            .sort({ date: -1 })
            .limit(7)
            .lean()
            .exec();

        // Aggregate lifetime totals
        const totals = await PortfolioDailyMetric.aggregate([
            {
                $group: {
                    _id: null,
                    totalViews: { $sum: "$pageViews" },
                    totalResumeDownloads: { $sum: "$resumeDownloads" },
                    totalProjectClicks: { $sum: "$projectClicks" },
                    totalContactClicks: { $sum: "$contactClicks" },
                },
            },
        ]);

        const summary = totals[0] || {
            totalViews: 0,
            totalResumeDownloads: 0,
            totalProjectClicks: 0,
            totalContactClicks: 0,
        };

        // Fetch all metric records to compile lifetime breakdowns
        const allMetrics = await PortfolioDailyMetric.find({}).lean().exec();

        const breakdown = {
            devices: { desktop: 0, mobile: 0, tablet: 0 },
            referrers: {},
            pages: {},
            projects: {},
            locations: {},
            countries: {},
        };

        for (const doc of allMetrics) {
            if (doc.devices) {
                breakdown.devices.desktop += (doc.devices.desktop || 0);
                breakdown.devices.mobile += (doc.devices.mobile || 0);
                breakdown.devices.tablet += (doc.devices.tablet || 0);
            }
            if (doc.referrers) {
                for (const [key, val] of Object.entries(doc.referrers)) {
                    const count = typeof val === "number" ? val : 0;
                    breakdown.referrers[key] = (breakdown.referrers[key] || 0) + count;
                }
            }
            if (doc.pages) {
                for (const [key, val] of Object.entries(doc.pages)) {
                    const count = typeof val === "number" ? val : 0;
                    breakdown.pages[key] = (breakdown.pages[key] || 0) + count;
                }
            }
            if (doc.projects) {
                for (const [key, val] of Object.entries(doc.projects)) {
                    if (key === "unknown") continue;
                    const count = typeof val === "number" ? val : 0;
                    breakdown.projects[key] = (breakdown.projects[key] || 0) + count;
                }
            }
            if (doc.locations) {
                for (const [key, val] of Object.entries(doc.locations)) {
                    if (key === "unknown") continue;
                    const count = typeof val === "number" ? val : 0;
                    breakdown.locations[key] = (breakdown.locations[key] || 0) + count;
                }
            }
            if (doc.countries) {
                for (const [key, val] of Object.entries(doc.countries)) {
                    if (key === "unknown") continue;
                    const count = typeof val === "number" ? val : 0;
                    breakdown.countries[key] = (breakdown.countries[key] || 0) + count;
                }
            }
        }

        return NextResponse.json(
            {
                success: true,
                product: "Om Shinde Portfolio (omshinde.site)",
                totals: summary,
                breakdown,
                recent: recent.reverse(),
            },
            { status: 200, headers: corsHeaders }
        );
    } catch (err) {
        return NextResponse.json(
            { error: err?.message || "Failed to retrieve metrics" },
            { status: 500, headers: corsHeaders }
        );
    }
}
