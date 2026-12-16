import mongoose from "mongoose";

export const RESEARCH_STATUSES = [
  "Pending",
  "Running",
  "Completed",
  "Partially Completed",
  "Failed",
  "Cancelled",
];

const ResearchHistorySchema = new mongoose.Schema(
  {
    researchId: { type: String, required: true, unique: true, trim: true },
    targetCity: { type: String, trim: true, default: "Nashik" },
    targetState: { type: String, trim: true, default: "Maharashtra" },
    targetCountry: { type: String, trim: true, default: "India" },
    selectedServices: { type: [String], default: [] },
    searchKeywords: { type: [String], default: [] },
    sourcesChecked: { type: [String], default: [] },
    leadsDiscovered: { type: Number, default: 0 },
    leadsAccepted: { type: Number, default: 0 },
    duplicateRecords: { type: Number, default: 0 },
    failedSources: {
      type: [{ source: String, reason: String }],
      default: [],
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
    status: { type: String, enum: RESEARCH_STATUSES, default: "Pending", index: true },
    aiRequests: { type: Number, default: 0 },
    tokenConsumption: { type: Number, default: 0 },
    estimatedApiCostInr: { type: Number, default: 0 },
    triggeredBy: { type: String, trim: true, default: "admin" },
  },
  { timestamps: true }
);

ResearchHistorySchema.index({ createdAt: -1 });

export default mongoose.models.ResearchHistory ||
  mongoose.model("ResearchHistory", ResearchHistorySchema);
