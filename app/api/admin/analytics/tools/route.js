import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db";
import ToolDailyMetric from "@/models/ToolDailyMetric";
import ToolUsageEvent from "@/models/ToolUsageEvent";
import { getOrSetCache, CACHE_TTL } from "@/lib/cache/redis";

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

        const cacheKey = `admin:analytics:tools:${toolId}:${range}`;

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

            const dailyRecords = await ToolDailyMetric.find(query)
                .sort({ date: 1 })
                .lean()
                .exec();

            // Aggregated KPI Totals
            let totalViews = 0;
            let totalOperations = 0;
            let totalDownloads = 0;
            let totalBytesSaved = 0;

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
                const views = Number(rec.pageViews || 0);
                const ops = Number(rec.totalOperations || 0);
                const dl = Number(rec.totalDownloads || 0);
                const saved = Number(rec.totalBytesSaved || 0);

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

            // 2. Fetch Recent Live Events
            const eventQuery = {};
            if (toolId !== "all") {
                eventQuery.toolId = toolId;
            }

            const recentEvents = await ToolUsageEvent.find(eventQuery)
                .sort({ timestamp: -1 })
                .limit(25)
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
                currentMeta,
                summary: {
                    totalViews,
                    totalOperations,
                    totalDownloads,
                    totalBytesSaved,
                    conversionRate: `${conversionRate}%`,
                },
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
