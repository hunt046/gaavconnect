import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import ProductsClient from "./products-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = {
    title: "Affiliate & Sponsored Products | Admin Workspace",
    robots: { index: false, follow: false },
};

export default async function AdminProductsPage() {
    const user = await getAuthenticatedUser();
    if (!user) redirect("/admin/login");

    return <ProductsClient user={user} />;
}

