import { connectDB } from "@/lib/db";
import ResearchHistory from "@/models/ResearchHistory";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { runFreePublicDiscovery } from "@/lib/leads/adapters";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const body = await request.json();
    const targetCity = String(body.targetCity || "Nashik").trim();
    const targetState = String(body.targetState || "Maharashtra").trim();
    const targetCountry = String(body.targetCountry || "India").trim();
    const selectedServices = Array.isArray(body.selectedServices) ? body.selectedServices : [];
    const searchKeywords = Array.isArray(body.searchKeywords) ? body.searchKeywords : [];
    const maxResults = Math.min(30, Math.max(1, Number(body.maxResults) || 15));
    const minScore = Math.max(0, Math.min(100, Number(body.minScore) || 0));

    const startedAt = new Date();
    const discovery = await runFreePublicDiscovery({
      targetCity,
      targetState,
      selectedServices,
      searchKeywords,
      maxResults,
      minScore,
    });

    const status =
      discovery.failedSources.length > 0 && discovery.previewLeads.length === 0
        ? "Partially Completed"
        : "Completed";

    const researchId = `RES-${Date.now().toString(36).toUpperCase()}`;
    const run = await ResearchHistory.create({
      researchId,
      targetCity,
      targetState,
      targetCountry,
      selectedServices,
      searchKeywords,
      sourcesChecked: discovery.sourcesChecked,
      leadsDiscovered: discovery.leadsDiscovered,
      leadsAccepted: 0,
      duplicateRecords: discovery.duplicateRecords,
      failedSources: discovery.failedSources,
      startedAt,
      completedAt: new Date(),
      status,
      aiRequests: 0,
      tokenConsumption: 0,
      estimatedApiCostInr: 0,
      triggeredBy: auth.user?.email || "admin",
    });

    return apiSuccess({
      run,
      previewLeads: discovery.previewLeads,
      sourcesChecked: discovery.sourcesChecked,
      failedSources: discovery.failedSources,
    });
  } catch (error) {
    console.error("[ADMIN LEADS RESEARCH POST]", error);
    return apiError("Failed to run public-source research", 500);
  }
}
