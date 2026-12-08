import { z } from "zod";
import { connectDB } from "@/lib/db";
import Property from "@/models/Property";
import { apiError, apiSuccess } from "@/lib/api/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z
  .object({
    action: z.enum(["view", "whatsapp"]).default("view"),
  })
  .strict();

export async function POST(request, { params }) {
  try {
    const { slug } = await params;
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      return apiError("Invalid property slug.", 400);
    }

    let action = "view";
    try {
      const raw = await request.json();
      const parsed = bodySchema.safeParse(raw);
      if (parsed.success) action = parsed.data.action;
    } catch {
      // Allow empty body defaulting to view increment
    }

    await connectDB();
    const field = action === "whatsapp" ? "whatsappClicks" : "views";
    await Property.updateOne(
      { slug, status: { $ne: "draft" } },
      { $inc: { [field]: 1 } }
    );

    return apiSuccess({ tracked: field });
  } catch (error) {
    console.error("[PROPERTY TELEMETRY]", error.message);
    return apiError("Unable to track event.", 500);
  }
}
