import { z } from "zod";
import { detectVideoSourceType, NEGOTIATION_LABELS, slugifyPropertyTitle } from "./helpers.js";

const isHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((val) => !val || isHttpUrl(val), "Enter a valid HTTP or HTTPS URL.")
  .optional()
  .default("");

const mediaImageSchema = z
  .object({
    url: z
      .string()
      .trim()
      .max(2048)
      .refine((val) => isHttpUrl(val) || val.startsWith("/"), "Invalid image URL."),
    publicId: z.string().trim().max(300).optional().default(""),
    alt: z.string().trim().max(200).optional().default(""),
  })
  .strict();

const mediaVideoSchema = z
  .object({
    url: z
      .string()
      .trim()
      .max(2048)
      .refine((val) => isHttpUrl(val), "Enter a valid HTTP/HTTPS video or YouTube URL."),
    publicId: z.string().trim().max(300).optional().default(""),
    title: z.string().trim().max(160).optional().default(""),
    sourceType: z.enum(["youtube", "cloudinary", "external"]).optional(),
  })
  .strict()
  .transform((video) => ({
    ...video,
    sourceType: video.sourceType || detectVideoSourceType(video.url),
  }));

const coordinatesSchema = z
  .object({
    latitude: z.number().min(-90).max(90).nullable().optional().default(null),
    longitude: z.number().min(-180).max(180).nullable().optional().default(null),
  })
  .strict()
  .refine(
    ({ latitude, longitude }) =>
      (latitude === null && longitude === null) ||
      (typeof latitude === "number" && typeof longitude === "number"),
    { message: "Both latitude and longitude must be provided together." }
  );

const MICRO_MARKETS = ["vaitarna", "bhavali", "bhandardara", "ghoti", "igatpuri", "nashik_other"];
const PROPERTY_TYPES = ["lake_touch", "agricultural", "farmhouse", "na_plot", "commercial", "resort_land"];
const NEGOTIATION_MODES = ["open", "slightly_negotiable", "fixed"];
const STATUSES = ["published", "draft", "under_offer", "sold"];

export const propertyCreateSchema = z
  .object({
    title: z.string().trim().min(3, "Title must be at least 3 characters.").max(180),
    slug: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((val) => (val ? slugifyPropertyTitle(val) : "")),
    tagline: z.string().trim().max(240).optional().default(""),
    description: z.string().trim().max(10000).optional().default(""),

    microMarket: z.enum(MICRO_MARKETS).default("vaitarna"),
    propertyType: z.enum(PROPERTY_TYPES).default("agricultural"),
    locationText: z.string().trim().min(2, "Location is required.").max(200),
    village: z.string().trim().max(120).optional().default(""),
    taluka: z.string().trim().max(120).optional().default("Igatpuri"),
    district: z.string().trim().max(120).optional().default("Nashik District"),

    totalLand: z.string().trim().max(120).optional().default(""),
    landForSale: z.string().trim().min(1, "Land available for sale is required.").max(120),
    expectedPrice: z.string().trim().min(1, "Expected price is required.").max(140),
    priceNumericLakhs: z.number().min(0).nullable().optional().default(null),
    negotiationStatus: z.enum(NEGOTIATION_MODES).default("open"),
    negotiationLabel: z.string().trim().max(100).optional(),

    specialFeature: z.string().trim().max(200).optional().default(""),
    connectivity: z.string().trim().max(300).optional().default(""),
    legalStatus: z.string().trim().max(240).optional().default("7/12 Satbara Title Verification Support"),
    roadAccess: z.string().trim().max(200).optional().default(""),
    waterElectricity: z.string().trim().max(200).optional().default(""),
    highlights: z.array(z.string().trim().min(1).max(200)).max(20).optional().default([]),

    googleMapsUrl: optionalUrl,
    coordinates: coordinatesSchema.optional().default({ latitude: null, longitude: null }),

    coverImage: mediaImageSchema.nullable().optional().default(null),
    images: z.array(mediaImageSchema).max(20).optional().default([]),
    videos: z.array(mediaVideoSchema).max(10).optional().default([]),

    contactPhone: z.string().trim().max(30).optional().default("9373545169"),
    contactWhatsapp: z.string().trim().max(30).optional().default("919373545169"),

    status: z.enum(STATUSES).default("published"),
    isFeatured: z.boolean().optional().default(true),
    priority: z.number().int().min(0).max(1000).optional().default(10),

    seo: z
      .object({
        title: z.string().trim().max(120).optional().default(""),
        description: z.string().trim().max(240).optional().default(""),
        noIndex: z.boolean().optional().default(false),
      })
      .strict()
      .optional()
      .default({ title: "", description: "", noIndex: false }),
  })
  .strict()
  .transform((data) => {
    const slug = data.slug || slugifyPropertyTitle(data.title);
    const negotiationLabel =
      data.negotiationLabel?.trim() ||
      NEGOTIATION_LABELS[data.negotiationStatus] ||
      "Open to Negotiation";
    return {
      ...data,
      slug,
      negotiationLabel,
    };
  });

export const propertyUpdateSchema = z
  .object({
    title: z.string().trim().min(3).max(180).optional(),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(200)
      .transform((val) => slugifyPropertyTitle(val))
      .optional(),
    tagline: z.string().trim().max(240).optional(),
    description: z.string().trim().max(10000).optional(),

    microMarket: z.enum(MICRO_MARKETS).optional(),
    propertyType: z.enum(PROPERTY_TYPES).optional(),
    locationText: z.string().trim().min(2).max(200).optional(),
    village: z.string().trim().max(120).optional(),
    taluka: z.string().trim().max(120).optional(),
    district: z.string().trim().max(120).optional(),

    totalLand: z.string().trim().max(120).optional(),
    landForSale: z.string().trim().min(1).max(120).optional(),
    expectedPrice: z.string().trim().min(1).max(140).optional(),
    priceNumericLakhs: z.number().min(0).nullable().optional(),
    negotiationStatus: z.enum(NEGOTIATION_MODES).optional(),
    negotiationLabel: z.string().trim().max(100).optional(),

    specialFeature: z.string().trim().max(200).optional(),
    connectivity: z.string().trim().max(300).optional(),
    legalStatus: z.string().trim().max(240).optional(),
    roadAccess: z.string().trim().max(200).optional(),
    waterElectricity: z.string().trim().max(200).optional(),
    highlights: z.array(z.string().trim().min(1).max(200)).max(20).optional(),

    googleMapsUrl: optionalUrl.optional(),
    coordinates: coordinatesSchema.optional(),

    coverImage: mediaImageSchema.nullable().optional(),
    images: z.array(mediaImageSchema).max(20).optional(),
    videos: z.array(mediaVideoSchema).max(10).optional(),

    contactPhone: z.string().trim().max(30).optional(),
    contactWhatsapp: z.string().trim().max(30).optional(),

    status: z.enum(STATUSES).optional(),
    isFeatured: z.boolean().optional(),
    priority: z.number().int().min(0).max(1000).optional(),

    seo: z
      .object({
        title: z.string().trim().max(120).optional().default(""),
        description: z.string().trim().max(240).optional().default(""),
        noIndex: z.boolean().optional().default(false),
      })
      .strict()
      .optional(),
  })
  .strict();
