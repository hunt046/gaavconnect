import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import {
    getPlatformMetrics,
    updatePlatformMetricsConfig,
    syncRealMetricsFromEvents,
} from "@/lib/metrics/platform-metrics";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
    const { response } = await requireAdmin();
    if (response) return response;

    try {
        const metrics = await getPlatformMetrics();
        return apiSuccess({ data: metrics });
    } catch (error) {
        console.error("[ADMIN METRICS] Failed to fetch metrics:", error.message);
        return apiError("Failed to fetch platform metrics.", 500);
    }
}

export async function POST(request) {
    const { response } = await requireAdmin();
    if (response) return response;

    try {
        const body = await request.json();

        if (body.action === "sync") {
            const updated = await syncRealMetricsFromEvents();
            return apiSuccess({
                data: updated,
                message: "Real metrics synchronized successfully from live event records.",
            });
        }

        const updated = await updatePlatformMetricsConfig({
            mode: body.mode,
            baselineViews: body.baselineViews !== undefined ? Number(body.baselineViews) : undefined,
            baselineSearches: body.baselineSearches !== undefined ? Number(body.baselineSearches) : undefined,
            baselineInquiries: body.baselineInquiries !== undefined ? Number(body.baselineInquiries) : undefined,
            isVisible: typeof body.isVisible === "boolean" ? body.isVisible : undefined,
        });

        return apiSuccess({
            data: updated,
            message: "Platform metrics configuration updated and cache purged successfully.",
        });
    } catch (error) {
        console.error("[ADMIN METRICS] Failed to update metrics config:", error.message);
        return apiError("Failed to update platform metrics.", 500);
    }
}
