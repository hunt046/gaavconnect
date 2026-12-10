import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import BusinessSubmission from "@/models/BusinessSubmission";
import {
  createRazorpayClient,
  getBusinessPlan,
  validateRazorpayOrderAmount,
} from "@/lib/payments/razorpay";
import { logPaymentEvent } from "@/lib/payments/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  let submission = null;
  let plan = null;
  let orderAmount = 0;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request payload." },
        { status: 400 }
      );
    }

    orderAmount = body.amount;
    const currency = String(body.currency || "INR").trim().toUpperCase().slice(0, 10) || "INR";
    let receipt = String(body.receipt || `gc_${Date.now()}`).trim().slice(0, 40);

    const submissionId = typeof body.submissionId === "string" ? body.submissionId.trim() : "";
    if (submissionId) {
      if (!/^[a-f\d]{24}$/i.test(submissionId)) {
        return NextResponse.json(
          { success: false, message: "Invalid submission reference." },
          { status: 400 }
        );
      }

      await connectDB();
      submission = await BusinessSubmission.findById(submissionId).exec();
      if (!submission) {
        return NextResponse.json(
          { success: false, message: "Business submission not found." },
          { status: 404 }
        );
      }

      if (submission.paymentStatus === "paid") {
        return NextResponse.json(
          { success: false, message: "This listing submission has already been paid." },
          { status: 400 }
        );
      }

      plan = getBusinessPlan(body.planCode || submission.planCode);
      // Enforce authoritative server-side plan pricing for submissions
      orderAmount = plan.amountPaise;
      receipt = `gc_sub_${String(submission._id).slice(-12)}_${Date.now().toString().slice(-6)}`.slice(0, 40);
    } else if (body.planCode) {
      plan = getBusinessPlan(body.planCode);
      orderAmount = plan.amountPaise;
    }

    if (!validateRazorpayOrderAmount(orderAmount)) {
      return NextResponse.json(
        { success: false, message: "Amount must be an integer >= 100 paise (₹1.00)." },
        { status: 400 }
      );
    }

    let razorpayClient;
    let publicKeyId;
    try {
      const setup = createRazorpayClient();
      razorpayClient = setup.client;
      publicKeyId = setup.publicKeyId;
    } catch (authErr) {
      await logPaymentEvent(
        {
          event: "order_failed",
          status: "error",
          submission: submission?._id || null,
          businessName: submission?.businessName || "",
          contactName: submission?.contactName || "",
          email: submission?.email || "",
          phone: submission?.phone || "",
          planCode: plan?.code || "",
          planLabel: plan?.label || "",
          amountPaise: Number(orderAmount) || 0,
          currency,
          errorCode: "AUTH_CONFIG_MISSING",
          errorDescription: authErr.message || "Razorpay credentials not configured",
        },
        request
      );
      return NextResponse.json(
        { success: false, message: authErr.message || "Razorpay authentication failed." },
        { status: 401 }
      );
    }

    const order = await razorpayClient.orders.create({
      amount: Number(orderAmount),
      currency,
      receipt,
      notes: submission
        ? {
            submissionId: String(submission._id),
            businessName: String(submission.businessName || "").slice(0, 80),
            planCode: plan.code,
          }
        : undefined,
    });

    if (submission) {
      submission.planCode = plan.code;
      submission.planLabel = plan.label;
      submission.amountPaise = order.amount;
      submission.currency = order.currency || "INR";
      submission.razorpayOrderId = order.id;
      submission.paymentStatus = "pending_payment";
      await submission.save();
    }

    await logPaymentEvent(
      {
        event: "order_created",
        status: "info",
        submission: submission?._id || null,
        businessName: submission?.businessName || "",
        contactName: submission?.contactName || "",
        email: submission?.email || "",
        phone: submission?.phone || "",
        planCode: plan?.code || "",
        planLabel: plan?.label || "",
        amountPaise: order.amount,
        currency: order.currency || currency,
        razorpayOrderId: order.id,
        details: { receipt },
      },
      request
    );

    return NextResponse.json(
      {
        success: true,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: publicKeyId,
        submissionId: submission ? String(submission._id) : undefined,
      },
      { status: 200 }
    );
  } catch (error) {
    const statusCode = Number(error?.statusCode || error?.error?.statusCode || 500);
    const errMsg = error?.error?.description || error?.message || "Failed to create Razorpay order.";

    await logPaymentEvent(
      {
        event: "order_failed",
        status: "error",
        submission: submission?._id || null,
        businessName: submission?.businessName || "",
        contactName: submission?.contactName || "",
        email: submission?.email || "",
        phone: submission?.phone || "",
        planCode: plan?.code || "",
        planLabel: plan?.label || "",
        amountPaise: Number(orderAmount) || 0,
        errorCode: String(error?.error?.code || statusCode),
        errorReason: String(error?.error?.reason || ""),
        errorDescription: errMsg,
      },
      request
    );

    if (statusCode === 401 || statusCode === 403) {
      return NextResponse.json({ success: false, message: errMsg }, { status: 401 });
    }

    console.error("[RAZORPAY CREATE ORDER ERROR]", error);
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}
