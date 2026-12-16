import { connectDB } from "@/lib/db";
import Lead from "@/models/Lead";
import LeadActivity from "@/models/LeadActivity";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { analyzeLeadWithSarvam } from "@/lib/leads/sarvam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const { id } = await params;
    const lead = await Lead.findById(id);
    if (!lead) return apiError("Lead not found", 404);

    const result = await analyzeLeadWithSarvam(lead.toObject());
    if (!result.ok) {
      return apiError(result.error, result.status || 500);
    }

    lead.aiSummary = result.summary;
    if (result.outreachDraft) {
      lead.outreachDraft = result.outreachDraft;
    }
    await lead.save();

    await LeadActivity.create({
      leadId: lead._id,
      action: "updated",
      summary: `AI summary generated via Sarvam (${result.inputTokens + result.outputTokens} tokens)`,
      actor: auth.user?.email || "admin",
    });

    const activities = await LeadActivity.find({ leadId: id }).sort({ createdAt: -1 }).limit(50).lean();
    return apiSuccess({ lead: lead.toObject(), activities });
  } catch (error) {
    console.error("[ADMIN LEAD ANALYZE POST]", error);
    return apiError("Failed to analyze lead", 500);
  }
}
