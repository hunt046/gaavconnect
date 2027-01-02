import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { connectDB } from "@/lib/db";
import ToolProPass from "@/models/ToolProPass";
import {
  getRazorpayCredentials,
  verifyRazorpaySignature,
} from "@/lib/payments/razorpay";
import {
  TOOL_PRO_COOKIE_NAME,
  TOOL_PRO_DAYS,
  TOOL_PRO_PRICE_INR,
  TOOL_PRO_PRICE_PAISE,
  signToolProToken,
} from "@/lib/tools/pro-pass";
import { logPaymentEvent } from "@/lib/payments/logger";

function setProCookie(response, token, expiresAt) {
  response.cookies.set(TOOL_PRO_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || "").trim();

    if (action === "create-order") {
      const phone = String(body.phone || "").replace(/\D/g, "").slice(-10);
      const email = String(body.email || "").trim().toLowerCase();
      if (!phone && !email) {
        return NextResponse.json(
          { error: "Please enter your mobile number or email." },
          { status: 400 }
        );
      }

      let creds;
      try {
        creds = getRazorpayCredentials();
      } catch (credErr) {
        return NextResponse.json(
          { error: credErr.message || "Razorpay credentials are not configured." },
          { status: credErr.statusCode || 401 }
        );
      }

      const razorpay = new Razorpay({
        key_id: creds.keyId,
        key_secret: creds.keySecret,
      });

      const order = await razorpay.orders.create({
        amount: TOOL_PRO_PRICE_PAISE,
        currency: "INR",
        receipt: `toolpro_${Date.now()}`,
        notes: {
          purpose: "tools_pro_pass_30d",
          phone,
          email,
        },
      });

      await logPaymentEvent(
        {
          event: "order_created",
          status: "info",
          businessName: "Tools Pro Pass (30 Days)",
          phone,
          email,
          planCode: "tools_pro_pass_30d",
          planLabel: "Tools Pro Pass (₹49 / 30 Days)",
          amountPaise: order.amount || TOOL_PRO_PRICE_PAISE,
          currency: order.currency || "INR",
          razorpayOrderId: order.id,
        },
        request
      );

      return NextResponse.json({
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: creds.publicKeyId || creds.keyId,
      });
    }

    if (action === "verify") {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        phone: rawPhone,
        email: rawEmail,
      } = body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json(
          { error: "Missing Razorpay payment fields." },
          { status: 400 }
        );
      }

      let creds;
      try {
        creds = getRazorpayCredentials();
      } catch (credErr) {
        return NextResponse.json(
          { error: credErr.message || "Razorpay credentials are not configured." },
          { status: credErr.statusCode || 401 }
        );
      }

      const validSig = verifyRazorpaySignature({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
        secret: creds.keySecret,
      });

      const phone = String(rawPhone || "").replace(/\D/g, "").slice(-10);
      const email = String(rawEmail || "").trim().toLowerCase();

      if (!validSig) {
        await logPaymentEvent(
          {
            event: "signature_mismatch",
            status: "error",
            businessName: "Tools Pro Pass (30 Days)",
            phone,
            email,
            planCode: "tools_pro_pass_30d",
            planLabel: "Tools Pro Pass (₹49 / 30 Days)",
            amountPaise: TOOL_PRO_PRICE_PAISE,
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            errorDescription: "Tools Pro Pass Razorpay signature mismatch.",
          },
          request
        );
        return NextResponse.json(
          { error: "Invalid payment signature." },
          { status: 400 }
        );
      }

      await connectDB();
      const expiresAt = new Date(Date.now() + TOOL_PRO_DAYS * 24 * 60 * 60 * 1000);

      const pass = await ToolProPass.findOneAndUpdate(
        { razorpayPaymentId: razorpay_payment_id },
        {
          $setOnInsert: {
            phone,
            email,
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            amountInr: TOOL_PRO_PRICE_INR,
            status: "active",
            expiresAt,
          },
        },
        { upsert: true, new: true }
      ).lean();

      await logPaymentEvent(
        {
          event: "payment_verified",
          status: "success",
          businessName: "Tools Pro Pass (30 Days)",
          phone,
          email,
          planCode: "tools_pro_pass_30d",
          planLabel: "Tools Pro Pass (₹49 / 30 Days)",
          amountPaise: TOOL_PRO_PRICE_PAISE,
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          details: { toolProPassId: String(pass._id), expiresAt: pass.expiresAt },
        },
        request
      );

      const token = signToolProToken(pass._id, pass.expiresAt);
      const response = NextResponse.json({
        ok: true,
        isPro: true,
        token,
        expiresAt: new Date(pass.expiresAt).toISOString(),
      });
      setProCookie(response, token, pass.expiresAt);
      return response;
    }

    if (action === "restore") {
      const raw = String(body.identifier || "").trim();
      const digits = raw.replace(/\D/g, "").slice(-10);
      const email = raw.includes("@") ? raw.toLowerCase() : "";
      if (!digits && !email) {
        return NextResponse.json(
          { error: "Enter the mobile number or email used during payment." },
          { status: 400 }
        );
      }

      await connectDB();
      const query = {
        status: "active",
        expiresAt: { $gt: new Date() },
        ...(email ? { email } : { phone: digits }),
      };
      const pass = await ToolProPass.findOne(query).sort({ expiresAt: -1 }).lean();

      if (!pass) {
        return NextResponse.json(
          { error: "No active ₹49 Pro Pass found for this contact." },
          { status: 404 }
        );
      }

      const token = signToolProToken(pass._id, pass.expiresAt);
      const response = NextResponse.json({
        ok: true,
        isPro: true,
        token,
        expiresAt: new Date(pass.expiresAt).toISOString(),
      });
      setProCookie(response, token, pass.expiresAt);
      return response;
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    console.error("[Tool Pro Pass API] Error:", error);
    return NextResponse.json(
      { error: "Unable to process Tools Pro Pass request." },
      { status: 500 }
    );
  }
}
