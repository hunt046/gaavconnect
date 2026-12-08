import { z } from "zod";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import {
    createSignedImageUpload,
    createSignedVideoUpload,
    getCloudinaryConfig,
    UPLOAD_PURPOSES,
    VIDEO_UPLOAD_PURPOSES,
} from "@/lib/cloudinary/upload-signature";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALL_PURPOSES = [...Object.keys(UPLOAD_PURPOSES), ...Object.keys(VIDEO_UPLOAD_PURPOSES)];
const requestSchema = z.object({ purpose: z.enum(ALL_PURPOSES) }).strict();

function hasSameOrigin(request) {
    const origin = request.headers.get("origin");
    if (!origin) return false;
    try {
        const originUrl = new URL(origin);
        const requestUrl = new URL(request.url);
        if (originUrl.origin === requestUrl.origin) return true;

        const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
        if (host && originUrl.host === host) return true;

        const isLocalOrigin = originUrl.hostname === "localhost" || originUrl.hostname === "127.0.0.1";
        const isLocalReq = requestUrl.hostname === "localhost" || requestUrl.hostname === "127.0.0.1";
        if (isLocalOrigin && isLocalReq && originUrl.port === requestUrl.port) {
            return true;
        }
        return false;
    } catch {
        return false;
    }
}

/** Signs one server-selected upload folder and server-generated public ID. */
export async function POST(request) {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;
    if (!hasSameOrigin(request)) return apiError("Request origin is not allowed.", 403);

    const contentType = request.headers.get("content-type") || "";
    if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
        return apiError("Content-Type must be application/json.", 415);
    }

    let body;
    try { body = await request.json(); }
    catch { return apiError("Invalid JSON request body.", 400); }

    const validation = requestSchema.safeParse(body);
    if (!validation.success) {
        return apiError("Upload request is invalid.", 400, validation.error.issues.map((issue) => ({
            field: issue.path.join("."), message: issue.message,
        })));
    }

    try {
        const { purpose } = validation.data;
        const config = getCloudinaryConfig();
        const upload = VIDEO_UPLOAD_PURPOSES[purpose]
            ? createSignedVideoUpload({ purpose, config })
            : createSignedImageUpload({ purpose, config });
        return apiSuccess({ upload }, 200);
    } catch (error) {
        console.error("[UPLOADS] Signature generation failed:", error.message);
        return apiError("Image uploads are not configured correctly.", 503);
    }
}