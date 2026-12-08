import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import PropertiesClient from "./properties-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = {
  title: "Real Estate & Land Listings | Admin Workspace",
  robots: { index: false, follow: false },
};

export default async function AdminPropertiesPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/admin/login");

  return <PropertiesClient user={user} />;
}
