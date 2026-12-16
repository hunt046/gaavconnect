import { connectDB } from "@/lib/db";
import ResearchHistory from "@/models/ResearchHistory";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  await connectDB();
  const items = await ResearchHistory.find().sort({ createdAt: -1 }).limit(50).lean();
  return apiSuccess({ items });
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const body = await request.json();
    const researchId = `RES-${Date.now().toString(36).toUpperCase()}`;

    // Phase 1: Records manual research configuration without calling any paid AI API
    const run = await ResearchHistory.create({
      researchId,
      targetCity: String(body.targetCity || "Nashik").trim(),
      targetState: String(body.targetState || "Maharashtra").trim(),
      targetCountry: String(body.targetCountry || "India").trim(),
      selectedServices: Array.isArray(body.selectedServices) ? body.selectedServices : [],
      searchKeywords: Array.isArray(body.searchKeywords) ? body.searchKeywords : [],
      sourcesChecked: Array.isArray(body.sourcesChecked) ? body.sourcesChecked : [],
      status: "Completed",
      startedAt: new Date(),
      completedAt: new Date(),
      aiRequests: 0,
      tokenConsumption: 0,
      estimatedApiCostInr: 0,
      triggeredBy: auth.user?.email || "admin",
    });

    return apiSuccess({ run }, 201);
  } catch (error) {
    console.error("[ADMIN RESEARCH HISTORY POST]", error);
    return apiError("Failed to log research run", 500);
  }
}
