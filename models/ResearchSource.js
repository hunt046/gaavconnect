import mongoose from "mongoose";

const ResearchSourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: {
      type: String,
      enum: [
        "Search Index",
        "Business Forum",
        "Classifieds",
        "Community Discussion",
        "Business Directory",
        "RSS Feed",
        "Manual / Direct",
      ],
      default: "Manual / Direct",
    },
    baseUrl: { type: String, trim: true, default: "" },
    enabled: { type: Boolean, default: true, index: true },
    rateLimitPerMin: { type: Number, default: 10 },
    totalDiscovered: { type: Number, default: 0 },
    totalAccepted: { type: Number, default: 0 },
    lastCheckedAt: { type: Date, default: null },
    lastError: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.ResearchSource ||
  mongoose.model("ResearchSource", ResearchSourceSchema);
