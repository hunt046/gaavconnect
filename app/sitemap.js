import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import Category from "@/models/Category";
import Location from "@/models/Location";
import ContentItem from "@/models/ContentItem";
import Property from "@/models/Property";
import { SEOSettings, SEOTemplate } from "@/models/SEOConfig";
import { toDomainImageUrl } from "@/lib/cloudinary/url";

export const dynamic = "force-dynamic";

function safeSitemapImageUrl(url, base) {
  if (!url || typeof url !== "string") return null;
  const domainUrl = toDomainImageUrl(url, base);
  if (!domainUrl) return null;
  // In XML sitemaps, unescaped ampersands in URLs cause XML parse fatal errors (EntityRef expecting ';') in Google Search Console.
  // Stripping query strings provides canonical image paths and 100% valid XML.
  const cleanUrl = domainUrl.split("?")[0].trim();
  return /^https?:\/\//i.test(cleanUrl) ? cleanUrl : null;
}

export default async function sitemap() {
  try {
    await connectDB();
    const [settings, businesses, categories, locations, contentItems, noIndexTemplates, properties] = await Promise.all([
      SEOSettings.findOne({ key: "global" }).select("siteUrl sitemapEnabled robotsIndex").lean().exec(),
      Business.find({ status: "published", "seo.noIndex": { $ne: true } })
        .populate({ path: "category", select: "_id", match: { status: "active" } })
        .populate({ path: "location", select: "_id", match: { status: "active" } })
        .select("slug updatedAt coverImage logo images category location")
        .lean().exec(),
      Category.find({ status: "active", "seo.noIndex": { $ne: true } }).select("slug updatedAt icon coverImage").lean().exec(),
      Location.find({ status: "active", "seo.noIndex": { $ne: true } }).select("slug updatedAt coverImage").lean().exec(),
      ContentItem.find({ status: "published", "seo.noIndex": { $ne: true } }).select("kind slug updatedAt coverImage").lean().exec(),
      SEOTemplate.find({ noIndexByDefault: true }).select("entityType").lean().exec(),
      Property.find({ status: { $ne: "draft" }, "seo.noIndex": { $ne: true } })
        .select("slug updatedAt coverImage images")
        .lean().exec(),
    ]);

    if (settings?.sitemapEnabled === false || settings?.robotsIndex === false) return [];

    const base = (settings?.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in").replace(/\/$/, "");
    if (!/^https?:\/\//i.test(base)) return [];

    const noIndexTypes = new Set(noIndexTemplates.map((item) => item.entityType));
    const now = new Date();
    const brandLogoImage = [`${base}/logo-512x512.png`];
    const featuredBizImages = businesses
      .filter((b) => b.category && b.location && b.coverImage?.url)
      .slice(0, 8)
      .map((b) => safeSitemapImageUrl(b.coverImage.url, base))
      .filter(Boolean);
    const homepageImages = [...new Set([...brandLogoImage, ...featuredBizImages])];
    const realEstateHubImages = [
      ...new Set([
        ...brandLogoImage,
        ...properties
          .map((p) => safeSitemapImageUrl(p.coverImage?.url, base))
          .filter(Boolean),
      ]),
    ];

    const staticEntries = [
      { url: base, lastModified: now, changeFrequency: "daily", priority: 1.0, images: homepageImages },
      { url: `${base}/businesses`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/locations`, lastModified: now, changeFrequency: "daily", priority: 0.9, images: brandLogoImage },
      { url: `${base}/categories`, lastModified: now, changeFrequency: "daily", priority: 0.9, images: brandLogoImage },
      { url: `${base}/categories/real-estate-property`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: realEstateHubImages },
      { url: `${base}/places`, lastModified: now, changeFrequency: "weekly", priority: 0.8, images: brandLogoImage },
      { url: `${base}/guides`, lastModified: now, changeFrequency: "weekly", priority: 0.8, images: brandLogoImage },
      { url: `${base}/events`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
      { url: `${base}/promote`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/add-business`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/for-businesses`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/web-development`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/web-development/nashik`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/web-development/pune`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/web-development/mumbai`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/web-development/thane`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/web-development/nagpur`, lastModified: now, changeFrequency: "daily", priority: 0.9, images: brandLogoImage },
      { url: `${base}/web-development/igatpuri`, lastModified: now, changeFrequency: "daily", priority: 0.9, images: brandLogoImage },
      { url: `${base}/deals`, lastModified: now, changeFrequency: "daily", priority: 0.95, images: brandLogoImage },
      { url: `${base}/tools`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/merge-pdf`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/compress-pdf`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/jpg-to-pdf`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/id-card-combiner`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/photo-resizer`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/image-compressor`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/passport-photo`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/pdf`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/tools/speed-test`, lastModified: now, changeFrequency: "daily", priority: 1.0, images: brandLogoImage },
      { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7, images: brandLogoImage },
      { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
      { url: `${base}/how-it-works`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
      { url: `${base}/help`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
      { url: `${base}/safety`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
      { url: `${base}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
      { url: `${base}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
      { url: `${base}/refund-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
      { url: `${base}/cookies`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
      { url: `${base}/accessibility`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
      { url: `${base}/guides/choosing-a-local-service`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
      { url: `${base}/guides/useful-business-listing`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
      { url: `${base}/guides/before-you-visit`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
      { url: `${base}/guides/business-discovery-basics`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ];

    // Track populated categories and locations to prevent submitting thin or empty pages to search engines
    const populatedLocationIds = new Set(businesses.map((b) => b.location?._id?.toString()).filter(Boolean));
    const populatedCategoryIds = new Set(businesses.map((b) => b.category?._id?.toString()).filter(Boolean));

    const dynamicEntries = [];

    if (!noIndexTypes.has("location")) {
      for (const item of locations) {
        if (!populatedLocationIds.has(item._id.toString())) continue;
        const locImages = [item.coverImage?.url, `${base}/logo-512x512.png`]
          .map((u) => safeSitemapImageUrl(u, base))
          .filter(Boolean);
        dynamicEntries.push({
          url: `${base}/locations/${item.slug}`,
          lastModified: item.updatedAt || now,
          changeFrequency: "daily",
          priority: 0.9,
          ...(locImages.length > 0 ? { images: [...new Set(locImages)] } : {}),
        });
      }
    }

    if (!noIndexTypes.has("category")) {
      for (const item of categories) {
        if (!populatedCategoryIds.has(item._id.toString())) continue;
        const catImages = [item.icon?.url, item.coverImage?.url]
          .map((u) => safeSitemapImageUrl(u, base))
          .filter(Boolean);
        dynamicEntries.push({
          url: `${base}/categories/${item.slug}`,
          lastModified: item.updatedAt || now,
          changeFrequency: "daily",
          priority: 0.9,
          ...(catImages.length > 0 ? { images: [...new Set(catImages)] } : {}),
        });
      }
    }

    if (!noIndexTypes.has("business")) {
      for (const item of businesses) {
        if (!item.category || !item.location) continue;
        const rawPhotos = [
          item.coverImage?.url,
          item.logo?.url,
          ...(Array.isArray(item.images) ? item.images.map((img) => img?.url) : []),
        ].map((u) => safeSitemapImageUrl(u, base))
        .filter(Boolean);
        const itemImages = [...new Set(rawPhotos)];

        dynamicEntries.push({
          url: `${base}/businesses/${item.slug}`,
          lastModified: item.updatedAt || now,
          changeFrequency: "daily",
          priority: 0.9,
          ...(itemImages.length > 0 ? { images: itemImages } : {}),
        });
      }
    }

    for (const item of contentItems) {
      const segment = item.kind === "guide" ? "guides" : item.kind === "place" ? "places" : "events";
      const contentImages = [item.coverImage?.url]
        .map((u) => safeSitemapImageUrl(u, base))
        .filter(Boolean);
      dynamicEntries.push({
        url: `${base}/${segment}/${item.slug}`,
        lastModified: item.updatedAt || now,
        changeFrequency: "weekly",
        priority: 0.75,
        ...(contentImages.length > 0 ? { images: [...new Set(contentImages)] } : {}),
      });
    }

    for (const prop of properties) {
      const propImages = [
        prop.coverImage?.url,
        ...(Array.isArray(prop.images) ? prop.images.map((img) => img?.url) : []),
      ]
        .map((u) => safeSitemapImageUrl(u, base))
        .filter(Boolean);
      dynamicEntries.push({
        url: `${base}/properties/${prop.slug}`,
        lastModified: prop.updatedAt || now,
        changeFrequency: "daily",
        priority: 0.9,
        ...(propImages.length > 0 ? { images: [...new Set(propImages)] } : {}),
      });
    }

    return [...staticEntries, ...dynamicEntries];
  } catch (error) {
    console.error("[SITEMAP]", error.message);
    return [];
  }
}
