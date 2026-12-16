import { connectDB } from "@/lib/db";
import Lead from "@/models/Lead";
import LeadActivity from "@/models/LeadActivity";
import ResearchHistory from "@/models/ResearchHistory";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();

    const [
      totalLeads,
      statusGroups,
      qualityGroups,
      verificationGroups,
      duplicateCount,
      cityGroups,
      serviceGroups,
      sourceGroups,
      recentLeads,
      recentResearch,
      recentActivities,
    ] = await Promise.all([
      Lead.countDocuments(),
      Lead.aggregate([{ $group: { _id: "$leadStatus", count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: "$leadQuality", count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: "$verificationStatus", count: { $sum: 1 } } }]),
      Lead.countDocuments({ isDuplicate: true }),
      Lead.aggregate([
        { $group: { _id: "$city", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Lead.aggregate([
        { $group: { _id: "$requiredService", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Lead.aggregate([
        { $group: { _id: "$sourcePlatform", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Lead.find().sort({ createdAt: -1 }).limit(6).lean(),
      ResearchHistory.find().sort({ createdAt: -1 }).limit(5).lean(),
      LeadActivity.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    const toMap = (arr) =>
      arr.reduce((acc, cur) => {
        acc[cur._id || "Unknown"] = cur.count;
        return acc;
      }, {});

    const byStatus = toMap(statusGroups);
    const byQuality = toMap(qualityGroups);
    const byVerification = toMap(verificationGroups);

    const converted = byStatus["Converted"] || 0;
    const conversionRate = totalLeads > 0 ? Number(((converted / totalLeads) * 100).toFixed(1)) : 0;

    return apiSuccess({
      kpis: {
        totalLeads,
        newLeads: byStatus["New"] || 0,
        hotLeads: byQuality["Hot"] || 0,
        warmLeads: byQuality["Warm"] || 0,
        coldLeads: byQuality["Cold"] || 0,
        verifiedLeads: totalLeads - (byVerification["Unverified"] || 0),
        unverifiedLeads: byVerification["Unverified"] || 0,
        contactedLeads: byStatus["Contacted"] || 0,
        interestedLeads: byStatus["Interested"] || 0,
        followUpRequired: byStatus["Follow-up Required"] || 0,
        convertedLeads: converted,
        rejectedLeads: byStatus["Rejected"] || 0,
        duplicateLeads: duplicateCount,
        conversionRate,
      },
      distributions: {
        cities: cityGroups.map((c) => ({ name: c._id || "Unknown", count: c.count })),
        services: serviceGroups.map((s) => ({ name: s._id || "Unknown", count: s.count })),
        sources: sourceGroups.map((s) => ({ name: s._id || "Unknown", count: s.count })),
      },
      recentLeads,
      recentResearch,
      recentActivities,
    });
  } catch (error) {
    console.error("[ADMIN LEADS OVERVIEW]", error);
    return apiError("Failed to load lead overview", 500);
  }
}
