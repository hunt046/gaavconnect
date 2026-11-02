import { connectDB } from "@/lib/db";
import AffiliateProduct from "@/models/AffiliateProduct";
import { apiSuccess } from "@/lib/api/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request, { params }) {
    try {
        await connectDB();
        const { id } = await params;

        // Atomically increment clicks counter
        await AffiliateProduct.findByIdAndUpdate(id, { $inc: { clicks: 1 } });
        return apiSuccess({ clicked: true });
    } catch {
        // Return success even on error so client navigation is never blocked
        return apiSuccess({ clicked: false });
    }
}

