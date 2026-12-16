import { connectDB } from "@/lib/db";
import Lead from "@/models/Lead";
import LeadActivity from "@/models/LeadActivity";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import {
  computeLeadScore,
  extractDomain,
  isSafeHttpUrl,
  normalizeEmail,
  normalizePhone,
} from "@/lib/leads/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeRegex(val) {
  return String(val || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const quality = searchParams.get("quality")?.trim() || "";
    const verification = searchParams.get("verification")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";
    const service = searchParams.get("service")?.trim() || "";
    const followUpOnly = searchParams.get("followUpOnly") === "1";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortDir = searchParams.get("sortDir") === "asc" ? 1 : -1;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { personName: rx },
        { businessName: rx },
        { phone: rx },
        { email: rx },
        { city: rx },
        { requiredService: rx },
        { requirementDescription: rx },
      ];
    }
    if (status && status !== "all") filter.leadStatus = status;
    if (quality && quality !== "all") filter.leadQuality = quality;
    if (verification && verification !== "all") filter.verificationStatus = verification;
    if (city && city !== "all") filter.city = new RegExp(`^${escapeRegex(city)}$`, "i");
    if (service && service !== "all") filter.requiredService = service;
    if (followUpOnly) {
      filter.$or = [
        { leadStatus: "Follow-up Required" },
        { nextFollowUpDate: { $ne: null } },
      ];
    }

    const allowedSort = new Set(["createdAt", "leadScore", "city", "nextFollowUpDate"]);
    const sortField = allowedSort.has(sortBy) ? sortBy : "createdAt";

    const [items, total] = await Promise.all([
      Lead.find(filter)
        .sort({ [sortField]: sortDir, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Lead.countDocuments(filter),
    ]);

    return apiSuccess({
      items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("[ADMIN LEADS GET]", error);
    return apiError("Failed to load leads", 500);
  }
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const body = await request.json();

    const requiredService = String(body.requiredService || "").trim();
    if (!requiredService) {
      return apiError("Required service is mandatory", 400);
    }

    if (!isSafeHttpUrl(body.websiteUrl) || !isSafeHttpUrl(body.sourceUrl)) {
      return apiError("Invalid or unsafe URL provided", 400);
    }

    const normalizedPhone = normalizePhone(body.phone);
    const normalizedEmail = normalizeEmail(body.email);
    const websiteDomain = extractDomain(body.websiteUrl);
    const sourceUrl = String(body.sourceUrl || "").trim();

    // Deterministic duplicate detection
    let duplicateOf = null;
    let duplicateMatchReason = "";
    const dupConditions = [];
    if (normalizedPhone) dupConditions.push({ normalizedPhone });
    if (normalizedEmail) dupConditions.push({ normalizedEmail });
    if (websiteDomain) dupConditions.push({ websiteDomain });
    if (sourceUrl) dupConditions.push({ sourceUrl });

    if (dupConditions.length > 0) {
      const existing = await Lead.findOne({ $or: dupConditions }).lean();
      if (existing) {
        duplicateOf = existing._id;
        if (normalizedPhone && existing.normalizedPhone === normalizedPhone) {
          duplicateMatchReason = "Matched normalized phone number";
        } else if (normalizedEmail && existing.normalizedEmail === normalizedEmail) {
          duplicateMatchReason = "Matched normalized email";
        } else if (websiteDomain && existing.websiteDomain === websiteDomain) {
          duplicateMatchReason = "Matched website domain";
        } else {
          duplicateMatchReason = "Matched source URL";
        }
      }
    }

    const scoring = computeLeadScore(body);

    const lead = await Lead.create({
      personName: String(body.personName || "").trim(),
      businessName: String(body.businessName || "").trim(),
      businessCategory: String(body.businessCategory || "").trim(),
      phone: String(body.phone || "").trim(),
      normalizedPhone,
      email: String(body.email || "").trim().toLowerCase(),
      normalizedEmail,
      websiteUrl: String(body.websiteUrl || "").trim(),
      websiteDomain,
      city: String(body.city || "Nashik").trim(),
      state: String(body.state || "Maharashtra").trim(),
      country: String(body.country || "India").trim(),
      locality: String(body.locality || "").trim(),
      requiredService,
      requirementDescription: String(body.requirementDescription || "").trim(),
      originalPostTitle: String(body.originalPostTitle || "").trim(),
      buyingIntentEvidence: String(body.buyingIntentEvidence || "").trim(),
      intentType: scoring.intentType,
      sourcePlatform: String(body.sourcePlatform || "Manual Entry").trim(),
      sourceUrl,
      sourcePublishedAt: body.sourcePublishedAt ? new Date(body.sourcePublishedAt) : null,
      leadScore: scoring.leadScore,
      leadQuality: scoring.leadQuality,
      dataConfidenceScore: scoring.dataConfidenceScore,
      scoringReasons: scoring.scoringReasons,
      internalNotes: String(body.internalNotes || "").trim(),
      assignedAdmin: auth.user?.email || "admin",
      isDuplicate: Boolean(duplicateOf),
      duplicateOf,
      duplicateMatchReason,
    });

    await LeadActivity.create({
      leadId: lead._id,
      action: duplicateOf ? "duplicate_flagged" : "created",
      summary: duplicateOf
        ? `Lead created and flagged as potential duplicate (${duplicateMatchReason})`
        : `Lead created with score ${scoring.leadScore}/100 (${scoring.leadQuality})`,
      actor: auth.user?.email || "admin",
    });

    return apiSuccess({ lead }, 201);
  } catch (error) {
    console.error("[ADMIN LEADS POST]", error);
    return apiError(error.message || "Failed to create lead", 500);
  }
}
