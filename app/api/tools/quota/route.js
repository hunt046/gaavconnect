import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ToolDailyQuota from "@/models/ToolDailyQuota";

function getClientIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}
import {
  FREE_DAILY_TOOL_LIMIT,
  TOOL_PRO_COOKIE_NAME,
  getTodayDateKey,
  hashToolClientIp,
  verifyToolProToken,
} from "@/lib/tools/pro-pass";

function readProToken(request) {
  const cookieToken = request.cookies.get(TOOL_PRO_COOKIE_NAME)?.value;
  const headerToken = request.headers.get("x-tool-pro-token");
  return verifyToolProToken(cookieToken || headerToken || "");
}

export async function GET(request) {
  const pro = readProToken(request);
  if (pro) {
    return NextResponse.json({
      isPro: true,
      allowed: true,
      limit: FREE_DAILY_TOOL_LIMIT,
      used: 0,
      remaining: 999,
      expiresAt: pro.expiresAt.toISOString(),
    });
  }

  try {
    await connectDB();
    const ipHash = hashToolClientIp(getClientIp(request));
    const dateKey = getTodayDateKey();
    const doc = await ToolDailyQuota.findOne({ ipHash, dateKey }).lean();
    const used = Number(doc?.count || 0);
    const remaining = Math.max(0, FREE_DAILY_TOOL_LIMIT - used);

    return NextResponse.json({
      isPro: false,
      allowed: remaining > 0,
      limit: FREE_DAILY_TOOL_LIMIT,
      used,
      remaining,
    });
  } catch (error) {
    console.error("[Tool Quota GET] Error:", error);
    return NextResponse.json({
      isPro: false,
      allowed: true,
      limit: FREE_DAILY_TOOL_LIMIT,
      used: 0,
      remaining: FREE_DAILY_TOOL_LIMIT,
    });
  }
}

export async function POST(request) {
  const pro = readProToken(request);
  if (pro) {
    return NextResponse.json({
      isPro: true,
      allowed: true,
      limitReached: false,
      limit: FREE_DAILY_TOOL_LIMIT,
      used: 0,
      remaining: 999,
    });
  }

  try {
    await connectDB();
    const ipHash = hashToolClientIp(getClientIp(request));
    const dateKey = getTodayDateKey();

    const existing = await ToolDailyQuota.findOne({ ipHash, dateKey }).lean();
    const currentUsed = Number(existing?.count || 0);

    if (currentUsed >= FREE_DAILY_TOOL_LIMIT) {
      return NextResponse.json({
        isPro: false,
        allowed: false,
        limitReached: true,
        limit: FREE_DAILY_TOOL_LIMIT,
        used: currentUsed,
        remaining: 0,
      });
    }

    const updated = await ToolDailyQuota.findOneAndUpdate(
      { ipHash, dateKey },
      { $inc: { count: 1 } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    const used = Number(updated?.count || 1);
    return NextResponse.json({
      isPro: false,
      allowed: true,
      limitReached: false,
      limit: FREE_DAILY_TOOL_LIMIT,
      used,
      remaining: Math.max(0, FREE_DAILY_TOOL_LIMIT - used),
    });
  } catch (error) {
    console.error("[Tool Quota POST] Error:", error);
    return NextResponse.json({
      isPro: false,
      allowed: true,
      limitReached: false,
      limit: FREE_DAILY_TOOL_LIMIT,
      used: 0,
      remaining: FREE_DAILY_TOOL_LIMIT,
    });
  }
}
