import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { resolveDateRange, getSourcesAndTech } from "@/lib/analytics/aggregate";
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

        const cacheKey = `admin:analytics:sources:${range}:${customStart || ""}:${customEnd || ""}`;

        const { data } = await getOrSetCache(cacheKey, CACHE_TTL.STATS, async () => {
            const dateRange = resolveDateRange(range, customStart, customEnd);
            const sourcesData = await getSourcesAndTech(dateRange);

            return {
                range: dateRange.range,
                startDate: dateRange.startDate.toISOString(),
                endDate: dateRange.endDate.toISOString(),
                ...sourcesData,
            };
        });

        return apiSuccess(data);
    } catch (error) {
        console.error("[ANALYTICS] Sources fetch failed:", error.message);
        return apiError("Failed to fetch traffic sources and technology.", 500);
    }
}
