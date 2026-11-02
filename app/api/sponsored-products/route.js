import { getSponsoredProducts } from "@/lib/products/sponsored";
import { apiSuccess, apiError } from "@/lib/api/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const placement = searchParams.get("placement") || "all";
        const limit = Math.min(20, Math.max(1, parseInt(searchParams.get("limit") || "6", 10)));

        const products = await getSponsoredProducts({ placement, limit });
        return apiSuccess({ products });
    } catch (error) {
        return apiError("Unable to fetch recommendations", 500);
    }
}

