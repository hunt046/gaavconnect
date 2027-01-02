import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Compact event log for individual tool activities (views, operations, downloads).
 * Contains a 90-day automatic TTL index to guarantee minimal database storage.
 */
const toolUsageEventSchema = new Schema(
    {
        toolId: {
            type: String,
            required: true,
            default: "pdf",
            index: true,
        },
        action: {
            type: String,
            enum: ["view", "operation", "download"],
            required: true,
            index: true,
        },
        toolType: {
            type: String,
            default: "all",
            index: true,
            maxlength: 50,
        },
        fileCount: {
            type: Number,
            default: 1,
            min: 0,
        },
        inputBytes: {
            type: Number,
            default: 0,
            min: 0,
        },
        outputBytes: {
            type: Number,
            default: 0,
            min: 0,
        },
        savedBytes: {
            type: Number,
            default: 0,
            min: 0,
        },
        deviceType: {
            type: String,
            enum: ["mobile", "desktop", "tablet", "unknown"],
            default: "unknown",
            index: true,
        },
        visitorHash: {
            type: String,
            maxlength: 64,
            default: "",
            index: true,
        },
        sessionId: {
            type: String,
            maxlength: 64,
            default: "",
        },
        userTier: {
            type: String,
            enum: ["free", "paid"],
            default: "free",
            index: true,
        },
        proPassId: {
            type: String,
            maxlength: 64,
            default: "",
        },
        timestamp: {
            type: Date,
            default: Date.now,
            required: true,
            index: true,
        },
    },
    {
        versionKey: false,
        timestamps: false,
        collection: "tool_usage_events",
    }
);

// High-efficiency compound index for chronological queries
toolUsageEventSchema.index({ toolId: 1, timestamp: -1 });
toolUsageEventSchema.index({ toolId: 1, action: 1, timestamp: -1 });
toolUsageEventSchema.index({ userTier: 1, timestamp: -1 });

// Automatic 90-day TTL data retention (in seconds)
toolUsageEventSchema.index(
    { timestamp: 1 },
    { expireAfterSeconds: 90 * 24 * 60 * 60, name: "tool_events_ttl_90d" }
);

export default mongoose.models.ToolUsageEvent ||
    mongoose.model("ToolUsageEvent", toolUsageEventSchema);
