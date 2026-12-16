import mongoose from "mongoose";

export const LEAD_STATUSES = [
  "New",
  "Under Review",
  "Verified",
  "Contacted",
  "Interested",
  "Follow-up Required",
  "Converted",
  "Rejected",
];

export const LEAD_QUALITIES = ["Hot", "Warm", "Cold"];

export const VERIFICATION_STATUSES = [
  "Unverified",
  "Source Verified",
  "Business Verified",
  "Contact Verified",
  "Admin Approved",
  "Needs Review",
];

const LeadSchema = new mongoose.Schema(
  {
    personName: { type: String, trim: true, default: "" },
    businessName: { type: String, trim: true, default: "" },
    businessCategory: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    normalizedPhone: { type: String, trim: true, index: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    normalizedEmail: { type: String, trim: true, lowercase: true, index: true, default: "" },
    websiteUrl: { type: String, trim: true, default: "" },
    websiteDomain: { type: String, trim: true, lowercase: true, index: true, default: "" },

    city: { type: String, trim: true, default: "Nashik", index: true },
    state: { type: String, trim: true, default: "Maharashtra" },
    country: { type: String, trim: true, default: "India" },
    locality: { type: String, trim: true, default: "" },

    requiredService: { type: String, required: true, trim: true, index: true },
    requirementDescription: { type: String, trim: true, default: "" },
    originalPostTitle: { type: String, trim: true, default: "" },
    buyingIntentEvidence: { type: String, trim: true, default: "" },
    intentType: {
      type: String,
      enum: ["Active Buyer", "Potential Prospect"],
      default: "Potential Prospect",
    },

    sourcePlatform: { type: String, trim: true, default: "Manual Entry", index: true },
    sourceUrl: { type: String, trim: true, index: true, default: "" },
    sourcePublishedAt: { type: Date, default: null },
    discoveredAt: { type: Date, default: Date.now, index: true },
    lastVerifiedAt: { type: Date, default: null },

    leadScore: { type: Number, min: 0, max: 100, default: 0, index: true },
    leadQuality: { type: String, enum: LEAD_QUALITIES, default: "Cold", index: true },
    dataConfidenceScore: { type: Number, min: 0, max: 100, default: 50 },
    scoringReasons: { type: [String], default: [] },
    aiSummary: { type: String, trim: true, default: "" },

    leadStatus: { type: String, enum: LEAD_STATUSES, default: "New", index: true },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "Unverified",
      index: true,
    },
    assignedAdmin: { type: String, trim: true, default: "" },
    internalNotes: { type: String, trim: true, default: "" },
    outreachDraft: { type: String, trim: true, default: "" },
    nextFollowUpDate: { type: Date, default: null, index: true },

    isDuplicate: { type: Boolean, default: false, index: true },
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", default: null },
    duplicateMatchReason: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

LeadSchema.index({ createdAt: -1 });
LeadSchema.index({ leadQuality: 1, leadStatus: 1, city: 1 });

export default mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
