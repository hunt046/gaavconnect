import mongoose from "mongoose";

const LeadActivitySchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: [
        "created",
        "updated",
        "status_change",
        "verification_change",
        "note_added",
        "contact_attempt",
        "follow_up_scheduled",
        "duplicate_flagged",
      ],
      required: true,
    },
    summary: { type: String, required: true, trim: true },
    actor: { type: String, trim: true, default: "admin" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

LeadActivitySchema.index({ leadId: 1, createdAt: -1 });

export default mongoose.models.LeadActivity ||
  mongoose.model("LeadActivity", LeadActivitySchema);
