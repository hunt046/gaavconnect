import { z } from "zod";
import { connectDB } from "@/lib/db";
import PromotionRequest from "@/models/PromotionRequest";
import Business from "@/models/Business";
import Category from "@/models/Category";
import Location from "@/models/Location";
import { expireOutdatedPromotions, syncPromotionToBusiness } from "@/lib/promotions/sync";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { invalidatePromotionCache, invalidateBusinessCache } from "@/lib/cache/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const statuses = ["pending", "reviewing", "active", "rejected", "paused", "completed"];
const hexId = z.string().regex(/^[a-f\d]{24}$/i);

const createPromotionSchema = z.object({
    businessId: hexId.optional().nullable(),
    businessName: z.string().trim().min(2).max(160).optional(),
    contactName: z.string().trim().max(120).optional(),
    email: z.string().trim().max(254).optional(),
    phone: z.string().trim().max(30).optional(),
    whatsapp: z.string().trim().max(30).optional(),
    plan: z.enum(["starter_7", "growth_14", "spotlight_30", "custom"]).default("growth_14"),
    promotionalHeadline: z.string().trim().max(200).optional(),
    sponsoredBadge: z.string().trim().max(50).default("✦ Sponsored"),
    preferredCta: z.enum(["call", "call_now", "whatsapp", "website", "directions", "details", "visit_us", "order_online"]).default("call_now"),
    priority: z.number().int().min(0).max(100).default(10),
    status: z.enum(["pending", "reviewing", "active", "paused"]).default("active"),
    durationDays: z.number().int().min(1).max(365).optional(),
    startDate: z.string().datetime().optional().nullable(),
    endDate: z.string().datetime().optional().nullable(),
    targetCategory: z.string().optional().nullable(),
    targetLocation: z.string().optional().nullable(),
    budget: z.string().trim().max(80).optional(),
    message: z.string().trim().max(3000).optional(),
    adminNotes: z.string().trim().max(3000).optional(),
}).strict();

export async function GET(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        const { searchParams } = new URL(request.url);
        const page = Number(searchParams.get("page") || 1);
        const limit = Number(searchParams.get("limit") || 20);
        const status = searchParams.get("status") || "";
        const q = (searchParams.get("q") || "").trim();

        if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
            return apiError("Invalid pagination parameters.", 400);
        }
        const allowedStatuses = [...statuses, "under_review", "reviewing_or_paused"];
        if (status && !allowedStatuses.includes(status)) return apiError("Invalid promotion status filter.", 400);

        await connectDB();
        await expireOutdatedPromotions();
        const filter = {};
        if (status === "reviewing" || status === "under_review" || status === "reviewing_or_paused") {
            // When filtering by Under Review, also show paused ads as requested
            filter.status = { $in: ["reviewing", "paused"] };
        } else if (status) {
            filter.status = status;
        }
        if (q) {
            const safe = new RegExp(escapeRegex(q), "i");
            filter.$or = [
                { businessName: safe },
                { contactName: safe },
                { email: safe },
                { phone: safe },
                { promotionalHeadline: safe },
                { targetCategoryName: safe },
                { targetLocationName: safe },
            ];
        }

        const skip = (page - 1) * limit;
        const [items, total, counts] = await Promise.all([
            PromotionRequest.find(filter)
                .select("-__v")
                .populate({
                    path: "business",
                    select: "name slug status isSponsored coverImage tagline category location",
                    populate: [
                        { path: "category", select: "name slug" },
                        { path: "location", select: "name slug type" },
                    ],
                })
                .populate("reviewedBy", "name email")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean()
                .exec(),
            PromotionRequest.countDocuments(filter),
            PromotionRequest.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),
        ]);

        const summary = { pending: 0, reviewing: 0, active: 0, rejected: 0, paused: 0, completed: 0, underReview: 0, total: 0 };
        for (const row of counts) {
            if (Object.hasOwn(summary, row._id)) summary[row._id] = row.count;
            summary.total += row.count;
        }
        // underReview includes both reviewing and paused
        summary.underReview = (summary.reviewing || 0) + (summary.paused || 0);

        // Auto-detect matching businesses if not explicitly linked
        for (const item of items) {
            if (!item.business && item.businessName) {
                const matched = await Business.findOne({
                    status: "published",
                    $or: [
                        { name: new RegExp(`^${escapeRegex(item.businessName)}$`, "i") },
                        ...(item.phone ? [{ "contact.phone": item.phone }] : []),
                        ...(item.email ? [{ "contact.email": item.email }] : []),
                    ],
                })
                    .select("name slug status isSponsored coverImage tagline category location")
                    .populate("category", "name slug")
                    .populate("location", "name slug type")
                    .lean();

                if (matched) {
                    item.business = matched;
                    PromotionRequest.updateOne({ _id: item._id }, { $set: { business: matched._id } })
                        .exec()
                        .catch(() => {});
                }
            }
        }

        // Resolve any targetCategory and targetLocation hex IDs into human-readable names
        const hexIdRegex = /^[a-f\d]{24}$/i;
        const catIdsToFetch = new Set();
        const locIdsToFetch = new Set();

        for (const item of items) {
            const rawCat = typeof item.targetCategory === "object" ? item.targetCategory?._id : item.targetCategory;
            const rawLoc = typeof item.targetLocation === "object" ? item.targetLocation?._id : item.targetLocation;

            if (rawCat && hexIdRegex.test(String(rawCat)) && (!item.targetCategoryName || hexIdRegex.test(item.targetCategoryName))) {
                catIdsToFetch.add(String(rawCat));
            }
            if (rawLoc && hexIdRegex.test(String(rawLoc)) && (!item.targetLocationName || hexIdRegex.test(item.targetLocationName))) {
                locIdsToFetch.add(String(rawLoc));
            }
        }

        const [extraCats, extraLocs] = await Promise.all([
            catIdsToFetch.size > 0 ? Category.find({ _id: { $in: Array.from(catIdsToFetch) } }).select("name slug").lean() : [],
            locIdsToFetch.size > 0 ? Location.find({ _id: { $in: Array.from(locIdsToFetch) } }).select("name slug type").lean() : [],
        ]);

        const catMap = new Map(extraCats.map((c) => [String(c._id), c]));
        const locMap = new Map(extraLocs.map((l) => [String(l._id), l]));

        for (const item of items) {
            const rawCat = typeof item.targetCategory === "object" ? item.targetCategory?._id : item.targetCategory;
            const rawLoc = typeof item.targetLocation === "object" ? item.targetLocation?._id : item.targetLocation;

            const resolvedCat = catMap.get(String(rawCat)) || item.business?.category;
            const resolvedLoc = locMap.get(String(rawLoc)) || item.business?.location;

            if (resolvedCat) {
                if (!item.targetCategoryName || hexIdRegex.test(item.targetCategoryName)) {
                    item.targetCategoryName = resolvedCat.name;
                }
                item.targetCategory = { _id: resolvedCat._id, name: resolvedCat.name, slug: resolvedCat.slug };
            }
            if (resolvedLoc) {
                if (!item.targetLocationName || hexIdRegex.test(item.targetLocationName)) {
                    item.targetLocationName = resolvedLoc.name;
                }
                item.targetLocation = { _id: resolvedLoc._id, name: resolvedLoc.name, slug: resolvedLoc.slug };
            }
        }

        return apiSuccess({
            items,
            summary,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        console.error("[ADMIN PROMOTIONS] List error:", error.message);
        return apiError("Unable to retrieve promotion requests.", 500);
    }
}

export async function POST(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const contentType = (request.headers.get("content-type") || "")
        .split(";")[0].trim().toLowerCase();
    if (contentType !== "application/json") {
        return apiError("Content-Type must be application/json.", 415);
    }

    const body = await request.json().catch(() => null);
    const parsed = createPromotionSchema.safeParse(body);
    if (!parsed.success) {
        return apiError("Invalid promotion payload.", 400, parsed.error.issues);
    }

    try {
        await connectDB();
        const data = parsed.data;

        let businessDoc = null;
        if (data.businessId) {
            businessDoc = await Business.findById(data.businessId)
                .populate("category", "name slug")
                .populate("location", "name slug")
                .exec();
            if (!businessDoc) {
                return apiError("Referenced business not found.", 404);
            }
        }

        const bName = (data.businessName || businessDoc?.name || "").trim();
        if (!bName) {
            return apiError("Business name is required.", 400);
        }

        const contactName = (data.contactName || businessDoc?.name || "Business Owner").trim();
        const email = (data.email || businessDoc?.contact?.email || "owner@gaavconnect.in").trim().toLowerCase();
        const phone = (data.phone || businessDoc?.contact?.phone || "9373545169").trim();
        const whatsapp = (data.whatsapp || businessDoc?.contact?.whatsapp || phone).trim();
        const headline = (data.promotionalHeadline || businessDoc?.sponsoredTagline || businessDoc?.tagline || "").trim();

        const catId = data.targetCategory || businessDoc?.category?._id || businessDoc?.category || null;
        let catName = businessDoc?.category?.name || "";
        const locId = data.targetLocation || businessDoc?.location?._id || businessDoc?.location || null;
        let locName = businessDoc?.location?.name || "";

        if (!catName && catId && hexIdRegex.test(String(catId))) {
            const cat = await Category.findById(catId).select("name").lean();
            if (cat) catName = cat.name;
        }
        if (!locName && locId && hexIdRegex.test(String(locId))) {
            const loc = await Location.findById(locId).select("name").lean();
            if (loc) locName = loc.name;
        }

        const now = new Date();
        const plan = data.plan || "growth_14";
        const days = data.durationDays || (
            plan === "starter_7" ? 7 :
            plan === "growth_14" ? 14 :
            plan === "spotlight_30" ? 30 : 14
        );

        const start = data.startDate ? new Date(data.startDate) : now;
        const end = data.endDate ? new Date(data.endDate) : new Date(start.getTime() + days * 86400000);

        const promo = new PromotionRequest({
            business: businessDoc ? businessDoc._id : null,
            businessName: bName,
            contactName: contactName || "Owner",
            email: email || "owner@gaavconnect.in",
            phone: phone || "9373545169",
            whatsapp,
            plan,
            promotionalHeadline: headline,
            targetCategory: catId,
            targetCategoryName: catName,
            targetLocation: locId,
            targetLocationName: locName,
            preferredCta: data.preferredCta || "call_now",
            budget: data.budget || "",
            message: data.message || "",
            status: data.status || "active",
            sponsoredBadge: data.sponsoredBadge || "✦ Sponsored",
            priority: data.priority ?? 10,
            startDate: data.status === "active" ? start : null,
            endDate: data.status === "active" ? end : null,
            adminNotes: data.adminNotes || "",
            reviewedBy: auth.user._id,
            reviewedAt: now,
        });

        await promo.save();

        if (promo.status === "active") {
            await syncPromotionToBusiness(promo, { previousBusinessId: null });
        }

        await Promise.all([
            invalidatePromotionCache(),
            invalidateBusinessCache(),
        ]);

        return apiSuccess(promo, 201, "Promotion created and synced successfully.");
    } catch (error) {
        console.error("[ADMIN PROMOTIONS] Create error:", error);
        return apiError(error.message || "Unable to create promotion.", 500);
    }
}
