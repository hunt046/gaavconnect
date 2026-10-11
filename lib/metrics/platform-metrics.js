import { connectDB } from "@/lib/db";
import PlatformMetrics from "@/models/PlatformMetrics";
import Business from "@/models/Business";
import AnalyticsEvent from "@/models/AnalyticsEvent";
import { getCache, setCache, delCache } from "@/lib/cache/redis";

const CACHE_KEY = "stats:platform_lifetime_metrics";
const CACHE_TTL_SECONDS = 300; // 5 minutes cache in Redis

const DEFAULT_METRICS = {
    mode: "baseline_plus_real",
    baselineViews: 12500,
    realViews: 0,
    lifetimeViews: 12500,
    baselineSearches: 4200,
    realSearches: 0,
    lifetimeSearches: 4200,
    baselineInquiries: 850,
    realInquiries: 0,
    lifetimeInquiries: 850,
    publishedBusinesses: 150,
    isVisible: true,
};

/**
 * Retrieve lifetime platform metrics with Redis cache acceleration.
 */
export async function getPlatformMetrics() {
    try {
        const cached = await getCache(CACHE_KEY);
        if (cached && typeof cached === "object" && typeof cached.lifetimeViews === "number") {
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
                        mode: DEFAULT_METRICS.mode,
                        baselineViews: DEFAULT_METRICS.baselineViews,
                        realViews: 0,
                        baselineSearches: DEFAULT_METRICS.baselineSearches,
                        realSearches: 0,
                        baselineInquiries: DEFAULT_METRICS.baselineInquiries,
                        realInquiries: 0,
                        lifetimeViews: DEFAULT_METRICS.lifetimeViews,
                        lifetimeSearches: DEFAULT_METRICS.lifetimeSearches,
                        lifetimeInquiries: DEFAULT_METRICS.lifetimeInquiries,
                        isVisible: true,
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

        const publishedBusinesses = Math.max(publishedCount, 1);

        const mode = record?.mode || "baseline_plus_real";
        const realViews = Number(record?.realViews || 0);
        const baselineViews = Number(record?.baselineViews ?? DEFAULT_METRICS.baselineViews);

        const realSearches = Number(record?.realSearches || 0);
        const baselineSearches = Number(record?.baselineSearches ?? DEFAULT_METRICS.baselineSearches);

        const realInquiries = Number(record?.realInquiries || 0);
        const baselineInquiries = Number(record?.baselineInquiries ?? DEFAULT_METRICS.baselineInquiries);

        // Calculate displayed counts based on mode
        const lifetimeViews = mode === "pure_real" ? realViews : baselineViews + realViews;
        const lifetimeSearches = mode === "pure_real" ? realSearches : baselineSearches + realSearches;
        const lifetimeInquiries = mode === "pure_real" ? realInquiries : baselineInquiries + realInquiries;

        const result = {
            mode,
            lifetimeViews,
            lifetimeSearches,
            lifetimeInquiries,
            baselineViews,
            realViews,
            baselineSearches,
            realSearches,
            baselineInquiries,
            realInquiries,
            publishedBusinesses,
            isVisible: record?.isVisible !== false,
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
 * Atomically increment real lifetime metrics in MongoDB.
 * @param {"view" | "search" | "inquiry"} type
 * @param {number} amount
 */
export async function incrementPlatformMetric(type = "view", amount = 1) {
    if (amount <= 0) return;

    try {
        await connectDB();

        const realField =
            type === "view"
                ? "realViews"
                : type === "search"
                ? "realSearches"
                : type === "inquiry"
                ? "realInquiries"
                : "realViews";

        const legacyField =
            type === "view"
                ? "lifetimeViews"
                : type === "search"
                ? "lifetimeSearches"
                : type === "inquiry"
                ? "lifetimeInquiries"
                : "lifetimeViews";

        await PlatformMetrics.updateOne(
            { key: "global" },
            {
                $inc: {
                    [realField]: amount,
                    [legacyField]: amount,
                },
                $set: { lastUpdated: new Date() },
                $setOnInsert: {
                    key: "global",
                    mode: "baseline_plus_real",
                    isVisible: true,
                },
            },
            { upsert: true }
        );
    } catch (error) {
        console.error("[PLATFORM METRICS] Failed to increment metric:", error.message);
    }
}

/**
 * Update Admin Configurable Baseline & Display Modes.
 */
export async function updatePlatformMetricsConfig({
    mode,
    baselineViews,
    baselineSearches,
    baselineInquiries,
    isVisible,
}) {
    await connectDB();

    const updateFields = {
        lastUpdated: new Date(),
    };

    if (mode === "pure_real" || mode === "baseline_plus_real") {
        updateFields.mode = mode;
    }

    if (typeof baselineViews === "number" && !isNaN(baselineViews) && baselineViews >= 0) {
        updateFields.baselineViews = Math.floor(baselineViews);
    }

    if (typeof baselineSearches === "number" && !isNaN(baselineSearches) && baselineSearches >= 0) {
        updateFields.baselineSearches = Math.floor(baselineSearches);
    }

    if (typeof baselineInquiries === "number" && !isNaN(baselineInquiries) && baselineInquiries >= 0) {
        updateFields.baselineInquiries = Math.floor(baselineInquiries);
    }

    if (typeof isVisible === "boolean") {
        updateFields.isVisible = isVisible;
    }

    const updated = await PlatformMetrics.findOneAndUpdate(
        { key: "global" },
        { $set: updateFields },
        { upsert: true, new: true }
    )
        .lean()
        .exec();

    // Immediately purge Redis cache so homepage gets new configuration instantly
    await delCache(CACHE_KEY).catch(() => {});

    return getPlatformMetrics();
}

/**
 * Synchronize real metrics counter with actual AnalyticsEvent collection.
 */
export async function syncRealMetricsFromEvents() {
    await connectDB();

    const [viewCount, searchCount, inquiryCount] = await Promise.all([
        AnalyticsEvent.countDocuments({
            eventType: {
                $in: [
                    "page_view",
                    "session_start",
                    "business_view",
                    "category_view",
                    "location_view",
                    "guide_view",
                    "place_view",
                    "event_view",
                ],
            },
        }).exec(),
        AnalyticsEvent.countDocuments({
            eventType: "search",
        }).exec(),
        AnalyticsEvent.countDocuments({
            eventType: {
                $in: [
                    "phone_click",
                    "whatsapp_click",
                    "website_click",
                    "directions_click",
                    "cta_click",
                ],
            },
        }).exec(),
    ]);

    await PlatformMetrics.updateOne(
        { key: "global" },
        {
            $set: {
                realViews: viewCount,
                realSearches: searchCount,
                realInquiries: inquiryCount,
                lastUpdated: new Date(),
            },
        },
        { upsert: true }
    );

    await delCache(CACHE_KEY).catch(() => {});

    return getPlatformMetrics();
}
