import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import BusinessSubmission from "@/models/BusinessSubmission";
import Category from "@/models/Category";
import Location from "@/models/Location";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        await connectDB();
        const { searchParams } = new URL(request.url);
        const q = (searchParams.get("q") || "").trim();
        const locationFilter = (searchParams.get("location") || "").trim();

        // 1. Calculate Aggregate Financial Stats
        const [revenueAgg] = await Business.aggregate([
            {
                $match: {
                    "membership.status": "paid",
                },
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: { $ifNull: ["$membership.amount", 0] } },
                    totalPaid: { $sum: 1 },
                },
            },
        ]);

        const totalRevenue = revenueAgg?.totalRevenue || 0;
        const totalPaid = revenueAgg?.totalPaid || 0;
        const targetGoal = 100;
        const progressPercentage = Math.min(100, Math.round((totalPaid / targetGoal) * 100));
        const remainingToGoal = Math.max(0, targetGoal - totalPaid);
        const averageRevenue = totalPaid > 0 ? Math.round(totalRevenue / totalPaid) : 0;

        const totalBusinesses = await Business.countDocuments({ status: { $ne: "archived" } });
        const unpaidBusinesses = Math.max(0, totalBusinesses - totalPaid);

        // 2. Query Paid Members List
        const query = {
            "membership.status": "paid",
        };

        if (q) {
            const safeSearch = new RegExp(escapeRegex(q), "i");
            query.$or = [
                { name: safeSearch },
                { slug: safeSearch },
                { "contact.phone": safeSearch },
                { "address.city": safeSearch },
                { "address.area": safeSearch },
            ];
        }

        if (locationFilter && mongoose.isValidObjectId(locationFilter)) {
            query.location = locationFilter;
        }

        const items = await Business.find(query)
            .select("name slug tagline contact address category location coverImage logo membership verificationStatus status createdAt")
            .populate("category", "name slug")
            .populate("location", "name slug")
            .sort({ "membership.paidAt": -1, createdAt: -1 })
            .lean()
            .exec();

        // 3. Quick lookup list of unpaid businesses for the "Quick Add Paid Member" picker
        const unpaidEligible = await Business.find({
            "membership.status": { $ne: "paid" },
            status: { $ne: "archived" },
        })
            .select("name slug contact.phone address.city location category")
            .populate("category", "name")
            .populate("location", "name")
            .sort({ name: 1 })
            .limit(150)
            .lean()
            .exec();

        const [unpaidCheckoutLeads, unpaidCheckoutCount] = await Promise.all([
            BusinessSubmission.find({
                paymentStatus: { $in: ["pending_payment", "failed"] },
                status: { $ne: "rejected" },
            })
                .select("businessName contactName phone whatsapp email locationName categoryName planLabel amountPaise paymentStatus razorpayOrderId createdAt")
                .sort({ createdAt: -1 })
                .limit(25)
                .lean()
                .exec(),
            BusinessSubmission.countDocuments({
                paymentStatus: { $in: ["pending_payment", "failed"] },
                status: { $ne: "rejected" },
            }),
        ]);

        return apiSuccess({
            stats: {
                totalRevenue,
                totalPaid,
                targetGoal,
                progressPercentage,
                remainingToGoal,
                averageRevenue,
                totalBusinesses,
                unpaidBusinesses,
                unpaidCheckoutCount,
            },
            items,
            unpaidEligible,
            unpaidCheckoutLeads,
        });
    } catch (error) {
        console.error("[PAID_MEMBERS] Fetch failed:", error.message);
        return apiError("Failed to retrieve paid members data.", 500);
    }
}
