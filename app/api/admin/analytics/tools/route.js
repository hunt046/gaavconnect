import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db";
import ToolDailyMetric from "@/models/ToolDailyMetric";
import ToolUsageEvent from "@/models/ToolUsageEvent";
import ToolProPass from "@/models/ToolProPass";
import { getOrSetCache, delCache, CACHE_TTL } from "@/lib/cache/redis";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const TOOLS_METADATA = {
    all: {
        id: "all",
        name: "All Free Online Tools Suite",
        shortTitle: "All Tools",
        icon: "⚡",
        tagline: "Comprehensive suite-wide metrics across all 4 free online tools",
        href: "/tools",
        color: "#059669",
    },
    "photo-resizer": {
        id: "photo-resizer",
        name: "Govt Exam Photo & Signature Resizer",
        shortTitle: "Photo & Sign Resizer",
        icon: "🪪",
        tagline: "MPSC, Police Bharti, SSC, UPSC & NEET (<50KB / <20KB)",
        href: "/tools/photo-resizer",
        color: "#059669",
    },
    "image-compressor": {
        id: "image-compressor",
        name: "Target KB Image Compressor",
        shortTitle: "Target KB Compressor",
        icon: "🗜️",
        tagline: "Compress JPG, PNG & WebP to exact 20KB, 50KB, 100KB, or 200KB",
        href: "/tools/image-compressor",
        color: "#2563eb",
    },
    "passport-photo": {
        id: "passport-photo",
        name: "Passport Photo Sheet Maker",
        shortTitle: "Passport Photo Maker",
        icon: "📸",
        tagline: "Printable 4×6 (8 photos) & A4 (16 photos) sheet maker",
        href: "/tools/passport-photo",
        color: "#d97706",
    },
    "id-card-combiner": {
        id: "id-card-combiner",
        name: "Aadhaar & ID Card Front & Back Combiner",
        shortTitle: "ID Card Combiner",
        icon: "🆔",
        tagline: "Combine Aadhaar / PAN front & back on A4 PDF or PVC CR80 card",
        href: "/tools/id-card-combiner",
        color: "#059669",
    },
    "speed-test": {
        id: "speed-test",
        name: "Wi-Fi & 5G Internet Speed Test",
        shortTitle: "5G Speed Test",
        icon: "📶",
        tagline: "Measure download Mbps, ping latency, and jitter live",
        href: "/tools/speed-test",
        color: "#2563eb",
    },
    pdf: {
        id: "pdf",
        name: "SafeDocs PDF Toolkit",
        shortTitle: "SafeDocs PDF",
        icon: "📄",
        tagline: "Merge PDFs, phone photos to A4 PDF & compress under 2MB",
        href: "/tools/pdf",
        color: "#047857",
    },
    "tools-hub": {
        id: "tools-hub",
        name: "Online Tools Directory Hub",
        shortTitle: "Tools Directory",
        icon: "🧰",
        tagline: "Free utilities landing page and tools navigation drawer",
        href: "/tools",
        color: "#6366f1",
    },
};

function getDateRangeFilter(range = "7d") {
    const now = new Date();
    let days = 7;
    if (range === "24h") days = 1;
    else if (range === "30d") days = 30;
    else if (range === "90d") days = 90;
    else if (range === "all") days = 365;

    const past = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const startDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(past);

    return { startDate, days };
}

export async function GET(request) {
    const { user, response } = await requireAdmin();
    if (response) return response;

    try {
        const { searchParams } = new URL(request.url);
        const range = searchParams.get("range") || "7d";
        const toolId = searchParams.get("toolId") || "all";
        const rawTier = (searchParams.get("tier") || "all").toLowerCase();
        const tier = ["all", "paid", "free"].includes(rawTier) ? rawTier : "all";
        const forceRefresh = searchParams.get("refresh") === "true";

        const cacheKey = `admin:analytics:tools:${toolId}:${range}:${tier}`;
        if (forceRefresh) {
            await delCache(cacheKey).catch(() => {});
        }

        const { data } = await getOrSetCache(cacheKey, CACHE_TTL.SHORT, async () => {
            await connectDB();

            const { startDate } = getDateRangeFilter(range);

            // 1. Build Query for Daily Metrics
            const query = {};
            if (toolId !== "all") {
                query.toolId = toolId;
            }
            if (range !== "all") {
                query.date = { $gte: startDate };
            }

            const [dailyRecords, activeProPasses] = await Promise.all([
                ToolDailyMetric.find(query).sort({ date: 1 }).lean().exec(),
                ToolProPass.countDocuments({
                    status: "active",
                    expiresAt: { $gt: new Date() },
                }).catch(() => 0),
            ]);

            // Aggregated KPI Totals (filtered by tier when tier != "all")
            let totalViews = 0;
            let totalOperations = 0;
            let totalDownloads = 0;
            let totalBytesSaved = 0;

            const tierSummary = {
                paid: { views: 0, operations: 0, downloads: 0 },
                free: { views: 0, operations: 0, downloads: 0 },
                activeProPasses: activeProPasses || 0,
            };

            const devices = {
                mobile: 0,
                desktop: 0,
                tablet: 0,
                unknown: 0,
            };

            // Daily trend aggregation map: { date => { views, operations, downloads } }
            const trendsMap = new Map();

            // Dynamic per-tool breakdown map
            const toolAggMap = {
                "photo-resizer": {
                    id: "photo-resizer",
                    name: "Govt Exam Photo & Signature Resizer",
                    shortTitle: "Photo & Sign Resizer",
                    icon: "🪪",
                    views: 0,
                    operations: 0,
                    downloads: 0,
                    bytesSaved: 0,
                    features: {},
                },
                "image-compressor": {
                    id: "image-compressor",
                    name: "Target KB Image Compressor",
                    shortTitle: "Target KB Compressor",
                    icon: "🗜️",
                    views: 0,
                    operations: 0,
                    downloads: 0,
                    bytesSaved: 0,
                    features: {},
                },
                "passport-photo": {
                    id: "passport-photo",
                    name: "Passport Photo Sheet Maker",
                    shortTitle: "Passport Photo Maker",
                    icon: "📸",
                    views: 0,
                    operations: 0,
                    downloads: 0,
                    bytesSaved: 0,
                    features: {},
                },
                pdf: {
                    id: "pdf",
                    name: "SafeDocs PDF Toolkit",
                    shortTitle: "SafeDocs PDF",
                    icon: "📄",
                    views: 0,
                    operations: 0,
                    downloads: 0,
                    bytesSaved: 0,
                    features: {},
                },
                "tools-hub": {
                    id: "tools-hub",
                    name: "Online Tools Directory Hub",
                    shortTitle: "Tools Directory",
                    icon: "🧰",
                    views: 0,
                    operations: 0,
                    downloads: 0,
                    bytesSaved: 0,
                    features: {},
                },
            };

            // Feature / sub-operation breakdown for specific tool views
            const operationsBreakdown = {};

            for (const rec of dailyRecords) {
                const recToolId = rec.toolId || "pdf";
                const rawViews = Number(rec.pageViews || 0);
                const rawOps = Number(rec.totalOperations || 0);
                const rawDl = Number(rec.totalDownloads || 0);
                const saved = Number(rec.totalBytesSaved || 0);

                const paidViews = Number(rec.tiers?.paid?.pageViews || 0);
                const paidOps = Number(rec.tiers?.paid?.totalOperations || 0);
                const paidDl = Number(rec.tiers?.paid?.totalDownloads || 0);

                const freeViews = Math.max(0, rawViews - paidViews);
                const freeOps = Math.max(0, rawOps - paidOps);
                const freeDl = Math.max(0, rawDl - paidDl);

                tierSummary.paid.views += paidViews;
                tierSummary.paid.operations += paidOps;
                tierSummary.paid.downloads += paidDl;
                tierSummary.free.views += freeViews;
                tierSummary.free.operations += freeOps;
                tierSummary.free.downloads += freeDl;

                const views = tier === "paid" ? paidViews : tier === "free" ? freeViews : rawViews;
                const ops = tier === "paid" ? paidOps : tier === "free" ? freeOps : rawOps;
                const dl = tier === "paid" ? paidDl : tier === "free" ? freeDl : rawDl;

                totalViews += views;
                totalOperations += ops;
                totalDownloads += dl;
                totalBytesSaved += saved;

                // Update per-tool summary
                if (!toolAggMap[recToolId]) {
                    toolAggMap[recToolId] = {
                        id: recToolId,
                        name: rec.toolName || recToolId,
                        shortTitle: recToolId,
                        icon: "🛠️",
                        views: 0,
                        operations: 0,
                        downloads: 0,
                        bytesSaved: 0,
                        features: {},
                    };
                }
                toolAggMap[recToolId].views += views;
                toolAggMap[recToolId].operations += ops;
                toolAggMap[recToolId].downloads += dl;
                toolAggMap[recToolId].bytesSaved += saved;

                // Merge dynamic sub-operations
                if (rec.operations && typeof rec.operations === "object") {
                    for (const [opKey, opVal] of Object.entries(rec.operations)) {
                        if (!opVal || typeof opVal !== "object") continue;

                        // Add to toolAggMap features
                        if (!toolAggMap[recToolId].features[opKey]) {
                            toolAggMap[recToolId].features[opKey] = {
                                count: 0,
                                fileCount: 0,
                                downloads: 0,
                                bytesSaved: 0,
                            };
                        }
                        toolAggMap[recToolId].features[opKey].count += Number(opVal.count || 0);
                        toolAggMap[recToolId].features[opKey].fileCount += Number(opVal.fileCount || 0);
                        toolAggMap[recToolId].features[opKey].downloads += Number(opVal.downloads || 0);
                        toolAggMap[recToolId].features[opKey].bytesSaved += Number(opVal.bytesSaved || 0);

                        // If single tool selected, populate operationsBreakdown
                        if (!operationsBreakdown[opKey]) {
                            operationsBreakdown[opKey] = {
                                count: 0,
                                fileCount: 0,
                                downloads: 0,
                                bytesSaved: 0,
                            };
                        }
                        operationsBreakdown[opKey].count += Number(opVal.count || 0);
                        operationsBreakdown[opKey].fileCount += Number(opVal.fileCount || 0);
                        operationsBreakdown[opKey].downloads += Number(opVal.downloads || 0);
                        operationsBreakdown[opKey].bytesSaved += Number(opVal.bytesSaved || 0);
                    }
                }

                // Devices
                devices.mobile += Number(rec.devices?.mobile || 0);
                devices.desktop += Number(rec.devices?.desktop || 0);
                devices.tablet += Number(rec.devices?.tablet || 0);
                devices.unknown += Number(rec.devices?.unknown || 0);

                // Daily trends
                const dateKey = rec.date;
                if (!trendsMap.has(dateKey)) {
                    trendsMap.set(dateKey, {
                        date: dateKey,
                        views: 0,
                        operations: 0,
                        downloads: 0,
                    });
                }
                const dayTrend = trendsMap.get(dateKey);
                dayTrend.views += views;
                dayTrend.operations += ops;
                dayTrend.downloads += dl;
            }

            const trends = Array.from(trendsMap.values()).sort((a, b) =>
                a.date.localeCompare(b.date)
            );

            // 2. Fetch Recent Live Events (with Paid vs Free filter)
            const eventQuery = {};
            if (toolId !== "all") {
                eventQuery.toolId = toolId;
            }
            if (tier === "paid") {
                eventQuery.userTier = "paid";
            } else if (tier === "free") {
                eventQuery.userTier = { $ne: "paid" };
            }

            const recentEvents = await ToolUsageEvent.find(eventQuery)
                .sort({ timestamp: -1 })
                .limit(50)
                .lean()
                .exec();

            const formattedRecent = recentEvents.map((evt) => {
                const meta = TOOLS_METADATA[evt.toolId] || {};
                return {
                    id: String(evt._id),
                    toolId: evt.toolId,
                    toolName: meta.shortTitle || meta.name || evt.toolId,
                    action: evt.action,
                    toolType: evt.toolType,
                    fileCount: evt.fileCount,
                    inputBytes: evt.inputBytes,
                    outputBytes: evt.outputBytes,
                    savedBytes: evt.savedBytes,
                    deviceType: evt.deviceType,
                    userTier: evt.userTier === "paid" ? "paid" : "free",
                    proPassId: evt.proPassId || "",
                    timestamp: evt.timestamp,
                };
            });

            // Device Percentages
            const totalDev = devices.mobile + devices.desktop + devices.tablet + devices.unknown;
            const devicePercentages = {
                mobile: totalDev > 0 ? Math.round((devices.mobile / totalDev) * 100) : 0,
                desktop: totalDev > 0 ? Math.round((devices.desktop / totalDev) * 100) : 0,
                tablet: totalDev > 0 ? Math.round((devices.tablet / totalDev) * 100) : 0,
            };

            // Conversion rate
            const conversionRate = totalOperations > 0
                ? Math.round((totalDownloads / totalOperations) * 100)
                : 0;

            // Per-tool comparative list with conversion rates
            const byToolList = Object.values(toolAggMap).map((t) => ({
                ...t,
                conversionRate: t.operations > 0
                    ? `${Math.round((t.downloads / t.operations) * 100)}%`
                    : "0%",
            }));

            // Backward compatibility for SafeDocs PDF tab if existing UI checks byTool
            const byToolCompat = {
                merge: operationsBreakdown.merge || { count: 0, fileCount: 0, downloads: 0 },
                img2pdf: operationsBreakdown.img2pdf || { count: 0, fileCount: 0, downloads: 0 },
                compress: operationsBreakdown.compress || { count: 0, fileCount: 0, bytesSaved: 0, downloads: 0 },
            };

            const currentMeta = TOOLS_METADATA[toolId] || TOOLS_METADATA.all;

            return {
                range,
                toolId,
                tier,
                currentMeta,
                summary: {
                    totalViews,
                    totalOperations,
                    totalDownloads,
                    totalBytesSaved,
                    conversionRate: `${conversionRate}%`,
                },
                tierSummary,
                byTool: byToolCompat,
                byToolList,
                operationsBreakdown,
                devices,
                devicePercentages,
                trends,
                recentActivity: formattedRecent,
            };
        });

        return apiSuccess({
            ...data,
            data,
        });
    } catch (error) {
        console.error("[ADMIN TOOL ANALYTICS] Failed:", error.message);
        return apiError("Failed to fetch tool analytics.", 500);
    }
}
