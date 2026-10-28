import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db";
import ToolDailyMetric from "@/models/ToolDailyMetric";
import ToolUsageEvent from "@/models/ToolUsageEvent";
import { getOrSetCache, CACHE_TTL } from "@/lib/cache/redis";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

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
        const toolId = searchParams.get("toolId") || "pdf";

        const cacheKey = `admin:analytics:tools:${toolId}:${range}`;

        const { data } = await getOrSetCache(cacheKey, CACHE_TTL.SHORT, async () => {
            await connectDB();

            const { startDate } = getDateRangeFilter(range);

            // Query daily metrics within range
            const query = { toolId };
            if (range !== "all") {
                query.date = { $gte: startDate };
            }

            const dailyRecords = await ToolDailyMetric.find(query)
                .sort({ date: 1 })
                .lean()
                .exec();

            // Calculate aggregate totals
            let totalViews = 0;
            let totalOperations = 0;
            let totalDownloads = 0;
            let totalBytesSaved = 0;

            const byTool = {
                merge: { count: 0, fileCount: 0, downloads: 0 },
                img2pdf: { count: 0, fileCount: 0, downloads: 0 },
                compress: { count: 0, fileCount: 0, bytesSaved: 0, downloads: 0 },
            };

            const devices = {
                mobile: 0,
                desktop: 0,
                tablet: 0,
                unknown: 0,
            };

            const trends = [];

            for (const rec of dailyRecords) {
                totalViews += Number(rec.pageViews || 0);
                totalOperations += Number(rec.totalOperations || 0);
                totalDownloads += Number(rec.totalDownloads || 0);
                totalBytesSaved += Number(rec.totalBytesSaved || 0);

                // Merge
                byTool.merge.count += Number(rec.operations?.merge?.count || 0);
                byTool.merge.fileCount += Number(rec.operations?.merge?.fileCount || 0);
                byTool.merge.downloads += Number(rec.operations?.merge?.downloads || 0);

                // Img2pdf
                byTool.img2pdf.count += Number(rec.operations?.img2pdf?.count || 0);
                byTool.img2pdf.fileCount += Number(rec.operations?.img2pdf?.fileCount || 0);
                byTool.img2pdf.downloads += Number(rec.operations?.img2pdf?.downloads || 0);

                // Compress
                byTool.compress.count += Number(rec.operations?.compress?.count || 0);
                byTool.compress.fileCount += Number(rec.operations?.compress?.fileCount || 0);
                byTool.compress.bytesSaved += Number(rec.operations?.compress?.bytesSaved || 0);
                byTool.compress.downloads += Number(rec.operations?.compress?.downloads || 0);

                // Devices
                devices.mobile += Number(rec.devices?.mobile || 0);
                devices.desktop += Number(rec.devices?.desktop || 0);
                devices.tablet += Number(rec.devices?.tablet || 0);
                devices.unknown += Number(rec.devices?.unknown || 0);

                trends.push({
                    date: rec.date,
                    views: Number(rec.pageViews || 0),
                    operations: Number(rec.totalOperations || 0),
                    downloads: Number(rec.totalDownloads || 0),
                });
            }

            // Fetch recent 20 live events
            const recentEvents = await ToolUsageEvent.find({ toolId })
                .sort({ timestamp: -1 })
                .limit(20)
                .lean()
                .exec();

            const formattedRecent = recentEvents.map((evt) => ({
                id: String(evt._id),
                action: evt.action,
                toolType: evt.toolType,
                fileCount: evt.fileCount,
                inputBytes: evt.inputBytes,
                outputBytes: evt.outputBytes,
                savedBytes: evt.savedBytes,
                deviceType: evt.deviceType,
                timestamp: evt.timestamp,
            }));

            const totalDev = devices.mobile + devices.desktop + devices.tablet + devices.unknown;
            const devicePercentages = {
                mobile: totalDev > 0 ? Math.round((devices.mobile / totalDev) * 100) : 0,
                desktop: totalDev > 0 ? Math.round((devices.desktop / totalDev) * 100) : 0,
                tablet: totalDev > 0 ? Math.round((devices.tablet / totalDev) * 100) : 0,
            };

            const conversionRate = totalOperations > 0
                ? Math.round((totalDownloads / totalOperations) * 100)
                : 0;

            return {
                range,
                toolId,
                summary: {
                    totalViews,
                    totalOperations,
                    totalDownloads,
                    totalBytesSaved,
                    conversionRate: `${conversionRate}%`,
                },
                byTool,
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
