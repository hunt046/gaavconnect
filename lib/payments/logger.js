import { connectDB } from "@/lib/db";
import PaymentLog from "@/models/PaymentLog";
import { getClientIp } from "@/lib/auth/rate-limit-utils";

export function maskClientIp(rawIp) {
  const ip = String(rawIp || "").trim();
  if (!ip || ip === "127.0.0.1" || ip === "::1") return "";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.x.x`;
    }
  } else if (ip.includes(":")) {
    return `${ip.split(":").slice(0, 3).join(":")}::/48`;
  }
  return "";
}

export async function logPaymentEvent(entry, request = null) {
  try {
    await connectDB();
    const maskedIp = request ? maskClientIp(getClientIp(request)) : entry.maskedIp || "";

    await PaymentLog.create({
      event: entry.event,
      status: entry.status || "info",
      submission: entry.submission || null,
      business: entry.business || null,
      businessName: String(entry.businessName || "").slice(0, 160),
      contactName: String(entry.contactName || "").slice(0, 120),
      email: String(entry.email || "").slice(0, 254),
      phone: String(entry.phone || "").slice(0, 30),
      planCode: String(entry.planCode || "").slice(0, 60),
      planLabel: String(entry.planLabel || "").slice(0, 120),
      amountPaise: Number.isFinite(Number(entry.amountPaise)) ? Number(entry.amountPaise) : 0,
      currency: String(entry.currency || "INR").slice(0, 10),
      razorpayOrderId: String(entry.razorpayOrderId || "").slice(0, 100),
      razorpayPaymentId: String(entry.razorpayPaymentId || "").slice(0, 100),
      method: String(entry.method || "").slice(0, 40),
      errorCode: String(entry.errorCode || "").slice(0, 100),
      errorReason: String(entry.errorReason || "").slice(0, 200),
      errorDescription: String(entry.errorDescription || "").slice(0, 500),
      maskedIp,
      details: entry.details || null,
    });
  } catch (err) {
    console.error("[PAYMENT LOG WRITE ERROR]", err?.message || err);
  }
}
