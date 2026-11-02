import { connectDB } from "@/lib/db";
import AffiliateProduct from "@/models/AffiliateProduct";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { deleteCloudinaryImage, getCloudinaryConfig } from "@/lib/cloudinary/upload-signature";
import { affiliateProductUpdateSchema } from "@/lib/products/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = affiliateProductUpdateSchema;

export async function GET(request, { params }) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        await connectDB();
        const { id } = await params;
        const product = await AffiliateProduct.findById(id).lean().exec();
        if (!product) return apiError("Product not found", 404);

        return apiSuccess({ product });
    } catch (error) {
        console.error("[ADMIN PRODUCT GET]", error);
        return apiError(error.message || "Failed to load product", 500);
    }
}

export async function PUT(request, { params }) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        await connectDB();
        const { id } = await params;
        const body = await request.json();
        const parsed = updateSchema.parse(body);

        const existing = await AffiliateProduct.findById(id);
        if (!existing) return apiError("Product not found", 404);

        // If replacing image with a new Cloudinary asset, clean up old one
        if (parsed.image?.publicId && existing.image?.publicId && parsed.image.publicId !== existing.image.publicId) {
            try {
                const config = getCloudinaryConfig();
                await deleteCloudinaryImage({ publicId: existing.image.publicId, config });
            } catch (cleanupErr) {
                console.warn("[CLOUDINARY CLEANUP WARN]", cleanupErr.message);
            }
        }

        Object.assign(existing, parsed, { updatedBy: auth.user?._id || null });
        await existing.save();

        return apiSuccess({ product: existing, message: "Product updated successfully" });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return apiError(error.errors[0]?.message || "Invalid input data", 400);
        }
        console.error("[ADMIN PRODUCT PUT]", error);
        return apiError(error.message || "Failed to update product", 500);
    }
}

export async function DELETE(request, { params }) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    try {
        await connectDB();
        const { id } = await params;

        const product = await AffiliateProduct.findById(id);
        if (!product) return apiError("Product not found", 404);

        // Clean up Cloudinary asset if exists to save storage space
        if (product.image?.publicId) {
            try {
                const config = getCloudinaryConfig();
                await deleteCloudinaryImage({ publicId: product.image.publicId, config });
            } catch (cleanupErr) {
                console.warn("[CLOUDINARY CLEANUP ON DELETE WARN]", cleanupErr.message);
            }
        }

        await AffiliateProduct.findByIdAndDelete(id);

        return apiSuccess({ deletedId: id, message: "Product deleted successfully from database" });
    } catch (error) {
        console.error("[ADMIN PRODUCT DELETE]", error);
        return apiError(error.message || "Failed to delete product", 500);
    }
}
