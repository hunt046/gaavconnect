import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import ToolDailyMetric from "@/models/ToolDailyMetric";
import ToolUsageEvent from "@/models/ToolUsageEvent";
import { getClientIp, hashRateLimitKey } from "@/lib/auth/rate-limit-utils";
import { parseUserAgent } from "@/lib/analytics/user-agent";
import { TOOL_PRO_COOKIE_NAME, verifyToolProToken } from "@/lib/tools/pro-pass";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TOOL_NAMES = {
    "photo-resizer": "Govt Exam Photo & Signature Resizer",
    "image-compressor": "Target KB Image Compressor",
    "passport-photo": "Passport Photo Sheet Maker",
    pdf: "SafeDocs PDF Toolkit",
    "speed-test": "Wi-Fi & 5G Internet Speed Test",
    "id-card-combiner": "Aadhaar & ID Card Front & Back Combiner",
    "tools-hub": "Online Tools Directory",
};

const toolTrackSchema = z.object({
    toolId: z.string().max(50).default("pdf"),
    action: z.enum(["view", "operation", "download"]),
    toolType: z.string().max(50).default("all"),
    fileCount: z.number().int().min(0).max(100).default(1),
    inputBytes: z.number().min(0).default(0),
    outputBytes: z.number().min(0).default(0),
    savedBytes: z.number().min(0).default(0),
    sessionId: z.string().max(64).optional().default(""),
    proToken: z.string().max(300).optional().default(""),
});

function getTodayDateString() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

export async function POST(request) {
    try {
        let rawBody;
        const contentType = request.headers.get("content-type") || "";

        if (contentType.includes("application/json") || contentType.includes("text/plain")) {
            const text = await request.text();
            if (!text) {
                return NextResponse.json({ error: "Empty payload" }, { status: 400 });
            }
            try {
                rawBody = JSON.parse(text);
            } catch {
                return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
            }
        } else {
            return NextResponse.json({ error: "Unsupported content type" }, { status: 415 });
        }

        const parseResult = toolTrackSchema.safeParse(rawBody);
        if (!parseResult.success) {
            return NextResponse.json({ error: "Validation failed" }, { status: 400 });
        }

        const data = parseResult.data;
        const clientIp = getClientIp(request) || "127.0.0.1";
        const userAgent = request.headers.get("user-agent") || "";
        const { deviceType } = parseUserAgent(userAgent);
        const visitorHash = hashRateLimitKey("tool-visitor", `${clientIp}|${userAgent.slice(0, 100)}`);
        const today = getTodayDateString();
        const toolName = TOOL_NAMES[data.toolId] || "Online Tool";

        const cookieProToken = request.cookies.get(TOOL_PRO_COOKIE_NAME)?.value || "";
        const headerProToken = request.headers.get("x-tool-pro-token") || "";
        const verifiedPro = verifyToolProToken(cookieProToken || headerProToken || data.proToken || "");
        const userTier = verifiedPro ? "paid" : "free";
        const proPassId = verifiedPro ? String(verifiedPro.passId || "").slice(0, 64) : "";

        await connectDB();

        // 1. Prepare atomic MongoDB $inc for daily aggregated counters
        const incFields = {};

        if (data.action === "view") {
            incFields.pageViews = 1;
            incFields[`tiers.${userTier}.pageViews`] = 1;
            if (deviceType && deviceType !== "unknown") {
                incFields[`devices.${deviceType}`] = 1;
            }
        } else if (data.action === "operation") {
            incFields.totalOperations = 1;
            incFields[`tiers.${userTier}.totalOperations`] = 1;
            if (deviceType && deviceType !== "unknown") {
                incFields[`devices.${deviceType}`] = 1;
            }
            if (data.savedBytes > 0) {
                incFields.totalBytesSaved = data.savedBytes;
            }
            if (data.toolType && data.toolType !== "all") {
                incFields[`operations.${data.toolType}.count`] = 1;
                incFields[`operations.${data.toolType}.fileCount`] = data.fileCount || 1;
                if (data.savedBytes > 0) {
                    incFields[`operations.${data.toolType}.bytesSaved`] = data.savedBytes;
                }
            }
        } else if (data.action === "download") {
            incFields.totalDownloads = 1;
            incFields[`tiers.${userTier}.totalDownloads`] = 1;
            if (data.toolType && data.toolType !== "all") {
                incFields[`operations.${data.toolType}.downloads`] = 1;
            }
        }

        const updateDoc = {
            $set: { updatedAt: new Date(), toolName },
        };
        if (Object.keys(incFields).length > 0) {
            updateDoc.$inc = incFields;
        }

        await ToolDailyMetric.updateOne(
            { date: today, toolId: data.toolId },
            updateDoc,
            { upsert: true }
        );

        // 2. Insert lightweight event log (with 90-day TTL)
        await ToolUsageEvent.create({
            toolId: data.toolId,
            action: data.action,
            toolType: data.toolType,
            fileCount: data.fileCount,
            inputBytes: data.inputBytes,
            outputBytes: data.outputBytes,
            savedBytes: data.savedBytes,
            deviceType: deviceType || "unknown",
            visitorHash,
            sessionId: data.sessionId,
            userTier,
            proPassId,
            timestamp: new Date(),
        });

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (err) {
        console.error("[TOOL TRACK ERROR]", err);
        return NextResponse.json({ error: "Tracking error" }, { status: 500 });
    }
}
