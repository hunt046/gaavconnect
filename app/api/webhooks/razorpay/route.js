import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import BusinessSubmission from "@/models/BusinessSubmission";
import { logPaymentEvent } from "@/lib/payments/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verifyWebhookSignature(rawBody, headerSig, secret) {
  if (!rawBody || !headerSig || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(headerSig).trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const webhookSecret = String(process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
    const signature = request.headers.get("x-razorpay-signature") || "";

    if (!webhookSecret) {
      return NextResponse.json(
        { success: false, message: "Webhook secret is not configured." },
        { status: 401 }
      );
    }

    if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      return NextResponse.json(
        { success: false, message: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const payload = JSON.parse(rawBody);
    const eventName = String(payload?.event || "");
    const paymentEntity = payload?.payload?.payment?.entity || {};
    const orderEntity = payload?.payload?.order?.entity || {};
    const refundEntity = payload?.payload?.refund?.entity || {};

    const orderId = String(paymentEntity.order_id || orderEntity.id || "").trim();
    const paymentId = String(paymentEntity.id || refundEntity.payment_id || "").trim();

    await connectDB();
    const submission = orderId
      ? await BusinessSubmission.findOne({ razorpayOrderId: orderId }).exec()
      : null;

    if (eventName === "payment.captured" || eventName === "order.paid") {
      if (submission && submission.paymentStatus !== "paid") {
        submission.paymentStatus = "paid";
        submission.razorpayPaymentId = paymentId || submission.razorpayPaymentId;
        submission.paidAt = new Date();
        if (submission.status === "pending") {
          submission.status = "reviewing";
        }
        await submission.save();
      }

      await logPaymentEvent(
        {
          event: "webhook_captured",
          status: "success",
          submission: submission?._id || null,
          businessName: submission?.businessName || "",
          phone: submission?.phone || "",
          email: submission?.email || "",
          planCode: submission?.planCode || "",
          planLabel: submission?.planLabel || "",
          amountPaise: paymentEntity.amount || submission?.amountPaise || 0,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          method: paymentEntity.method || "",
          details: { webhookEvent: eventName, vpa: paymentEntity.vpa, fee: paymentEntity.fee },
        },
        request
      );
    } else if (eventName === "payment.failed") {
      if (submission && submission.paymentStatus !== "paid") {
        submission.paymentStatus = "failed";
        await submission.save();
      }

      await logPaymentEvent(
        {
          event: "webhook_failed",
          status: "error",
          submission: submission?._id || null,
          businessName: submission?.businessName || "",
          phone: submission?.phone || "",
          email: submission?.email || "",
          amountPaise: paymentEntity.amount || submission?.amountPaise || 0,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          method: paymentEntity.method || "",
          errorCode: String(paymentEntity.error_code || ""),
          errorReason: String(paymentEntity.error_reason || ""),
          errorDescription: String(paymentEntity.error_description || "Webhook payment.failed"),
        },
        request
      );
    } else if (eventName === "refund.processed") {
      await logPaymentEvent(
        {
          event: "webhook_refund",
          status: "warning",
          submission: submission?._id || null,
          businessName: submission?.businessName || "",
          amountPaise: refundEntity.amount || 0,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          details: { refundId: refundEntity.id, webhookEvent: eventName },
        },
        request
      );
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("[RAZORPAY WEBHOOK ERROR]", err?.message || err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
