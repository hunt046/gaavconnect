import mongoose from "mongoose";

const AIUsageLogSchema = new mongoose.Schema(
  {
    provider: { type: String, trim: true, default: "sarvam" },
    model: { type: String, trim: true, default: "sarvam-m" },
    requestCount: { type: Number, default: 0 },
    inputTokens: { type: Number, default: 0 },
    outputTokens: { type: Number, default: 0 },
    estimatedCostInr: { type: Number, default: 0 },
    failedRequests: { type: Number, default: 0 },
    dateKey: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.AIUsageLog ||
  mongoose.model("AIUsageLog", AIUsageLogSchema);
