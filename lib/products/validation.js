import { z } from "zod";

const isHttpUrl = (value) => {
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol);
    } catch {
        return false;
    }
};

export const affiliateProductSchema = z.object({
    title: z.string().trim().min(2, "Title must be at least 2 characters").max(160),
    tagline: z.string().trim().max(240).optional().default(""),
    description: z.string().trim().max(1500).optional().default(""),
    price: z.number().min(0, "Price must be a positive number"),
    originalPrice: z.number().min(0).optional().nullable(),
    badge: z.string().trim().max(60).optional().default("Verified Pick"),
    affiliateUrl: z
        .string()
        .trim()
        .max(2048)
        .refine((val) => isHttpUrl(val), {
            message: "A valid HTTP or HTTPS affiliate URL is required",
        }),
    image: z.object({
        url: z.string().trim().max(2048).optional().default(""),
        publicId: z.string().trim().max(300).optional().default(""),
        alt: z.string().trim().max(200).optional().default(""),
    }).optional().default({ url: "", publicId: "", alt: "" }),
    placement: z.enum(["all", "tools", "exam", "travel", "directory", "home"]).default("all"),
    category: z.string().trim().max(80).optional().default("general"),
    status: z.enum(["active", "paused"]).default("active"),
    priority: z.number().int().min(0).max(100).default(10),
}).strict();

export const affiliateProductUpdateSchema = z.object({
    title: z.string().trim().min(2).max(160).optional(),
    tagline: z.string().trim().max(240).optional(),
    description: z.string().trim().max(1500).optional(),
    price: z.number().min(0).optional(),
    originalPrice: z.number().min(0).optional().nullable(),
    badge: z.string().trim().max(60).optional(),
    affiliateUrl: z
        .string()
        .trim()
        .max(2048)
        .refine((val) => !val || isHttpUrl(val), {
            message: "A valid HTTP or HTTPS affiliate URL is required",
        })
        .optional(),
    image: z.object({
        url: z.string().trim().max(2048).optional().default(""),
        publicId: z.string().trim().max(300).optional().default(""),
        alt: z.string().trim().max(200).optional().default(""),
    }).optional(),
    placement: z.enum(["all", "tools", "exam", "travel", "directory", "home"]).optional(),
    category: z.string().trim().max(80).optional(),
    status: z.enum(["active", "paused"]).optional(),
    priority: z.number().int().min(0).max(100).optional(),
}).strict();
