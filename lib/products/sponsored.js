import { connectDB } from "@/lib/db";
import AffiliateProduct from "@/models/AffiliateProduct";

/**
 * Fetch active sponsored products for a given placement.
 * Matches specific placement as well as 'all' fallback.
 */
export async function getSponsoredProducts({ placement = "all", limit = 6 } = {}) {
    try {
        await connectDB();
        const query = { status: "active" };

        if (placement && placement !== "all") {
            query.placement = { $in: [placement, "all"] };
        }

        const items = await AffiliateProduct.find(query)
            .sort({ priority: -1, createdAt: -1 })
            .limit(limit)
            .lean()
            .exec();

        return items.map((item) => ({
            _id: item._id.toString(),
            title: item.title,
            tagline: item.tagline || "",
            description: item.description || "",
            price: item.price,
            originalPrice: item.originalPrice || null,
            badge: item.badge || "Verified Pick",
            affiliateUrl: item.affiliateUrl,
            image: {
                url: item.image?.url || "",
                alt: item.image?.alt || item.title,
            },
            placement: item.placement,
            category: item.category,
            clicks: item.clicks || 0,
        }));
    } catch (error) {
        console.error("[SPONSORED PRODUCTS] Failed to fetch products:", error.message);
        return [];
    }
}

