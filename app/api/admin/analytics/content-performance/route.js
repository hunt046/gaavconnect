import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { resolveDateRange, getContentPerformanceMetrics } from "@/lib/analytics/aggregate";
import { getOrSetCache, CACHE_TTL } from "@/lib/cache/redis";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request) {
    const { user, response } = await requireAdmin();
    if (response) return response;

    try {
        const { searchParams } = new URL(request.url);
        const range = searchParams.get("range") || "7d";
        const customStart = searchParams.get("startDate");
        const customEnd = searchParams.get("endDate");

        const cacheKey = `admin:analytics:content-performance:${range}:${customStart || ""}:${customEnd || ""}`;

        const { data } = await getOrSetCache(cacheKey, CACHE_TTL.STATS, async () => {
            const dateRange = resolveDateRange(range, customStart, customEnd);
            const performance = await getContentPerformanceMetrics(dateRange);

            return {
                range: dateRange.range,
                startDate: dateRange.startDate.toISOString(),
                endDate: dateRange.endDate.toISOString(),
                ...performance,
            };
        });

        return apiSuccess(data);
    } catch (error) {
        console.error("[ANALYTICS] Content performance fetch failed:", error.message);
        return apiError("Failed to fetch content performance metrics.", 500);
    }
}
