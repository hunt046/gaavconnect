import { connectDB } from "@/lib/db";
import Lead from "@/models/Lead";
import LeadActivity from "@/models/LeadActivity";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { isSafeHttpUrl } from "@/lib/leads/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const { id } = await params;
    const [lead, activities] = await Promise.all([
      Lead.findById(id).lean(),
      LeadActivity.find({ leadId: id }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);
    if (!lead) return apiError("Lead not found", 404);
    return apiSuccess({ lead, activities });
  } catch (error) {
    console.error("[ADMIN LEAD DETAIL GET]", error);
    return apiError("Failed to load lead", 500);
  }
}

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const { id } = await params;
    const existing = await Lead.findById(id);
    if (!existing) return apiError("Lead not found", 404);

    const body = await request.json();
    if (!isSafeHttpUrl(body.websiteUrl) || !isSafeHttpUrl(body.sourceUrl)) {
      return apiError("Invalid URL", 400);
    }

    const actor = auth.user?.email || "admin";
    const logs = [];

    if (body.leadStatus && body.leadStatus !== existing.leadStatus) {
      logs.push({
        leadId: existing._id,
        action: "status_change",
        summary: `Status changed from ${existing.leadStatus} to ${body.leadStatus}`,
        actor,
      });
      existing.leadStatus = body.leadStatus;
    }

    if (body.verificationStatus && body.verificationStatus !== existing.verificationStatus) {
      logs.push({
        leadId: existing._id,
        action: "verification_change",
        summary: `Verification changed from ${existing.verificationStatus} to ${body.verificationStatus}`,
        actor,
      });
      existing.verificationStatus = body.verificationStatus;
      existing.lastVerifiedAt = new Date();
    }

    if (body.nextFollowUpDate !== undefined) {
      existing.nextFollowUpDate = body.nextFollowUpDate ? new Date(body.nextFollowUpDate) : null;
      if (body.nextFollowUpDate) {
        logs.push({
          leadId: existing._id,
          action: "follow_up_scheduled",
          summary: `Follow-up scheduled for ${new Date(body.nextFollowUpDate).toLocaleDateString("en-IN")}`,
          actor,
        });
      }
    }

    const editableFields = [
      "personName",
      "businessName",
      "businessCategory",
      "phone",
      "email",
      "websiteUrl",
      "city",
      "state",
      "country",
      "locality",
      "requiredService",
      "requirementDescription",
      "internalNotes",
      "outreachDraft",
      "assignedAdmin",
    ];
    for (const field of editableFields) {
      if (body[field] !== undefined) {
        existing[field] = String(body[field] || "").trim();
      }
    }

    await existing.save();

    if (logs.length === 0) {
      logs.push({
        leadId: existing._id,
        action: "updated",
        summary: "Lead details updated",
        actor,
      });
    }
    await LeadActivity.insertMany(logs);

    const activities = await LeadActivity.find({ leadId: id }).sort({ createdAt: -1 }).limit(50).lean();
    return apiSuccess({ lead: existing.toObject(), activities });
  } catch (error) {
    console.error("[ADMIN LEAD PATCH]", error);
    return apiError("Failed to update lead", 500);
  }
}

export async function DELETE(_request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const { id } = await params;
    const deleted = await Lead.findByIdAndDelete(id);
    if (!deleted) return apiError("Lead not found", 404);
    await LeadActivity.deleteMany({ leadId: id });
    return apiSuccess({ deleted: true });
  } catch (error) {
    console.error("[ADMIN LEAD DELETE]", error);
    return apiError("Failed to delete lead", 500);
  }
}
