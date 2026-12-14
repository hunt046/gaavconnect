import mongoose from "mongoose";

const ToolDailyQuotaSchema = new mongoose.Schema(
  {
    ipHash: { type: String, required: true },
    dateKey: { type: String, required: true },
    count: { type: Number, required: true, default: 0 },
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 48 },
  },
  { versionKey: false }
);

ToolDailyQuotaSchema.index({ ipHash: 1, dateKey: 1 }, { unique: true });

export default mongoose.models.ToolDailyQuota ||
  mongoose.model("ToolDailyQuota", ToolDailyQuotaSchema);
