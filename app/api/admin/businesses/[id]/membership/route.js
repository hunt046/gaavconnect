import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { invalidateBusinessCache } from "@/lib/cache/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const membershipSchema = z.object({
    status: z.enum(["unpaid", "paid", "expired"]),
    amount: z.number().min(0).max(1000000).optional().default(0),
    plan: z.string().trim().max(100).optional().default("Founding Member (1 Year)"),
    paymentMethod: z.string().trim().max(50).optional().default("UPI"),
    paidAt: z.string().datetime().optional().nullable(),
    expiresAt: z.string().datetime().optional().nullable(),
    notes: z.string().trim().max(1000).optional().default(""),
});

export async function PATCH(request, context) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        const { id } = await context.params;
        if (!mongoose.isValidObjectId(id)) {
            return apiError("Invalid business ID.", 400);
        }

        const body = await request.json().catch(() => null);
        if (!body) {
            return apiError("Invalid request body.", 400);
        }

        const parsed = membershipSchema.safeParse(body);
        if (!parsed.success) {
            return apiError(parsed.error.errors[0]?.message || "Invalid membership data.", 400);
        }

        const data = parsed.data;
        await connectDB();

        const business = await Business.findById(id);
        if (!business) {
            return apiError("Business not found.", 404);
        }

        const now = new Date();
        const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

        let finalPaidAt = null;
        let finalExpiresAt = null;

        if (data.status === "paid") {
            finalPaidAt = data.paidAt ? new Date(data.paidAt) : (business.membership?.paidAt || now);
            finalExpiresAt = data.expiresAt ? new Date(data.expiresAt) : (business.membership?.expiresAt || oneYearLater);
            // Paid members are automatically verified
            if (business.verificationStatus !== "verified") {
                business.verificationStatus = "verified";
            }
        } else if (data.status === "unpaid") {
            finalPaidAt = null;
            finalExpiresAt = null;
        } else if (data.status === "expired") {
            finalPaidAt = business.membership?.paidAt || now;
            finalExpiresAt = now;
        }

        const updateDoc = {
            membership: {
                status: data.status,
                amount: data.amount,
                paidAt: finalPaidAt,
                expiresAt: finalExpiresAt,
                plan: data.plan,
                paymentMethod: data.paymentMethod,
                notes: data.notes,
            },
            updatedBy: auth.user.id,
        };

        if (data.status === "paid") {
            updateDoc.verificationStatus = "verified";
        }

        const updatedBusiness = await Business.findByIdAndUpdate(
            id,
            { $set: updateDoc },
            { new: true }
        ).lean();

        if (!updatedBusiness) {
            return apiError("Business not found.", 404);
        }

        await invalidateBusinessCache(updatedBusiness.slug);

        return apiSuccess({
            message: data.status === "paid" ? "Business marked as Paid Member!" : "Membership status updated.",
            business: {
                _id: updatedBusiness._id,
                name: updatedBusiness.name,
                slug: updatedBusiness.slug,
                verificationStatus: updatedBusiness.verificationStatus,
                membership: updatedBusiness.membership,
            },
        });
    } catch (error) {
        console.error("[MEMBERSHIP] Update failed:", error.message);
        return apiError(error.message || "Failed to update membership status.", 500);
    }
}
