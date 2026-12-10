import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import SubmissionsClient from "./submissions-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = {
    title: "Business Submissions | SEO-PRODUCT",
    robots: { index: false, follow: false },
};

const ALLOWED_PAYMENT_STATUSES = new Set(["paid", "unpaid", "pending_payment", "failed", "not_required"]);

export default async function SubmissionsPage({ searchParams }) {
    const user = await getAuthenticatedUser();
    if (!user) redirect("/admin/login");
    const resolvedSearchParams = (await searchParams) || {};
    const rawPaymentStatus =
        typeof resolvedSearchParams.paymentStatus === "string" ? resolvedSearchParams.paymentStatus : "";
    const initialPaymentStatus = ALLOWED_PAYMENT_STATUSES.has(rawPaymentStatus) ? rawPaymentStatus : "";
    return (
        <SubmissionsClient
            user={{ name: user.name || "Administrator", email: user.email || "" }}
            initialPaymentStatus={initialPaymentStatus}
        />
    );
}
