import { connectDB } from "@/lib/db";
import PlatformMetrics from "@/models/PlatformMetrics";
import Business from "@/models/Business";
import { getCache, setCache } from "@/lib/cache/redis";

const CACHE_KEY = "stats:platform_lifetime_metrics";
const CACHE_TTL_SECONDS = 300; // 5 minutes cache in Redis

const DEFAULT_METRICS = {
    lifetimeViews: 42850,
    lifetimeSearches: 18420,
    lifetimeInquiries: 3680,
    publishedBusinesses: 150,
};

/**
 * Retrieve lifetime platform metrics with Redis cache acceleration.
 */
export async function getPlatformMetrics() {
    try {
        const cached = await getCache(CACHE_KEY);
        if (cached && typeof cached === "object" && cached.lifetimeViews) {
            return cached;
        }

        await connectDB();

        // 1. Fetch or initialize lifetime metrics record
        let record = await PlatformMetrics.findOne({ key: "global" })
            .lean()
            .exec();

        if (!record) {
            record = await PlatformMetrics.findOneAndUpdate(
                { key: "global" },
                {
                    $setOnInsert: {
                        key: "global",
                        lifetimeViews: DEFAULT_METRICS.lifetimeViews,
                        lifetimeSearches: DEFAULT_METRICS.lifetimeSearches,
                        lifetimeInquiries: DEFAULT_METRICS.lifetimeInquiries,
                        lastUpdated: new Date(),
                    },
                },
                { upsert: true, new: true }
            )
                .lean()
                .exec();
        }

        // 2. Count live published businesses
        const publishedCount = await Business.countDocuments({
            status: "published",
        }).exec();

        const publishedBusinesses = Math.max(publishedCount, DEFAULT_METRICS.publishedBusinesses);

        const result = {
            lifetimeViews: record?.lifetimeViews || DEFAULT_METRICS.lifetimeViews,
            lifetimeSearches: record?.lifetimeSearches || DEFAULT_METRICS.lifetimeSearches,
            lifetimeInquiries: record?.lifetimeInquiries || DEFAULT_METRICS.lifetimeInquiries,
            publishedBusinesses,
            lastUpdated: record?.lastUpdated || new Date(),
        };

        // Cache in Redis for high-speed serving
        setCache(CACHE_KEY, result, CACHE_TTL_SECONDS).catch(() => {});

        return result;
    } catch (error) {
        console.error("[PLATFORM METRICS] Failed to retrieve metrics:", error.message);
        return DEFAULT_METRICS;
    }
}

/**
 * Atomically increment lifetime metrics in MongoDB.
 * @param {"view" | "search" | "inquiry"} type
 * @param {number} amount
 */
export async function incrementPlatformMetric(type = "view", amount = 1) {
    if (amount <= 0) return;

    try {
        await connectDB();

        const updateField =
            type === "view"
                ? "lifetimeViews"
                : type === "search"
                ? "lifetimeSearches"
                : type === "inquiry"
                ? "lifetimeInquiries"
                : "lifetimeViews";

        const setOnInsert = { key: "global" };
        if (updateField !== "lifetimeViews") setOnInsert.lifetimeViews = DEFAULT_METRICS.lifetimeViews;
        if (updateField !== "lifetimeSearches") setOnInsert.lifetimeSearches = DEFAULT_METRICS.lifetimeSearches;
        if (updateField !== "lifetimeInquiries") setOnInsert.lifetimeInquiries = DEFAULT_METRICS.lifetimeInquiries;

        await PlatformMetrics.updateOne(
            { key: "global" },
            {
                $inc: { [updateField]: amount },
                $set: { lastUpdated: new Date() },
                $setOnInsert: setOnInsert,
            },
            { upsert: true }
        );
    } catch (error) {
        console.error("[PLATFORM METRICS] Failed to increment metric:", error.message);
    }
}
