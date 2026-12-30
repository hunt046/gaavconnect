import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ToolDailyQuota from "@/models/ToolDailyQuota";
import {
  FREE_DAILY_TOOL_LIMIT,
  TOOL_PRO_COOKIE_NAME,
  getTodayDateKey,
  hashToolClientIp,
  verifyToolProToken,
} from "@/lib/tools/pro-pass";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const BOT_UA_REGEX =
  /Googlebot|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|PageSpeed|Lighthouse|GTmetrix|Pingdom|HeadlessChrome|Playwright|Puppeteer|Selenium|Cypress|bot|crawler|spider|curl|wget|node-fetch/i;

function getClientIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function isAutomatedOrPrefetchRequest(request) {
  const purpose =
    request.headers.get("sec-purpose") ||
    request.headers.get("purpose") ||
    request.headers.get("x-purpose") ||
    "";
  if (/prefetch|preview|prerender/i.test(purpose)) return true;

  const ua = request.headers.get("user-agent") || "";
  if (!ua || BOT_UA_REGEX.test(ua)) return true;
  return false;
}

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

  if (isAutomatedOrPrefetchRequest(request)) {
    return NextResponse.json({
      isPro: false,
      allowed: true,
      limit: FREE_DAILY_TOOL_LIMIT,
      used: 0,
      remaining: FREE_DAILY_TOOL_LIMIT,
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

  if (isAutomatedOrPrefetchRequest(request)) {
    return NextResponse.json({
      isPro: false,
      allowed: false,
      limitReached: false,
      limit: FREE_DAILY_TOOL_LIMIT,
      used: 0,
      remaining: 0,
    });
  }

  try {
    await connectDB();
    const ipHash = hashToolClientIp(getClientIp(request));
    const dateKey = getTodayDateKey();

    // Atomic compare-and-increment so concurrent double-clicks cannot bypass limit
    let updated = await ToolDailyQuota.findOneAndUpdate(
      { ipHash, dateKey, count: { $lt: FREE_DAILY_TOOL_LIMIT } },
      { $inc: { count: 1 } },
      { new: true }
    ).lean();

    if (!updated) {
      const existing = await ToolDailyQuota.findOne({ ipHash, dateKey }).lean();
      if (existing) {
        return NextResponse.json({
          isPro: false,
          allowed: false,
          limitReached: true,
          limit: FREE_DAILY_TOOL_LIMIT,
          used: Number(existing.count || FREE_DAILY_TOOL_LIMIT),
          remaining: 0,
        });
      }

      try {
        updated = await ToolDailyQuota.create({ ipHash, dateKey, count: 1 });
      } catch (dupErr) {
        if (dupErr?.code === 11000) {
          updated = await ToolDailyQuota.findOneAndUpdate(
            { ipHash, dateKey, count: { $lt: FREE_DAILY_TOOL_LIMIT } },
            { $inc: { count: 1 } },
            { new: true }
          ).lean();
          if (!updated) {
            return NextResponse.json({
              isPro: false,
              allowed: false,
              limitReached: true,
              limit: FREE_DAILY_TOOL_LIMIT,
              used: FREE_DAILY_TOOL_LIMIT,
              remaining: 0,
            });
          }
        } else {
          throw dupErr;
        }
      }
    }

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
