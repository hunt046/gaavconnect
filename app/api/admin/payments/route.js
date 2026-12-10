import { connectDB } from "@/lib/db";
import PaymentLog from "@/models/PaymentLog";
import { requireAdmin } from "@/lib/api/require-admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { createRazorpayClient } from "@/lib/payments/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 25) || 25));
    const statusFilter = (searchParams.get("status") || "").trim();
    const eventFilter = (searchParams.get("event") || "").trim();
    const q = (searchParams.get("q") || "").trim();
    const includeGateway = searchParams.get("includeGateway") !== "0";

    const filter = {};
    if (["info", "warning", "success", "error"].includes(statusFilter)) {
      filter.status = statusFilter;
    }
    if (eventFilter) {
      filter.event = eventFilter;
    }
    if (q) {
      const safe = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { businessName: safe },
        { contactName: safe },
        { email: safe },
        { phone: safe },
        { razorpayOrderId: safe },
        { razorpayPaymentId: safe },
        { errorDescription: safe },
      ];
    }

    const skip = (page - 1) * limit;
    const [logs, total, eventStats] = await Promise.all([
      PaymentLog.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      PaymentLog.countDocuments(filter),
      PaymentLog.aggregate([
        {
          $group: {
            _id: "$event",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const summary = {
      totalEvents: 0,
      ordersCreated: 0,
      verifiedCount: 0,
      dismissedCount: 0,
      failedCount: 0,
    };
    for (const row of eventStats) {
      summary.totalEvents += row.count;
      if (row._id === "order_created") summary.ordersCreated += row.count;
      if (["payment_verified", "webhook_captured", "manual_mark_paid"].includes(row._id)) {
        summary.verifiedCount += row.count;
      }
      if (row._id === "checkout_dismissed") summary.dismissedCount += row.count;
      if (["order_failed", "payment_failed", "signature_mismatch", "webhook_failed"].includes(row._id)) {
        summary.failedCount += row.count;
      }
    }

    let gateway = {
      connected: false,
      mode: "unknown",
      payments: [],
      orders: [],
      error: "",
    };

    if (includeGateway) {
      try {
        const { client, keyId } = createRazorpayClient();
        const mode = keyId.startsWith("rzp_live_") ? "live" : keyId.startsWith("rzp_test_") ? "test" : "unknown";
        const [payRes, ordRes] = await Promise.allSettled([
          client.payments.all({ count: 25 }),
          client.orders.all({ count: 25 }),
        ]);

        const rawPayments = payRes.status === "fulfilled" ? payRes.value?.items || [] : [];
        const rawOrders = ordRes.status === "fulfilled" ? ordRes.value?.items || [] : [];
        const gwError =
          payRes.status === "rejected"
            ? payRes.reason?.error?.description || payRes.reason?.message || "Could not fetch Razorpay payments."
            : ordRes.status === "rejected"
            ? ordRes.reason?.error?.description || ordRes.reason?.message || ""
            : "";

        gateway = {
          connected: payRes.status === "fulfilled" || ordRes.status === "fulfilled",
          mode,
          error: gwError,
          payments: rawPayments.map((p) => ({
            id: p.id,
            orderId: p.order_id || "",
            amountPaise: p.amount || 0,
            currency: p.currency || "INR",
            status: p.status || "",
            method: p.method || "",
            vpa: p.vpa || "",
            bank: p.bank || "",
            wallet: p.wallet || "",
            email: p.email || "",
            contact: p.contact || "",
            feePaise: p.fee || 0,
            taxPaise: p.tax || 0,
            errorCode: p.error_code || "",
            errorReason: p.error_reason || "",
            errorDescription: p.error_description || "",
            description: p.description || "",
            businessName: p.notes?.businessName || "",
            createdAt: p.created_at ? new Date(p.created_at * 1000).toISOString() : null,
          })),
          orders: rawOrders.map((o) => ({
            id: o.id,
            receipt: o.receipt || "",
            amountPaise: o.amount || 0,
            amountPaidPaise: o.amount_paid || 0,
            currency: o.currency || "INR",
            status: o.status || "",
            attempts: o.attempts || 0,
            businessName: o.notes?.businessName || "",
            createdAt: o.created_at ? new Date(o.created_at * 1000).toISOString() : null,
          })),
        };
      } catch (gwErr) {
        gateway.error = gwErr?.message || "Razorpay keys not configured.";
      }
    }

    return apiSuccess({
      logs,
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      gateway,
    });
  } catch (error) {
    console.error("[ADMIN PAYMENTS] Fetch failed:", error?.message || error);
    return apiError("Unable to load Razorpay payment logs.", 500);
  }
}
