import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import PaidMembersClient from "./paid-members-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata = {
    title: "Paid Members & Revenue | GaavConnect Admin",
    robots: { index: false, follow: false },
};

export default async function PaidMembersPage() {
    const user = await getAuthenticatedUser();
    if (!user) redirect("/admin/login");

    return (
        <PaidMembersClient
            user={{
                name: user.name || "Administrator",
                email: user.email || "",
            }}
        />
    );
}
