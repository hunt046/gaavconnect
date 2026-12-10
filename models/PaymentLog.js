import mongoose from "mongoose";

const { Schema } = mongoose;

const paymentLogSchema = new Schema(
  {
    event: {
      type: String,
      enum: [
        "order_created",
        "order_failed",
        "checkout_dismissed",
        "payment_failed",
        "signature_mismatch",
        "payment_verified",
        "manual_mark_paid",
        "webhook_captured",
        "webhook_failed",
        "webhook_refund",
      ],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["info", "warning", "success", "error"],
      default: "info",
      index: true,
    },
    submission: {
      type: Schema.Types.ObjectId,
      ref: "BusinessSubmission",
      default: null,
      index: true,
    },
    business: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      default: null,
      index: true,
    },
    businessName: { type: String, trim: true, maxlength: 160, default: "" },
    contactName: { type: String, trim: true, maxlength: 120, default: "" },
    email: { type: String, trim: true, maxlength: 254, default: "" },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    planCode: { type: String, trim: true, maxlength: 60, default: "" },
    planLabel: { type: String, trim: true, maxlength: 120, default: "" },
    amountPaise: { type: Number, default: 0 },
    currency: { type: String, trim: true, maxlength: 10, default: "INR" },
    razorpayOrderId: { type: String, trim: true, maxlength: 100, default: "", index: true },
    razorpayPaymentId: { type: String, trim: true, maxlength: 100, default: "", index: true },
    method: { type: String, trim: true, maxlength: 40, default: "" },
    errorCode: { type: String, trim: true, maxlength: 100, default: "" },
    errorReason: { type: String, trim: true, maxlength: 200, default: "" },
    errorDescription: { type: String, trim: true, maxlength: 500, default: "" },
    maskedIp: { type: String, trim: true, maxlength: 64, default: "" },
    details: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true, versionKey: false }
);

paymentLogSchema.index({ createdAt: -1 });
paymentLogSchema.index({ status: 1, createdAt: -1 });

if (mongoose.models.PaymentLog) {
  delete mongoose.models.PaymentLog;
}

export default mongoose.model("PaymentLog", paymentLogSchema);
