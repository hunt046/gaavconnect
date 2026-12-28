import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Pre-aggregated daily metrics for FitLedger Gym Billing OS (fitledger.gaavconnect.in).
 * Tracks both outbound referral/promo clicks from gaavconnect.in and cross-origin app telemetry.
 */
const fitLedgerDailyMetricSchema = new Schema(
    {
        date: {
            type: String, // "YYYY-MM-DD" (IST)
            required: true,
            unique: true,
            index: true,
        },
        gaavconnectClicks: {
            type: Number,
            default: 0,
            min: 0,
        },
        pricingClicks: {
            type: Number,
            default: 0,
            min: 0,
        },
        pageViews: {
            type: Number,
            default: 0,
            min: 0,
        },
        signups: {
            type: Number,
            default: 0,
            min: 0,
        },
        demos: {
            type: Number,
            default: 0,
            min: 0,
        },
        billingActions: {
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
        placements: {
            type: Schema.Types.Mixed,
            default: () => ({}),
        },
        sourcePages: {
            type: Schema.Types.Mixed,
            default: () => ({}),
        },
        pages: {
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
        collection: "fitledger_daily_metrics",
    }
);

fitLedgerDailyMetricSchema.index({ date: -1 });

export default mongoose.models.FitLedgerDailyMetric ||
    mongoose.model("FitLedgerDailyMetric", fitLedgerDailyMetricSchema);
