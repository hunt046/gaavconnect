import mongoose from "mongoose";

const { Schema } = mongoose;

const mediaImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    publicId: { type: String, trim: true, maxlength: 300, default: "" },
    alt: { type: String, trim: true, maxlength: 200, default: "" },
  },
  { _id: false }
);

const mediaVideoSchema = new Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    publicId: { type: String, trim: true, maxlength: 300, default: "" },
    title: { type: String, trim: true, maxlength: 160, default: "" },
    sourceType: {
      type: String,
      enum: ["youtube", "cloudinary", "external"],
      default: "external",
    },
  },
  { _id: false }
);

const propertySchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: 200,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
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
      maxlength: 10000,
      default: "",
    },

    // Classification & Location
    microMarket: {
      type: String,
      enum: ["vaitarna", "bhavali", "bhandardara", "ghoti", "igatpuri", "nashik_other"],
      default: "vaitarna",
      required: true,
      index: true,
    },
    propertyType: {
      type: String,
      enum: ["lake_touch", "agricultural", "farmhouse", "na_plot", "commercial", "resort_land"],
      default: "agricultural",
      required: true,
      index: true,
    },
    locationText: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    village: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    taluka: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "Igatpuri",
    },
    district: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "Nashik District",
    },

    // Land Measurements & Pricing
    totalLand: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    landForSale: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    expectedPrice: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    priceNumericLakhs: {
      type: Number,
      min: 0,
      default: null,
    },
    negotiationStatus: {
      type: String,
      enum: ["open", "slightly_negotiable", "fixed"],
      default: "open",
    },
    negotiationLabel: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "Open to Negotiation",
    },

    // Key Selling Details
    specialFeature: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    connectivity: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    legalStatus: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "7/12 Satbara Title Verification Support",
    },
    roadAccess: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    waterElectricity: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    highlights: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      default: [],
      validate: (items) => items.length <= 20,
    },

    // Google Maps & Coordinates
    googleMapsUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },
    coordinates: {
      latitude: { type: Number, min: -90, max: 90, default: null },
      longitude: { type: Number, min: -180, max: 180, default: null },
    },

    // Media Assets (Photos & Videos)
    coverImage: {
      type: mediaImageSchema,
      default: null,
    },
    images: {
      type: [mediaImageSchema],
      default: [],
      validate: (items) => items.length <= 20,
    },
    videos: {
      type: [mediaVideoSchema],
      default: [],
      validate: (items) => items.length <= 10,
    },

    // Contact Overrides (defaults to GaavConnect Real Estate Advisory Desk)
    contactPhone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "9373545169",
    },
    contactWhatsapp: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "919373545169",
    },

    // Publication, Featured & Metrics
    status: {
      type: String,
      enum: ["published", "draft", "under_offer", "sold"],
      default: "published",
      required: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: true,
      index: true,
    },
    priority: {
      type: Number,
      default: 10,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    whatsappClicks: {
      type: Number,
      default: 0,
      min: 0,
    },

    // SEO Metadata
    seo: {
      title: { type: String, trim: true, maxlength: 120, default: "" },
      description: { type: String, trim: true, maxlength: 240, default: "" },
      noIndex: { type: Boolean, default: false },
    },

    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: false },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

propertySchema.index({ status: 1, isFeatured: -1, priority: -1, createdAt: -1 });
propertySchema.index({ microMarket: 1, propertyType: 1, status: 1 });

export default mongoose.models.Property || mongoose.model("Property", propertySchema);
