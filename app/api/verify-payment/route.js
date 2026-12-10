import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import BusinessSubmission from "@/models/BusinessSubmission";
import {
  createRazorpayClient,
  getRazorpayCredentials,
  verifyRazorpaySignature,
} from "@/lib/payments/razorpay";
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
    const submission = await BusinessSubmission.findOne(query).exec();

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
          businessName: submission?.businessName || "",
          contactName: submission?.contactName || "",
          email: submission?.email || "",
          phone: submission?.phone || "",
          planCode: submission?.planCode || "",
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

    // Best-effort gateway metadata fetch (method, fee, vpa/bank)
    let method = "";
    let gatewayDetails = null;
    try {
      const { client } = createRazorpayClient();
      const paymentInfo = await client.payments.fetch(paymentId);
      method = String(paymentInfo?.method || "");
      gatewayDetails = {
        method: paymentInfo?.method,
        vpa: paymentInfo?.vpa || undefined,
        bank: paymentInfo?.bank || undefined,
        wallet: paymentInfo?.wallet || undefined,
        fee: paymentInfo?.fee,
        tax: paymentInfo?.tax,
        status: paymentInfo?.status,
      };
    } catch {
      // Non-fatal if test mock or network delay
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

    await logPaymentEvent(
      {
        event: "payment_verified",
        status: "success",
        submission: submission?._id || null,
        businessName: submission?.businessName || "",
        contactName: submission?.contactName || "",
        email: submission?.email || "",
        phone: submission?.phone || "",
        planCode: submission?.planCode || "",
        planLabel: submission?.planLabel || "",
        amountPaise: submission?.amountPaise || 0,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        method,
        details: gatewayDetails,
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
