import mongoose from "mongoose";

const ToolProPassSchema = new mongoose.Schema(
  {
    phone: { type: String, trim: true, index: true, default: "" },
    email: { type: String, trim: true, lowercase: true, index: true, default: "" },
    planId: { type: String, enum: ["day_15", "month_49"], default: "month_49" },
    planLabel: { type: String, trim: true, default: "Tools Pro Pass (₹49 / 30 Days)" },
    razorpayOrderId: { type: String, required: true, trim: true },
    razorpayPaymentId: { type: String, required: true, unique: true, trim: true },
    amountInr: { type: Number, required: true, default: 49 },
    status: { type: String, enum: ["active", "expired"], default: "active" },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.ToolProPass ||
  mongoose.model("ToolProPass", ToolProPassSchema);
