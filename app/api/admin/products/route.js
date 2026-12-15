import { z } from "zod";
import { connectDB } from "@/lib/db";
import AffiliateProduct from "@/models/AffiliateProduct";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { affiliateProductSchema } from "@/lib/products/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const productSchema = affiliateProductSchema;

export async function GET(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        await connectDB();
        const { searchParams } = new URL(request.url);

        const search = searchParams.get("search")?.trim() || "";
        const placement = searchParams.get("placement")?.trim() || "";
        const status = searchParams.get("status")?.trim() || "";
        const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
        const skip = (page - 1) * limit;

        const filter = {};
        if (search) {
            const regex = new RegExp(escapeRegex(search), "i");
            filter.$or = [{ title: regex }, { tagline: regex }, { category: regex }];
        }
        if (placement && placement !== "all_placements") {
            filter.placement = placement;
        }
        if (status && ["active", "paused"].includes(status)) {
            filter.status = status;
        }

        const [items, total, stats] = await Promise.all([
            AffiliateProduct.find(filter)
                .sort({ priority: -1, createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean()
                .exec(),
            AffiliateProduct.countDocuments(filter),
            AffiliateProduct.aggregate([
                {
                    $group: {
                        _id: null,
                        totalActive: { $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } },
                        totalPaused: { $sum: { $cond: [{ $eq: ["$status", "paused"] }, 1, 0] } },
                        totalClicks: { $sum: "$clicks" },
                    },
                },
            ]),
        ]);

        const aggregated = stats[0] || { totalActive: 0, totalPaused: 0, totalClicks: 0 };

        return apiSuccess({
            items,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit) || 1,
            },
            stats: {
                totalActive: aggregated.totalActive,
                totalPaused: aggregated.totalPaused,
                totalClicks: aggregated.totalClicks,
            },
        });
    } catch (error) {
        console.error("[ADMIN PRODUCTS GET]", error);
        return apiError(error.message || "Failed to load products", 500);
    }
}

export async function POST(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        await connectDB();
        const body = await request.json();
        const parsed = productSchema.parse(body);

        const product = await AffiliateProduct.create({
            ...parsed,
            createdBy: auth.user?._id || null,
            updatedBy: auth.user?._id || null,
        });

        return apiSuccess({ product }, 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            const msg = error.issues?.[0]?.message || error.errors?.[0]?.message || "Invalid input data";
            return apiError(msg, 400);
        }
        console.error("[ADMIN PRODUCTS POST]", error);
        return apiError(error.message || "Failed to create product", 500);
    }
}
