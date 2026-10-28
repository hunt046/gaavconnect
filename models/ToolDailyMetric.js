import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Ultra-lightweight daily pre-aggregated counters for public tools (e.g. SafeDocs PDF Toolkit).
 * Stored as 1 small document (~300 bytes) per tool per day.
 * 365 days = ~100 KB total database footprint per year.
 */
const toolDailyMetricSchema = new Schema(
    {
        date: {
            type: String, // "YYYY-MM-DD"
            required: true,
            index: true,
        },
        toolId: {
            type: String, // "pdf" or "all"
            required: true,
            index: true,
            default: "pdf",
        },
        toolName: {
            type: String,
            default: "SafeDocs PDF Toolkit",
        },
        pageViews: {
            type: Number,
            default: 0,
            min: 0,
        },
        uniqueVisitors: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalOperations: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalDownloads: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalBytesSaved: {
            type: Number,
            default: 0,
            min: 0,
        },
        operations: {
            merge: {
                count: { type: Number, default: 0, min: 0 },
                fileCount: { type: Number, default: 0, min: 0 },
                downloads: { type: Number, default: 0, min: 0 },
            },
            img2pdf: {
                count: { type: Number, default: 0, min: 0 },
                fileCount: { type: Number, default: 0, min: 0 },
                downloads: { type: Number, default: 0, min: 0 },
            },
            compress: {
                count: { type: Number, default: 0, min: 0 },
                fileCount: { type: Number, default: 0, min: 0 },
                bytesSaved: { type: Number, default: 0, min: 0 },
                downloads: { type: Number, default: 0, min: 0 },
            },
        },
        devices: {
            mobile: { type: Number, default: 0, min: 0 },
            desktop: { type: Number, default: 0, min: 0 },
            tablet: { type: Number, default: 0, min: 0 },
            unknown: { type: Number, default: 0, min: 0 },
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        versionKey: false,
        timestamps: false,
        collection: "tool_daily_metrics",
    }
);

// Compound index guaranteeing 1 unique record per tool per day
toolDailyMetricSchema.index({ date: 1, toolId: 1 }, { unique: true });
toolDailyMetricSchema.index({ toolId: 1, date: -1 });

export default mongoose.models.ToolDailyMetric ||
    mongoose.model("ToolDailyMetric", toolDailyMetricSchema);
