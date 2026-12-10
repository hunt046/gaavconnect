import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import BusinessSubmission from "@/models/BusinessSubmission";
import { logPaymentEvent } from "@/lib/payments/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = new Set(["checkout_dismissed", "payment_failed"]);

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const event = String(body.event || "").trim();
    if (!ALLOWED_EVENTS.has(event)) {
      return NextResponse.json({ success: false, message: "Unsupported payment event." }, { status: 400 });
    }

    const submissionId = typeof body.submissionId === "string" ? body.submissionId.trim() : "";
    const businessId = typeof body.businessId === "string" ? body.businessId.trim() : "";
    const orderId = String(body.razorpayOrderId || "").trim().slice(0, 100);
    const paymentId = String(body.razorpayPaymentId || "").trim().slice(0, 100);
    const errorCode = String(body.errorCode || "").trim().slice(0, 100);
    const errorReason = String(body.errorReason || "").trim().slice(0, 200);
    const errorDescription = String(body.errorDescription || "").trim().slice(0, 500);

    await connectDB();

    let submission = null;
    let business = null;
    if (submissionId && /^[a-f\d]{24}$/i.test(submissionId)) {
      submission = await BusinessSubmission.findById(submissionId).exec();
    } else if (businessId && /^[a-f\d]{24}$/i.test(businessId)) {
      business = await Business.findById(businessId).exec();
    } else if (orderId) {
      submission = await BusinessSubmission.findOne({ razorpayOrderId: orderId }).exec();
    }

    if (submission && event === "payment_failed" && submission.paymentStatus !== "paid") {
      submission.paymentStatus = "failed";
      await submission.save();
    }

    await logPaymentEvent(
      {
        event,
        status: event === "payment_failed" ? "error" : "warning",
        submission: submission?._id || null,
        business: business?._id || null,
        businessName: submission?.businessName || business?.name || String(body.businessName || "").slice(0, 160),
        contactName: submission?.contactName || String(body.contactName || "").slice(0, 120),
        email: submission?.email || String(body.email || "").slice(0, 254),
        phone: submission?.phone || String(body.phone || "").slice(0, 30),
        planCode: submission?.planCode || String(body.planCode || "").slice(0, 60),
        planLabel: submission?.planLabel || "",
        amountPaise: submission?.amountPaise || Number(body.amountPaise || 0) || 0,
        razorpayOrderId: orderId || submission?.razorpayOrderId || "",
        razorpayPaymentId: paymentId,
        errorCode,
        errorReason,
        errorDescription:
          errorDescription ||
          (event === "checkout_dismissed" ? "User closed Razorpay payment modal before completion." : ""),
      },
      request
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("[PAYMENT EVENT LOG ERROR]", err?.message || err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
