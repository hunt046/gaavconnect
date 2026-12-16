import { connectDB } from "@/lib/db";
import ResearchSource from "@/models/ResearchSource";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { isSafeHttpUrl } from "@/lib/leads/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  await connectDB();
  const sources = await ResearchSource.find().sort({ createdAt: -1 }).lean();
  return apiSuccess({ items: sources });
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) return apiError("Source name is required", 400);
    if (!isSafeHttpUrl(body.baseUrl)) return apiError("Invalid base URL", 400);

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const source = await ResearchSource.create({
      name,
      slug,
      category: body.category || "Manual / Direct",
      baseUrl: String(body.baseUrl || "").trim(),
      enabled: body.enabled !== false,
      rateLimitPerMin: Math.max(1, Number(body.rateLimitPerMin) || 10),
    });

    return apiSuccess({ source }, 201);
  } catch (error) {
    console.error("[ADMIN LEAD SOURCES POST]", error);
    return apiError(error.message || "Failed to create source", 500);
  }
}

export async function PATCH(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const body = await request.json();
    const { id, enabled } = body;
    if (!id) return apiError("Source ID is required", 400);
    const updated = await ResearchSource.findByIdAndUpdate(
      id,
      { enabled: Boolean(enabled) },
      { new: true }
    ).lean();
    if (!updated) return apiError("Source not found", 404);
    return apiSuccess({ source: updated });
  } catch (error) {
    return apiError("Failed to update source", 500);
  }
}
