import { revalidatePath } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Property from "@/models/Property";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { propertyCreateSchema } from "@/lib/properties/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function resolveUniqueSlug(baseSlug) {
  let candidate = baseSlug;
  let counter = 2;
  while (await Property.exists({ slug: candidate })) {
    candidate = `${baseSlug}-${counter}`.slice(0, 200);
    counter += 1;
  }
  return candidate;
}

export async function GET(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const microMarket = searchParams.get("microMarket")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "30", 10)));
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { title: regex },
        { locationText: regex },
        { village: regex },
        { specialFeature: regex },
        { expectedPrice: regex },
      ];
    }
    if (microMarket && microMarket !== "all") {
      filter.microMarket = microMarket;
    }
    if (status && ["published", "draft", "under_offer", "sold"].includes(status)) {
      filter.status = status;
    }

    const [items, total, statsRows] = await Promise.all([
      Property.find(filter)
        .sort({ isFeatured: -1, priority: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      Property.countDocuments(filter),
      Property.aggregate([
        {
          $group: {
            _id: null,
            totalPublished: { $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] } },
            totalDrafts: { $sum: { $cond: [{ $eq: ["$status", "draft"] }, 1, 0] } },
            totalClosed: { $sum: { $cond: [{ $in: ["$status", ["under_offer", "sold"]] }, 1, 0] } },
            totalViews: { $sum: "$views" },
            totalWhatsappClicks: { $sum: "$whatsappClicks" },
          },
        },
      ]),
    ]);

    const stats = statsRows[0] || {
      totalPublished: 0,
      totalDrafts: 0,
      totalClosed: 0,
      totalViews: 0,
      totalWhatsappClicks: 0,
    };

    return apiSuccess({
      items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
      stats: {
        totalPublished: stats.totalPublished,
        totalDrafts: stats.totalDrafts,
        totalClosed: stats.totalClosed,
        totalViews: stats.totalViews,
        totalWhatsappClicks: stats.totalWhatsappClicks,
      },
    });
  } catch (error) {
    console.error("[ADMIN PROPERTIES GET]", error);
    return apiError(error.message || "Failed to load properties.", 500);
  }
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();
    const body = await request.json();
    const parsed = propertyCreateSchema.parse(body);

    const uniqueSlug = await resolveUniqueSlug(parsed.slug);

    const property = await Property.create({
      ...parsed,
      slug: uniqueSlug,
      createdBy: auth.user?._id || null,
      updatedBy: auth.user?._id || null,
    });

    revalidatePath("/categories/real-estate-property");
    revalidatePath(`/properties/${property.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/sitemap-images.xml");

    return apiSuccess({ property, message: "Property created successfully." }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError(error.issues?.[0]?.message || "Invalid property details.", 400, error.issues);
    }
    if (error?.code === 11000) {
      return apiError("A property with this URL slug already exists.", 409);
    }
    console.error("[ADMIN PROPERTIES POST]", error);
    return apiError(error.message || "Failed to create property.", 500);
  }
}
