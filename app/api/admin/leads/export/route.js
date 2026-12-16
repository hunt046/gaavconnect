import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Lead from "@/models/Lead";
import { requireAdmin } from "@/lib/api/require-admin";
import { escapeCsvCell } from "@/lib/leads/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  await connectDB();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim() || "";
  const quality = searchParams.get("quality")?.trim() || "";

  const filter = {};
  if (status && status !== "all") filter.leadStatus = status;
  if (quality && quality !== "all") filter.leadQuality = quality;

  const leads = await Lead.find(filter).sort({ createdAt: -1 }).limit(2000).lean();

  const headers = [
    "Person Name",
    "Business Name",
    "Phone",
    "Email",
    "City",
    "State",
    "Required Service",
    "Lead Score",
    "Quality",
    "Intent Type",
    "Lead Status",
    "Verification Status",
    "Source Platform",
    "Source URL",
    "Discovered At",
  ];

  const rows = leads.map((l) =>
    [
      l.personName,
      l.businessName,
      l.phone,
      l.email,
      l.city,
      l.state,
      l.requiredService,
      l.leadScore,
      l.leadQuality,
      l.intentType,
      l.leadStatus,
      l.verificationStatus,
      l.sourcePlatform,
      l.sourceUrl,
      l.discoveredAt ? new Date(l.discoveredAt).toISOString() : "",
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gaavconnect-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
