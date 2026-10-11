import mongoose from "mongoose";

const { Schema } = mongoose;

const platformMetricsSchema = new Schema(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            default: "global",
        },
        mode: {
            type: String,
            enum: ["baseline_plus_real", "pure_real"],
            default: "baseline_plus_real",
        },
        // Admin-configurable baseline offsets
        baselineViews: {
            type: Number,
            default: 12500,
            min: 0,
        },
        // Organic real views tracked automatically from live visits
        realViews: {
            type: Number,
            default: 0,
            min: 0,
        },
        baselineSearches: {
            type: Number,
            default: 4200,
            min: 0,
        },
        realSearches: {
            type: Number,
            default: 0,
            min: 0,
        },
        baselineInquiries: {
            type: Number,
            default: 850,
            min: 0,
        },
        realInquiries: {
            type: Number,
            default: 0,
            min: 0,
        },
        // Legacy fields maintained for backward compatibility
        lifetimeViews: {
            type: Number,
            default: 12500,
            min: 0,
        },
        lifetimeSearches: {
            type: Number,
            default: 4200,
            min: 0,
        },
        lifetimeInquiries: {
            type: Number,
            default: 850,
            min: 0,
        },
        // Public visibility toggle for social proof banner
        isVisible: {
            type: Boolean,
            default: true,
        },
        lastUpdated: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

export default mongoose.models.PlatformMetrics ||
    mongoose.model("PlatformMetrics", platformMetricsSchema);
