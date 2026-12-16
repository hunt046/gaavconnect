import { connectDB } from "@/lib/db";
import AIUsageLog from "@/models/AIUsageLog";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiSuccess } from "@/lib/api/response";
import { MONITORED_SERVICES } from "@/lib/leads/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  await connectDB();
  const todayKey = new Date().toISOString().slice(0, 10);

  const [allLogs, todayLogs] = await Promise.all([
    AIUsageLog.aggregate([
      {
        $group: {
          _id: null,
          requestCount: { $sum: "$requestCount" },
          inputTokens: { $sum: "$inputTokens" },
          outputTokens: { $sum: "$outputTokens" },
          estimatedCostInr: { $sum: "$estimatedCostInr" },
          failedRequests: { $sum: "$failedRequests" },
        },
      },
    ]),
    AIUsageLog.aggregate([
      { $match: { dateKey: todayKey } },
      {
        $group: {
          _id: null,
          requestCount: { $sum: "$requestCount" },
          inputTokens: { $sum: "$inputTokens" },
          outputTokens: { $sum: "$outputTokens" },
          estimatedCostInr: { $sum: "$estimatedCostInr" },
          failedRequests: { $sum: "$failedRequests" },
        },
      },
    ]),
  ]);

  const empty = {
    requestCount: 0,
    inputTokens: 0,
    outputTokens: 0,
    estimatedCostInr: 0,
    failedRequests: 0,
  };

  return apiSuccess({
    aiEnabled: false,
    sarvamKeyConfigured: Boolean(process.env.SARVAM_API_KEY),
    dailySpendingLimitInr: 0,
    monitoredServices: MONITORED_SERVICES,
    usage: {
      total: allLogs[0] || empty,
      today: todayLogs[0] || empty,
    },
  });
}
