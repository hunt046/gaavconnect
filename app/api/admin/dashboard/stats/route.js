import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import Category from "@/models/Category";
import Location from "@/models/Location";
import ContentItem from "@/models/ContentItem";
import BusinessSubmission from "@/models/BusinessSubmission";
import ToolDailyMetric from "@/models/ToolDailyMetric";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getOrSetCache, CACHE_TTL } from "@/lib/cache/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RECENT_BUSINESS_LIMIT = 5;

export async function GET() {
    try {
        const auth = await requireAdmin();
        if (auth.response) return auth.response;

        const { data } = await getOrSetCache("admin:dashboard:stats", CACHE_TTL.STATS, async () => {
            await connectDB();
            const [
                totalBusinesses,
                publishedBusinesses,
                draftBusinesses,
                archivedBusinesses,
                pendingVerificationBusinesses,
                totalCategories,
                activeCategories,
                inactiveCategories,
                totalLocations,
                activeLocations,
                inactiveLocations,
                totalPlaces,
                publishedPlaces,
                totalGuides,
                publishedGuides,
                totalEvents,
                publishedEvents,
                pendingSubmissions,
                recentBusinesses,
                toolAgg,
            ] = await Promise.all([
                Business.countDocuments({}),
                Business.countDocuments({ status: "published" }),
                Business.countDocuments({ status: "draft" }),
                Business.countDocuments({ status: "archived" }),
                Business.countDocuments({ verificationStatus: "pending" }),
                Category.countDocuments({}),
                Category.countDocuments({ status: "active" }),
                Category.countDocuments({ status: "inactive" }),
                Location.countDocuments({}),
                Location.countDocuments({ status: "active" }),
                Location.countDocuments({ status: "inactive" }),
                ContentItem.countDocuments({ kind: "place" }),
                ContentItem.countDocuments({ kind: "place", status: "published" }),
                ContentItem.countDocuments({ kind: "guide" }),
                ContentItem.countDocuments({ kind: "guide", status: "published" }),
                ContentItem.countDocuments({ kind: "event" }),
                ContentItem.countDocuments({ kind: "event", status: "published" }),
                BusinessSubmission.countDocuments({ status: "pending" }),
                Business.find({})
                    .select("name slug status businessType verificationStatus logo createdAt category location")
                    .populate("category", "name slug")
                    .populate("location", "name slug type")
                    .sort({ createdAt: -1, _id: -1 })
                    .limit(RECENT_BUSINESS_LIMIT)
                    .lean()
                    .exec(),
                ToolDailyMetric.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalViews: { $sum: "$pageViews" },
                            totalOperations: { $sum: "$totalOperations" },
                            totalDownloads: { $sum: "$totalDownloads" },
                        },
                    },
                ]),
            ]);

            const toolStats = toolAgg[0] || { totalViews: 0, totalOperations: 0, totalDownloads: 0 };

            return {
                stats: {
                    businesses: {
                        total: totalBusinesses,
                        published: publishedBusinesses,
                        drafts: draftBusinesses,
                        archived: archivedBusinesses,
                        pendingVerification: pendingVerificationBusinesses,
                    },
                    categories: {
                        total: totalCategories,
                        active: activeCategories,
                        inactive: inactiveCategories,
                    },
                    locations: {
                        total: totalLocations,
                        active: activeLocations,
                        inactive: inactiveLocations,
                    },
                    places: {
                        total: totalPlaces,
                        published: publishedPlaces,
                    },
                    guides: {
                        total: totalGuides,
                        published: publishedGuides,
                    },
                    events: {
                        total: totalEvents,
                        published: publishedEvents,
                    },
                    submissions: {
                        pending: pendingSubmissions,
                    },
                    tools: {
                        totalViews: toolStats.totalViews || 0,
                        totalOperations: toolStats.totalOperations || 0,
                        totalDownloads: toolStats.totalDownloads || 0,
                    },
                },
                recentBusinesses,
            };
        });

        return apiSuccess(data);
    } catch (error) {
        console.error("[ADMIN DASHBOARD] Stats failed:", error.message);
        return apiError("Unable to retrieve dashboard statistics.", 500);
    }
}
