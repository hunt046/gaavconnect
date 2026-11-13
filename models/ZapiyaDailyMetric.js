import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Pre-aggregated daily metrics for Zapiya ATS Resume Builder (zapiya.com).
 * Stored as 1 lightweight document per day for fast aggregation and minimal database footprint.
 */
const zapiyaDailyMetricSchema = new Schema(
    {
        date: {
            type: String, // "YYYY-MM-DD"
            required: true,
            unique: true,
            index: true,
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
        pdfDownloads: {
            type: Number,
            default: 0,
            min: 0,
        },
        edits: {
            type: Number,
            default: 0,
            min: 0,
        },
        devices: {
            mobile: { type: Number, default: 0, min: 0 },
            desktop: { type: Number, default: 0, min: 0 },
            tablet: { type: Number, default: 0, min: 0 },
            unknown: { type: Number, default: 0, min: 0 },
        },
        pages: {
            type: Schema.Types.Mixed,
            default: () => ({}),
        },
        templates: {
            type: Schema.Types.Mixed,
            default: () => ({}),
        },
        referrers: {
            type: Schema.Types.Mixed,
            default: () => ({}),
        },
        locations: {
            type: Schema.Types.Mixed,
            default: () => ({}),
        },
        countries: {
            type: Schema.Types.Mixed,
            default: () => ({}),
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        versionKey: false,
        timestamps: false,
        collection: "zapiya_daily_metrics",
    }
);

zapiyaDailyMetricSchema.index({ date: -1 });

export default mongoose.models.ZapiyaDailyMetric ||
    mongoose.model("ZapiyaDailyMetric", zapiyaDailyMetricSchema);
