import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import BusinessSubmission from "@/models/BusinessSubmission";
import {
  createRazorpayClient,
  getRazorpayCredentials,
  verifyRazorpaySignature,
} from "@/lib/payments/razorpay";
import { applyPaidMembershipToBusiness } from "@/lib/payments/membership";
import { invalidateBusinessCache } from "@/lib/cache/redis";
import { logPaymentEvent } from "@/lib/payments/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const orderId = String(body.razorpay_order_id || "").trim();
    const paymentId = String(body.razorpay_payment_id || "").trim();
    const signature = String(body.razorpay_signature || "").trim();
    const submissionId = typeof body.submissionId === "string" ? body.submissionId.trim() : "";
    const businessId = typeof body.businessId === "string" ? body.businessId.trim() : "";

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          message: "Missing required fields: razorpay_order_id, razorpay_payment_id, razorpay_signature.",
        },
        { status: 400 }
      );
    }

    let keySecret;
    try {
      ({ keySecret } = getRazorpayCredentials());
    } catch (authErr) {
      return NextResponse.json(
        { success: false, verified: false, message: authErr.message || "Razorpay authentication failed." },
        { status: 401 }
      );
    }

    const isValid = verifyRazorpaySignature({
      orderId,
      paymentId,
      signature,
      secret: keySecret,
    });

    await connectDB();

    const query =
      submissionId && /^[a-f\d]{24}$/i.test(submissionId)
        ? { _id: submissionId }
        : { razorpayOrderId: orderId };
    const submission = !businessId ? await BusinessSubmission.findOne(query).exec() : null;
    let business =
      businessId && /^[a-f\d]{24}$/i.test(businessId)
        ? await Business.findById(businessId).exec()
        : null;

    if (!isValid) {
      if (submission && submission.paymentStatus !== "paid") {
        submission.paymentStatus = "failed";
        submission.razorpayOrderId = orderId;
        await submission.save();
      }
      await logPaymentEvent(
        {
          event: "signature_mismatch",
          status: "error",
          submission: submission?._id || null,
          business: business?._id || null,
          businessName: submission?.businessName || business?.name || "",
          contactName: submission?.contactName || String(body.contactName || "").slice(0, 120),
          email: submission?.email || String(body.email || "").slice(0, 254),
          phone: submission?.phone || String(body.phone || "").slice(0, 30),
          planCode: submission?.planCode || String(body.planCode || ""),
          planLabel: submission?.planLabel || "",
          amountPaise: submission?.amountPaise || 0,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          errorCode: "SIGNATURE_MISMATCH",
          errorDescription: "HMAC-SHA256 signature verification failed",
        },
        request
      );
      return NextResponse.json(
        {
          success: false,
          verified: false,
          message: "Payment signature verification failed. Order not marked as paid.",
        },
        { status: 400 }
      );
    }

    // Best-effort gateway metadata fetch (method, fee, vpa/bank, and authoritative order amount/notes)
    let method = "";
    let gatewayDetails = null;
    let orderInfo = null;
    let paymentAmount = 0;
    try {
      const { client } = createRazorpayClient();
      const [payRes, ordRes] = await Promise.allSettled([
        client.payments.fetch(paymentId),
        client.orders.fetch(orderId),
      ]);
      if (payRes.status === "fulfilled" && payRes.value) {
        const paymentInfo = payRes.value;
        method = String(paymentInfo?.method || "");
        paymentAmount = Number(paymentInfo?.amount || 0);
        gatewayDetails = {
          method: paymentInfo?.method,
          vpa: paymentInfo?.vpa || undefined,
          bank: paymentInfo?.bank || undefined,
          wallet: paymentInfo?.wallet || undefined,
          fee: paymentInfo?.fee,
          tax: paymentInfo?.tax,
          status: paymentInfo?.status,
        };
      }
      if (ordRes.status === "fulfilled" && ordRes.value) {
        orderInfo = ordRes.value;
      }
    } catch {
      // Non-fatal if test mock or network delay
    }

    if (!business && !submission && orderInfo?.notes?.businessId && /^[a-f\d]{24}$/i.test(orderInfo.notes.businessId)) {
      business = await Business.findById(orderInfo.notes.businessId).exec();
    }

    if (submission) {
      submission.paymentStatus = "paid";
      submission.razorpayOrderId = orderId;
      submission.razorpayPaymentId = paymentId;
      submission.paidAt = new Date();
      if (submission.status === "pending") {
        submission.status = "reviewing";
      }
      await submission.save();
    }

    let activatedPlan = null;
    if (business) {
      activatedPlan = await applyPaidMembershipToBusiness(business, {
        planCode: orderInfo?.notes?.planCode || body.planCode,
        amountPaise: orderInfo?.amount || paymentAmount || body.amountPaise,
        orderId,
        paymentId,
        method,
        ownerName: body.contactName || orderInfo?.notes?.ownerName,
      });
      await invalidateBusinessCache(business.slug);
    }

    await logPaymentEvent(
      {
        event: "payment_verified",
        status: "success",
        submission: submission?._id || null,
        business: business?._id || null,
        businessName: submission?.businessName || business?.name || "",
        contactName: submission?.contactName || String(body.contactName || orderInfo?.notes?.ownerName || ""),
        email: submission?.email || String(body.email || orderInfo?.notes?.ownerEmail || ""),
        phone: submission?.phone || String(body.phone || orderInfo?.notes?.ownerPhone || ""),
        planCode: submission?.planCode || activatedPlan?.code || "",
        planLabel: submission?.planLabel || activatedPlan?.label || "",
        amountPaise: submission?.amountPaise || activatedPlan?.amountPaise || paymentAmount || 0,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        method,
        details: business
          ? { ...(gatewayDetails || {}), flow: "business_claim" }
          : gatewayDetails,
      },
      request
    );

    return NextResponse.json(
      {
        success: true,
        verified: true,
        order_id: orderId,
        payment_id: paymentId,
        submissionId: submission ? String(submission._id) : undefined,
        businessId: business ? String(business._id) : undefined,
        businessSlug: business?.slug,
        planCode: activatedPlan?.code || submission?.planCode,
        planLabel: activatedPlan?.label || submission?.planLabel,
        priceInr: activatedPlan?.priceInr,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[RAZORPAY VERIFY PAYMENT ERROR]", error);
    return NextResponse.json(
      {
        success: false,
        verified: false,
        message: error?.message || "Payment verification failed.",
      },
      { status: 500 }
    );
  }
}
