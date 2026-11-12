import { NextResponse } from "next/server.js";
import { z } from "zod";
import { connectDB } from "../../../../lib/db.js";
import ZapiyaDailyMetric from "../../../../models/ZapiyaDailyMetric.js";
import { parseUserAgent } from "../../../../lib/analytics/user-agent.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_ORIGINS = new Set([
    "https://www.zapiya.com",
    "https://zapiya.com",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
]);

function getCorsHeaders(request) {
    const origin = request?.headers?.get("origin") || "";
    const isAllowed = ALLOWED_ORIGINS.has(origin) || origin.endsWith(".zapiya.com");

    return {
        "Access-Control-Allow-Origin": isAllowed ? origin : "https://www.zapiya.com",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Accept",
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
    action: z.enum(["view", "download", "edit"]).default("view"),
    path: z.string().max(300).default("/"),
    templateId: z.string().max(100).optional().default(""),
    sessionId: z.string().max(64).optional().default(""),
    referrer: z.string().max(500).optional().default(""),
});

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
    // Replace dots and dollar signs (illegal in MongoDB field keys)
    return str.replace(/[.$]/g, "_").slice(0, 80);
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

        const { action, path, templateId, referrer } = parseResult.data;
        const today = getTodayDateString();

        const userAgent = request.headers.get("user-agent") || "";
        const origin = request.headers.get("origin") || "";
        const cleanRef = extractReferrerDomain(referrer);

        // Server-side filter: drop automated test suites, headless browsers, bots, and localhost dev sessions
        const isBotOrTestAgent = /HeadlessChrome|Playwright|Puppeteer|Selenium|Cypress|Lighthouse|bot|crawler|spider|curl|wget|node-fetch/i.test(userAgent);
        const isLocalTraffic = origin.includes("localhost") || cleanRef.includes("localhost") || cleanRef.includes("127.0.0.1");

        if (isBotOrTestAgent || isLocalTraffic) {
            return NextResponse.json(
                { success: true, filtered: true, reason: isBotOrTestAgent ? "automated_test_agent" : "localhost_dev" },
                { status: 200, headers: corsHeaders }
            );
        }

        const { deviceType } = parseUserAgent(userAgent);
        const deviceKey = ["mobile", "tablet", "desktop"].includes(deviceType) ? deviceType : "unknown";

        const cleanPath = sanitizeKey(path || "/");
        const cleanTemplate = sanitizeKey(templateId);

        await connectDB();

        const incFields = {
            pageViews: action === "view" ? 1 : 0,
            pdfDownloads: action === "download" ? 1 : 0,
            edits: action === "edit" ? 1 : 0,
            [`devices.${deviceKey}`]: 1,
            [`pages.${cleanPath}`]: 1,
        };

        if (cleanTemplate) {
            incFields[`templates.${cleanTemplate}`] = 1;
        }
        if (cleanRef) {
            incFields[`referrers.${cleanRef}`] = 1;
        }

        await ZapiyaDailyMetric.updateOne(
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
        console.error("[ZAPIYA METRICS] Tracking error:", err?.message);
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
        const recent = await ZapiyaDailyMetric.find({})
            .sort({ date: -1 })
            .limit(7)
            .lean()
            .exec();

        // Aggregate lifetime
        const totals = await ZapiyaDailyMetric.aggregate([
            {
                $group: {
                    _id: null,
                    totalViews: { $sum: "$pageViews" },
                    totalDownloads: { $sum: "$pdfDownloads" },
                    totalEdits: { $sum: "$edits" },
                },
            },
        ]);

        const summary = totals[0] || { totalViews: 0, totalDownloads: 0, totalEdits: 0 };

        // Fetch all metric records to compile lifetime breakdowns (referrers, devices, pages, templates)
        const allMetrics = await ZapiyaDailyMetric.find({}).lean().exec();

        const breakdown = {
            devices: { desktop: 0, mobile: 0, tablet: 0 },
            referrers: {},
            pages: {},
            templates: {},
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
            if (doc.templates) {
                for (const [key, val] of Object.entries(doc.templates)) {
                    if (key === "unknown") continue;
                    const count = typeof val === "number" ? val : 0;
                    breakdown.templates[key] = (breakdown.templates[key] || 0) + count;
                }
            }
        }

        return NextResponse.json(
            {
                success: true,
                product: "Zapiya ATS Resume Builder",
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
