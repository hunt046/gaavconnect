import crypto from "crypto";

export const TOOL_PRO_PRICE_INR = 49;
export const TOOL_PRO_PRICE_PAISE = 4900;
export const TOOL_PRO_DAYS = 30;
export const FREE_DAILY_TOOL_LIMIT = 1;
export const TOOL_PRO_COOKIE_NAME = "gc_tool_pro";

function getSigningSecret() {
  return (
    process.env.JWT_SECRET ||
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.ANALYTICS_SALT ||
    "gaavconnect-tool-pro-fallback-key"
  );
}

export function getTodayDateKey(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function hashToolClientIp(ip) {
  const normalized = String(ip || "unknown").trim() || "unknown";
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(`tool-quota:${normalized}`)
    .digest("hex");
}

export function signToolProToken(passId, expiresAt) {
  const expMs = new Date(expiresAt).getTime();
  const payload = `${String(passId)}.${expMs}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyToolProToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [passId, expStr, sig] = parts;
  const expMs = Number(expStr);
  if (!passId || !Number.isFinite(expMs) || expMs <= Date.now()) return null;

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${passId}.${expStr}`)
    .digest("hex");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  return { passId, expiresAt: new Date(expMs) };
}
