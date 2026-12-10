import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import PaymentsClient from "./payments-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata = {
  title: "Razorpay Logs & Transactions | GaavConnect Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPaymentsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/admin/login");

  return <PaymentsClient />;
}
