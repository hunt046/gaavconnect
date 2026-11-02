import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
    {
        url: { type: String, trim: true, maxlength: 2048, default: "" },
        publicId: { type: String, trim: true, maxlength: 300, default: "" },
        alt: { type: String, trim: true, maxlength: 200, default: "" },
    },
    { _id: false }
);

const schema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 160,
        },
        tagline: {
            type: String,
            trim: true,
            maxlength: 240,
            default: "",
        },
        description: {
            type: String,
            trim: true,
            maxlength: 1500,
            default: "",
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        originalPrice: {
            type: Number,
            min: 0,
            default: null,
        },
        badge: {
            type: String,
            trim: true,
            maxlength: 60,
            default: "Verified Pick",
        },
        affiliateUrl: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2048,
        },
        image: {
            type: imageSchema,
            default: () => ({ url: "", publicId: "", alt: "" }),
        },
        placement: {
            type: String,
            enum: ["all", "tools", "exam", "travel", "directory", "home"],
            default: "all",
            index: true,
        },
        category: {
            type: String,
            trim: true,
            maxlength: 80,
            default: "general",
            index: true,
        },
        status: {
            type: String,
            enum: ["active", "paused"],
            default: "active",
            index: true,
        },
        priority: {
            type: Number,
            default: 10,
            index: true,
        },
        clicks: {
            type: Number,
            default: 0,
            min: 0,
        },
        views: {
            type: Number,
            default: 0,
            min: 0,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

schema.index({ status: 1, placement: 1, priority: -1, createdAt: -1 });

export default mongoose.models.AffiliateProduct || mongoose.model("AffiliateProduct", schema);

