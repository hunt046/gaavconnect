import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import {
    getCacheStatus,
    invalidateAllCache,
    invalidateBusinessCache,
    invalidateCategoryCache,
    invalidateLocationCache,
    invalidatePromotionCache,
    invalidatePattern,
} from "@/lib/cache/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/admin/cache
 *
 * Inspect Redis connection status, telemetry metrics, and cached key counts.
 */
export async function GET() {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        const status = await getCacheStatus();
        return apiSuccess({ status });
    } catch (error) {
        console.error("[ADMIN CACHE] Failed to get cache status:", error.message);
        return apiError("Unable to retrieve cache status.", 500);
    }
}

/**
 * POST /api/admin/cache
 *
 * Perform on-demand cache flushing.
 * Target can be: 'all', 'businesses', 'categories', 'locations', 'promotions', 'geo'
 */
export async function POST(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const contentType = (request.headers.get("content-type") || "")
        .split(";")[0].trim().toLowerCase();
    if (contentType !== "application/json") {
        return apiError("Content-Type must be application/json.", 415);
    }

    const body = await request.json().catch(() => ({}));
    const target = typeof body?.target === "string" ? body.target.toLowerCase().trim() : "all";

    const allowedTargets = ["all", "businesses", "categories", "locations", "promotions", "geo"];
    if (!allowedTargets.includes(target)) {
        return apiError(`Invalid flush target. Allowed: ${allowedTargets.join(", ")}`, 400);
    }

    try {
        let deleted = 0;

        switch (target) {
            case "all":
                deleted = await invalidateAllCache();
                break;
            case "businesses":
                deleted = await invalidateBusinessCache();
                break;
            case "categories":
                deleted = await invalidateCategoryCache();
                break;
            case "locations":
                deleted = await invalidateLocationCache();
                break;
            case "promotions":
                deleted = await invalidatePromotionCache();
                break;
            case "geo":
                deleted = await invalidatePattern("geo:*");
                break;
        }

        const updatedStatus = await getCacheStatus();

        return apiSuccess({
            message: `Cache for target '${target}' successfully flushed (${deleted} keys removed).`,
            target,
            deletedKeys: deleted,
            cacheStatus: updatedStatus,
        });
    } catch (error) {
        console.error("[ADMIN CACHE] Flush operation failed:", error.message);
        return apiError("Cache flush failed.", 500);
    }
}
