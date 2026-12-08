import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Property from "@/models/Property";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import {
  deleteCloudinaryImage,
  deleteCloudinaryVideo,
  getCloudinaryConfig,
} from "@/lib/cloudinary/upload-signature";
import { propertyUpdateSchema } from "@/lib/properties/validation";
import { NEGOTIATION_LABELS } from "@/lib/properties/helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function collectPublicIds(items = []) {
  return new Set(
    (Array.isArray(items) ? items : [])
      .map((item) => item?.publicId?.trim())
      .filter(Boolean)
  );
}

async function cleanupUnusedCloudinaryMedia(existing, nextData) {
  let config;
  try {
    config = getCloudinaryConfig();
  } catch {
    return;
  }

  // Check removed coverImage
  const oldCoverId = existing.coverImage?.publicId?.trim();
  const nextCoverId =
    nextData.coverImage === undefined
      ? oldCoverId
      : nextData.coverImage?.publicId?.trim() || "";

  const nextGalleryIds =
    nextData.images === undefined
      ? collectPublicIds(existing.images)
      : collectPublicIds(nextData.images);

  if (oldCoverId && oldCoverId !== nextCoverId && !nextGalleryIds.has(oldCoverId)) {
    await deleteCloudinaryImage({ publicId: oldCoverId, config }).catch((err) =>
      console.warn("[PROPERTY COVER CLEANUP WARN]", err.message)
    );
  }

  // Check removed gallery images
  if (nextData.images !== undefined) {
    const oldGalleryIds = collectPublicIds(existing.images);
    for (const oldId of oldGalleryIds) {
      if (!nextGalleryIds.has(oldId) && oldId !== nextCoverId) {
        await deleteCloudinaryImage({ publicId: oldId, config }).catch((err) =>
          console.warn("[PROPERTY GALLERY CLEANUP WARN]", err.message)
        );
      }
    }
  }

  // Check removed uploaded videos
  if (nextData.videos !== undefined) {
    const oldVideoIds = collectPublicIds(existing.videos);
    const nextVideoIds = collectPublicIds(nextData.videos);
    for (const oldVid of oldVideoIds) {
      if (!nextVideoIds.has(oldVid)) {
        await deleteCloudinaryVideo({ publicId: oldVid, config }).catch((err) =>
          console.warn("[PROPERTY VIDEO CLEANUP WARN]", err.message)
        );
      }
    }
  }
}

export async function GET(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid property ID.", 400);
    }

    await connectDB();
    const property = await Property.findById(id).lean().exec();
    if (!property) return apiError("Property not found.", 404);

    return apiSuccess({ property });
  } catch (error) {
    console.error("[ADMIN PROPERTY GET]", error);
    return apiError(error.message || "Failed to load property.", 500);
  }
}

export async function PUT(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid property ID.", 400);
    }

    await connectDB();
    const body = await request.json();
    const parsed = propertyUpdateSchema.parse(body);

    const existing = await Property.findById(id);
    if (!existing) return apiError("Property not found.", 404);

    if (parsed.slug && parsed.slug !== existing.slug) {
      const duplicate = await Property.exists({ slug: parsed.slug, _id: { $ne: id } });
      if (duplicate) {
        return apiError("Another property already uses this URL slug.", 409);
      }
    }

    await cleanupUnusedCloudinaryMedia(existing, parsed);

    const previousSlug = existing.slug;
    if (parsed.negotiationStatus && !parsed.negotiationLabel) {
      parsed.negotiationLabel =
        NEGOTIATION_LABELS[parsed.negotiationStatus] || existing.negotiationLabel;
    }

    Object.assign(existing, parsed, { updatedBy: auth.user?._id || null });
    await existing.save();

    revalidatePath("/categories/real-estate-property");
    revalidatePath(`/properties/${previousSlug}`);
    revalidatePath(`/properties/${existing.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/sitemap-images.xml");

    return apiSuccess({ property: existing, message: "Property updated successfully." });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError(error.issues?.[0]?.message || "Invalid property update payload.", 400, error.issues);
    }
    console.error("[ADMIN PROPERTY PUT]", error);
    return apiError(error.message || "Failed to update property.", 500);
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid property ID.", 400);
    }

    await connectDB();
    const existing = await Property.findById(id);
    if (!existing) return apiError("Property not found.", 404);

    await cleanupUnusedCloudinaryMedia(existing, {
      coverImage: null,
      images: [],
      videos: [],
    });

    const slug = existing.slug;
    await Property.findByIdAndDelete(id);

    revalidatePath("/categories/real-estate-property");
    revalidatePath(`/properties/${slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/sitemap-images.xml");

    return apiSuccess({ deletedId: id, message: "Property deleted successfully." });
  } catch (error) {
    console.error("[ADMIN PROPERTY DELETE]", error);
    return apiError(error.message || "Failed to delete property.", 500);
  }
}
