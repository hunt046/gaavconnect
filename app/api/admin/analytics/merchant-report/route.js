import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { getMerchantReport } from "@/lib/analytics/aggregate";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request) {
    const { user, response } = await requireAdmin();
    if (response) return response;

    try {
        const { searchParams } = new URL(request.url);
        const slug = searchParams.get("slug");
        if (!slug) {
            return apiError("Missing required parameter 'slug'.", 400);
        }
        const range = searchParams.get("range") || "7d";
        const customStart = searchParams.get("startDate");
        const customEnd = searchParams.get("endDate");

        const report = await getMerchantReport({ slug, range, customStart, customEnd });
        return apiSuccess({ report, data: report, ...report });
    } catch (error) {
        console.error("[ANALYTICS] Merchant report generation failed:", error.message);
        return apiError(error.message || "Failed to generate merchant report.", 500);
    }
}
