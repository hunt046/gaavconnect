import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Pre-aggregated daily metrics for Om Shinde's personal portfolio (omshinde.site).
 * Stored as 1 lightweight document per day for fast aggregation and minimal database footprint.
 */
const portfolioDailyMetricSchema = new Schema(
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
        resumeDownloads: {
            type: Number,
            default: 0,
            min: 0,
        },
        projectClicks: {
            type: Number,
            default: 0,
            min: 0,
        },
        contactClicks: {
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
        projects: {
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
        collection: "portfolio_daily_metrics",
    }
);

portfolioDailyMetricSchema.index({ date: -1 });

export default mongoose.models.PortfolioDailyMetric ||
    mongoose.model("PortfolioDailyMetric", portfolioDailyMetricSchema);
