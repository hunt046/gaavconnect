import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import BusinessSubmission from "@/models/BusinessSubmission";
import ToolProPass from "@/models/ToolProPass";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import { getToolProPlan, getToolProPlanByAmount } from "@/lib/tools/pro-pass";
import { applyPaidMembershipToBusiness } from "@/lib/payments/membership";
import { invalidateBusinessCache } from "@/lib/cache/redis";
import { logPaymentEvent } from "@/lib/payments/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

    if (!verifyRazorpayWebhookSignature({ rawBody, signature, secret: webhookSecret })) {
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
    const notes = { ...(orderEntity.notes || {}), ...(paymentEntity.notes || {}) };
    const notesBusinessId = typeof notes.businessId === "string" ? notes.businessId.trim() : "";

    await connectDB();
    const submission = orderId
      ? await BusinessSubmission.findOne({ razorpayOrderId: orderId }).exec()
      : null;
    const business =
      !submission && notesBusinessId && /^[a-f\d]{24}$/i.test(notesBusinessId)
        ? await Business.findById(notesBusinessId).exec()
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

      if (business && business.membership?.status !== "paid") {
        await applyPaidMembershipToBusiness(business, {
          planCode: notes.planCode,
          amountPaise: paymentEntity.amount || orderEntity.amount || 0,
          orderId,
          paymentId,
          method: paymentEntity.method || "",
          ownerName: notes.ownerName,
        });
        await invalidateBusinessCache(business.slug);
      }

      const purposeStr = String(notes.purpose || "");
      const receiptStr = String(orderEntity.receipt || "");
      const isToolProPass = purposeStr.startsWith("tools_pro_pass_") || receiptStr.startsWith("toolpro_");
      const toolProPlan = isToolProPass
        ? getToolProPlanByAmount(paymentEntity.amount || orderEntity.amount || 0) || getToolProPlan(notes.planId)
        : null;

      if (isToolProPass && toolProPlan && paymentId) {
        const cleanPhone = String(notes.phone || paymentEntity.contact || "").replace(/\D/g, "").slice(-10);
        const cleanEmail = String(notes.email || paymentEntity.email || "").trim().toLowerCase();
        await ToolProPass.findOneAndUpdate(
          { razorpayPaymentId: paymentId },
          {
            $setOnInsert: {
              phone: cleanPhone,
              email: cleanEmail,
              planId: toolProPlan.id,
              planLabel: toolProPlan.label,
              razorpayOrderId: orderId || `order_${paymentId}`,
              razorpayPaymentId: paymentId,
              amountInr: toolProPlan.priceInr,
              status: "active",
              expiresAt: new Date(Date.now() + toolProPlan.durationMs),
            },
          },
          { upsert: true }
        );
      }

      await logPaymentEvent(
        {
          event: "webhook_captured",
          status: "success",
          submission: submission?._id || null,
          business: business?._id || null,
          businessName: submission?.businessName || business?.name || (toolProPlan ? toolProPlan.name : ""),
          contactName: submission?.contactName || String(notes.ownerName || ""),
          phone: submission?.phone || String(notes.ownerPhone || notes.phone || paymentEntity.contact || ""),
          email: submission?.email || String(notes.ownerEmail || notes.email || paymentEntity.email || ""),
          planCode: submission?.planCode || String(notes.planCode || (toolProPlan ? toolProPlan.purpose : "")),
          planLabel: submission?.planLabel || (toolProPlan ? toolProPlan.label : ""),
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
          business: business?._id || null,
          businessName: submission?.businessName || business?.name || "",
          phone: submission?.phone || String(notes.ownerPhone || ""),
          email: submission?.email || String(notes.ownerEmail || ""),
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
          business: business?._id || null,
          businessName: submission?.businessName || business?.name || "",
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
