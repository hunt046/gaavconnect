import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import Category from "@/models/Category";
import Location from "@/models/Location";
import { getPrimaryLocationTerm } from "@/lib/business/location-search";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getCache, setCache, createQueryHash, CACHE_TTL } from "@/lib/cache/redis";
import { isBrandQuery } from "@/lib/seo/keywords";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 12;

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parsePositiveInteger(value, fallback, maximum) {
    if (value === null || value === "") return fallback;
    if (!/^\d+$/.test(value)) return null;

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
        return null;
    }

    return parsed;
}

async function resolveActiveReference(Model, value, label) {
    if (!value) return { filter: null, error: null };

    const query = mongoose.isValidObjectId(value)
        ? { _id: value, status: "active" }
        : { slug: value.toLowerCase(), status: "active" };

    const record = await Model.findOne(query).select("_id").lean().exec();

    if (!record) {
        return {
            filter: null,
            error: apiError(`Active ${label} not found.`, 404),
        };
    }

    return { filter: record._id, error: null };
}

// In-memory caching for active category & location IDs to avoid 2 DB roundtrips on every search
let cachedActiveRefs = null;
let cachedActiveRefsAt = 0;
const ACTIVE_REFS_TTL = 60000; // 60 seconds

async function getCachedActiveRefs() {
    const now = Date.now();
    if (cachedActiveRefs && (now - cachedActiveRefsAt) < ACTIVE_REFS_TTL) {
        return cachedActiveRefs;
    }
    const [activeCategoryIds, activeLocationIds] = await Promise.all([
        Category.find({ status: "active" }).distinct("_id").exec(),
        Location.find({ status: "active" }).distinct("_id").exec(),
    ]);
    cachedActiveRefs = { activeCategoryIds, activeLocationIds };
    cachedActiveRefsAt = now;
    return cachedActiveRefs;
}

// In-memory query cache for instant sub-millisecond search responses
const memorySearchCache = new Map();
const MEMORY_SEARCH_TTL = 45000; // 45 seconds
const MAX_SEARCH_CACHE_SIZE = 250;

/**
 * GET /api/businesses
 *
 * Public discovery endpoint. Only published businesses with active
 * categories and locations are returned.
 */
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const page = parsePositiveInteger(
            searchParams.get("page"),
            1,
            Number.MAX_SAFE_INTEGER
        );
        const limit = parsePositiveInteger(
            searchParams.get("limit"),
            DEFAULT_LIMIT,
            MAX_LIMIT
        );

        if (page === null) {
            return apiError("Page must be a positive integer.", 400);
        }

        if (limit === null) {
            return apiError(`Limit must be between 1 and ${MAX_LIMIT}.`, 400);
        }

        const q = (searchParams.get("q") || "").trim();
        const businessType = (searchParams.get("businessType") || "").trim();
        const categoryValue = (searchParams.get("category") || "").trim();
        const locationValue = (searchParams.get("location") || "").trim();
        const locationText = (searchParams.get("locationText") || "").trim();

        if (locationText.length > 120) return apiError("Location search must be 120 characters or fewer.", 400);

        if (q.length > 100) {
            return apiError("Search query must be 100 characters or fewer.", 400);
        }

        if (businessType && ![
            "business",
            "restaurant",
            "hotel",
            "professional_service",
            "healthcare",
            "retail",
            "tourism",
            "attraction",
            "guide",
            "event_venue",
            "other",
        ].includes(businessType)) {
            return apiError("Invalid businessType filter.", 400);
        }

        const queryHash = createQueryHash({
            page,
            limit,
            q,
            businessType,
            category: categoryValue,
            location: locationValue,
            locationText,
        });

        // 1. Check ultra-fast in-memory cache (< 0.5ms)
        if (memorySearchCache.has(queryHash)) {
            const entry = memorySearchCache.get(queryHash);
            if (Date.now() - entry.timestamp < MEMORY_SEARCH_TTL) {
                return apiSuccess(entry.data, 200, {
                    "X-Cache": "MEM-HIT",
                    "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
                });
            }
            memorySearchCache.delete(queryHash);
        }

        const cacheKey = `biz:list:${queryHash}`;
        const cached = await getCache(cacheKey);
        if (cached) {
            if (memorySearchCache.size < MAX_SEARCH_CACHE_SIZE) {
                memorySearchCache.set(queryHash, { data: cached, timestamp: Date.now() });
            }
            return apiSuccess(cached, 200, {
                "X-Cache": "HIT",
                "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
            });
        }

        await connectDB();

        const [categoryResult, locationResult, activeRefs] = await Promise.all([
            resolveActiveReference(Category, categoryValue, "category"),
            resolveActiveReference(Location, locationValue, "location"),
            getCachedActiveRefs(),
        ]);

        if (categoryResult.error) return categoryResult.error;
        if (locationResult.error) return locationResult.error;

        const filter = {
            status: "published",
            "seo.noIndex": { $ne: true },
        };

        filter.category = categoryResult.filter
            ? categoryResult.filter
            : { $in: activeRefs.activeCategoryIds };
        filter.location = locationResult.filter
            ? locationResult.filter
            : { $in: activeRefs.activeLocationIds };
        if (businessType) filter.businessType = businessType;

        const searchGroups = [];
        if (q && !isBrandQuery(q)) {
            const cleanTokens = q.trim().split(/\s+/).filter((t) => t.length > 0);
            const fullPhraseRx = new RegExp(escapeRegex(q.trim()), "i");

            const makeTokenRegex = (token) => {
                const clean = token.trim();
                const escaped = escapeRegex(clean);
                // For short alphanumeric words (<= 3 chars, e.g. "ro", "ac", "tv", "gym", "spa", "car", "bus"),
                // enforce word boundaries so "ro" does not match "drone" or "pramod"
                if (/^[a-zA-Z0-9]{1,3}$/.test(clean)) {
                    return new RegExp(`\\b${escaped}\\b`, "i");
                }
                return new RegExp(escaped, "i");
            };

            const buildFieldOr = (regex) => [
                { name: regex },
                { tagline: regex },
                { description: regex },
                { "address.city": regex },
                { "address.area": regex },
                { "address.formatted": regex },
                { services: regex },
                { amenities: regex },
                { "seo.title": regex },
                { "seo.description": regex },
            ];

            if (cleanTokens.length <= 1) {
                searchGroups.push({ $or: buildFieldOr(makeTokenRegex(cleanTokens[0] || q)) });
            } else {
                // Multi-word search: matches if the exact phrase is found OR if all tokens are present across fields
                const exactPhraseGroup = { $or: buildFieldOr(fullPhraseRx) };
                const allTokensGroup = {
                    $and: cleanTokens.map((token) => ({
                        $or: buildFieldOr(makeTokenRegex(token)),
                    })),
                };
                searchGroups.push({
                    $or: [exactPhraseGroup, allTokensGroup],
                });
            }
        }

        if (locationText) {
            // Geocoder labels are hierarchical (e.g. "Ghoti, Igatpuri Subdistrict, Maharashtra, India").
            // Match the most specific leading locality against admin-managed location records first.
            const primaryLocation = getPrimaryLocationTerm(locationText);
            const expression = new RegExp(escapeRegex(primaryLocation), "i");
            const matchingLocations = await Location.find({
                status: "active",
                $or: [
                    { name: expression },
                    { "address.city": expression },
                    { "address.area": expression },
                    { "address.district": expression },
                    { "address.state": expression },
                ],
            }).distinct("_id").exec();

            searchGroups.push({ $or: [
                { location: { $in: matchingLocations } },
                { "address.formatted": expression },
                { "address.city": expression },
                { "address.area": expression },
                { "address.district": expression },
                { "address.state": expression },
                { serviceAreas: expression },
            ] });
        }

        if (searchGroups.length === 1) Object.assign(filter, searchGroups[0]);
        if (searchGroups.length > 1) filter.$and = [...(filter.$and || []), ...searchGroups];

        const skip = (page - 1) * limit;

        if (!Number.isSafeInteger(skip)) {
            return apiError("Page is too large.", 400);
        }

        const [items, total] = await Promise.all([
            Business.find(filter)
                .select("-internalNotes -createdBy -updatedBy")
                .populate({
                    path: "category",
                    select: "name slug description icon",
                    match: { status: "active" },
                })
                .populate({
                    path: "location",
                    select: "name slug type address coverImage",
                    match: { status: "active" },
                })
                .sort({ isSponsored: -1, sponsoredPriority: -1, isFeatured: -1, publishedAt: -1, name: 1, _id: 1 })
                .skip(skip)
                .limit(limit)
                .lean()
                .exec(),
            Business.countDocuments(filter),
        ]);

        const now = new Date();
        const visibleItems = items
            .filter((item) => item.category && item.location)
            .map((item) => {
                if (item.isSponsored && item.sponsoredUntil && new Date(item.sponsoredUntil) < now) {
                    return { ...item, isSponsored: false };
                }
                return item;
            });

        if (q && visibleItems.length > 1) {
            const qLower = q.toLowerCase().trim();
            visibleItems.sort((a, b) => {
                // Sponsored status always takes precedence
                if (a.isSponsored !== b.isSponsored) return a.isSponsored ? -1 : 1;
                if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;

                // Exact phrase in name
                const aNameExact = a.name?.toLowerCase() === qLower;
                const bNameExact = b.name?.toLowerCase() === qLower;
                if (aNameExact !== bNameExact) return aNameExact ? -1 : 1;

                const aNameHas = a.name?.toLowerCase().includes(qLower);
                const bNameHas = b.name?.toLowerCase().includes(qLower);
                if (aNameHas !== bNameHas) return aNameHas ? -1 : 1;

                // Exact phrase in tagline
                const aTaglineHas = a.tagline?.toLowerCase().includes(qLower);
                const bTaglineHas = b.tagline?.toLowerCase().includes(qLower);
                if (aTaglineHas !== bTaglineHas) return aTaglineHas ? -1 : 1;

                // Exact phrase in services
                const aServiceHas = (a.services || []).some((s) => s.toLowerCase().includes(qLower));
                const bServiceHas = (b.services || []).some((s) => s.toLowerCase().includes(qLower));
                if (aServiceHas !== bServiceHas) return aServiceHas ? -1 : 1;

                return 0;
            });
        }

        const responseData = {
            items: visibleItems,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };

        if (memorySearchCache.size < MAX_SEARCH_CACHE_SIZE) {
            memorySearchCache.set(queryHash, { data: responseData, timestamp: Date.now() });
        }
        setCache(cacheKey, responseData, CACHE_TTL.STANDARD).catch(() => {});

        return apiSuccess(responseData, 200, {
            "X-Cache": "MISS",
            "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
        });
    } catch (error) {
        console.error("[PUBLIC BUSINESSES] List failed:", error.message);
        return apiError("Unable to retrieve businesses.", 500);
    }
}
