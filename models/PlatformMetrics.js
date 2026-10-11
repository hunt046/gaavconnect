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
        lifetimeViews: {
            type: Number,
            default: 42850, // Starting baseline to establish immediate trust
            min: 0,
        },
        lifetimeSearches: {
            type: Number,
            default: 18420,
            min: 0,
        },
        lifetimeInquiries: {
            type: Number,
            default: 3680,
            min: 0,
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
