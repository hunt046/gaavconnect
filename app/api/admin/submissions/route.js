import { z } from "zod";

import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import BusinessSubmission from "@/models/BusinessSubmission";
import Category from "@/models/Category";
import Location from "@/models/Location";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const statuses = ["pending", "reviewing", "approved", "rejected"];
const paymentStatuses = ["paid", "unpaid", "pending_payment", "failed", "not_required"];
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        const { searchParams } = new URL(request.url);
        const page = Number(searchParams.get("page") || 1);
        const limit = Number(searchParams.get("limit") || 20);
        const status = searchParams.get("status") || "";
        const paymentStatus = searchParams.get("paymentStatus") || "";
        const q = (searchParams.get("q") || "").trim();

        if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
            return apiError("Invalid pagination parameters.", 400);
        }
        if (status && !statuses.includes(status)) return apiError("Invalid submission status filter.", 400);
        if (paymentStatus && !paymentStatuses.includes(paymentStatus)) {
            return apiError("Invalid payment status filter.", 400);
        }
        if (q.length > 100) return apiError("Search query is too long.", 400);

        await connectDB();
        const filter = {};
        if (status) filter.status = status;
        if (paymentStatus === "unpaid") {
            filter.paymentStatus = { $in: ["pending_payment", "failed"] };
        } else if (paymentStatus) {
            filter.paymentStatus = paymentStatus;
        }
        if (q) {
            const safe = new RegExp(escapeRegex(q), "i");
            filter.$or = [
                { businessName: safe },
                { contactName: safe },
                { email: safe },
                { phone: safe },
                { locationName: safe },
                { categoryName: safe },
                { razorpayOrderId: safe },
                { razorpayPaymentId: safe },
            ];
        }

        const skip = (page - 1) * limit;
        const [items, total, counts, paymentCounts] = await Promise.all([
            BusinessSubmission.find(filter)
                .select("-__v")
                .populate("business", "name slug status")
                .populate("category", "name slug")
                .populate("location", "name slug type")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean()
                .exec(),
            BusinessSubmission.countDocuments(filter),
            BusinessSubmission.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),
            BusinessSubmission.aggregate([
                {
                    $group: {
                        _id: "$paymentStatus",
                        count: { $sum: 1 },
                        totalPaise: { $sum: { $ifNull: ["$amountPaise", 0] } },
                    },
                },
            ]),
        ]);

        const summary = { pending: 0, reviewing: 0, approved: 0, rejected: 0, total: 0 };
        for (const row of counts) {
            if (Object.hasOwn(summary, row._id)) summary[row._id] = row.count;
            summary.total += row.count;
        }

        const paymentSummary = {
            paid: 0,
            unpaid: 0,
            pendingPayment: 0,
            failed: 0,
            paidRevenueInr: 0,
        };
        for (const row of paymentCounts) {
            if (row._id === "paid") {
                paymentSummary.paid = row.count;
                paymentSummary.paidRevenueInr = Math.round((row.totalPaise || 0) / 100);
            } else if (row._id === "pending_payment") {
                paymentSummary.pendingPayment = row.count;
                paymentSummary.unpaid += row.count;
            } else if (row._id === "failed") {
                paymentSummary.failed = row.count;
                paymentSummary.unpaid += row.count;
            }
        }

        // Auto-detect ONLY exact business name match so different businesses sharing a phone number never mis-link
        for (const item of items) {
            if (!item.business && item.businessName) {
                const matched = await Business.findOne({
                    name: new RegExp(`^${escapeRegex(item.businessName.trim())}$`, "i"),
                })
                    .select("name slug status")
                    .lean();

                if (matched) {
                    item.business = matched;
                    BusinessSubmission.updateOne({ _id: item._id }, { $set: { business: matched._id } })
                        .exec()
                        .catch(() => {});
                }
            }
        }

        return apiSuccess({
            items,
            summary,
            paymentSummary,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        console.error("[ADMIN SUBMISSIONS] List failed:", error.message);
        return apiError("Unable to retrieve business submissions.", 500);
    }
}
