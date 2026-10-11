import { NextResponse } from "next/server";
import { getPlatformMetrics } from "@/lib/metrics/platform-metrics";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
    try {
        const metrics = await getPlatformMetrics();
        return NextResponse.json({
            success: true,
            data: metrics,
        }, {
            headers: {
                "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
            },
        });
    } catch (error) {
        console.error("[API METRICS] Failed to fetch platform metrics:", error.message);
        return NextResponse.json(
            { success: false, error: "Failed to retrieve metrics" },
            { status: 500 }
        );
    }
}
