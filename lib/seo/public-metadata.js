import "server-only";

import { connectDB } from "@/lib/db";
import { SEOSettings, SEOTemplate } from "@/models/SEOConfig";
import Business from "@/models/Business";
import Category from "@/models/Category";
import Location from "@/models/Location";
import ContentItem from "@/models/ContentItem";
import { normalizeWhatsAppNumber } from "@/lib/business/whatsapp-share";
import { getTownGuide, findLandmarkBySlug } from "@/lib/data/town-guides";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import { getBusinessFaqs } from "@/lib/seo/business-faqs";

export const DEFAULT_SITE_URL = "https://www.gaavconnect.in";
export const DEFAULT_FOUNDER_NAME = "Om Vilas Shinde";
export const DEFAULT_PHONE = "";
export const DEFAULT_WHATSAPP = "";
export const DEFAULT_EMAIL = "omshinde0412@gmail.com";
export const DEFAULT_INSTAGRAM = "https://www.instagram.com/gaavconnect.in/";
export const DEFAULT_INSTAGRAM_HANDLE = "@gaavconnect.in";
export const DEFAULT_DESCRIPTION = "GaavConnect (गाव कनेक्ट / Gav Connect, @gaavconnect.in) is India's hyper-local discovery platform. Find verified shops, highway dhabas, farmstays, electronics stores, doctors, agro centers & everyday digital tools across cities, towns, and rural hubs throughout India.";

function clean(value, max = 300) {
    return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function applyTemplate(template, value, entity, base) {
    const source = clean(template);
    if (!source) return clean(value);
    const locName = clean(entity?.location?.name || entity?.locationName || (typeof entity?.location === "string" ? entity.location : "India"));
    const catName = clean(entity?.category?.name || entity?.categoryName || (typeof entity?.category === "string" ? entity.category : "Local Services"));
    return source
        .replace(/%s/g, clean(value))
        .replace(/\{name\}/g, clean(entity?.name || entity?.title))
        .replace(/\{location\}/g, locName)
        .replace(/\{category\}/g, catName)
        .replace(/\{slug\}/g, clean(entity?.slug))
        .replace(/\{siteName\}/g, clean(base.siteName))
        .replace(/\{url\}/g, entity?.slug ? `${base.siteUrl}/${entity.path || ""}/${entity.slug}`.replace(/([^:]\/)\/+/g, "$1") : base.siteUrl)
        .trim();
}

function safeSiteUrl(value) {
    try {
        const url = new URL(value);
        return ["https:", "http:"].includes(url.protocol) ? url.origin : DEFAULT_SITE_URL;
    } catch {
        return DEFAULT_SITE_URL;
    }
}

function safeCanonical(value, base) {
    try {
        const baseUrl = new URL(base || DEFAULT_SITE_URL);
        const url = new URL(value, baseUrl);
        if (!["https:", "http:"].includes(url.protocol)) return baseUrl.href;
        // Always enforce www.gaavconnect.in canonical host to eliminate 308 redirect loops
        if (url.hostname === "gaavconnect.in") {
            url.hostname = "www.gaavconnect.in";
        }
        return url.href;
    } catch {
        return base || DEFAULT_SITE_URL;
    }
}

export async function getGlobalSeoSettings() {
    const fallback = {
        siteName: "GaavConnect",
        siteUrl: safeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL),
        defaultTitle: "GaavConnect (गाव कनेक्ट) — Local Businesses, Places & Tools across India",
        titleTemplate: "%s | GaavConnect",
        defaultDescription: DEFAULT_DESCRIPTION,
        defaultImage: `${DEFAULT_SITE_URL}/logo-512x512.png`,
        robotsIndex: true,
        sitemapEnabled: true,
        organizationName: "GaavConnect",
        organizationLogo: `${DEFAULT_SITE_URL}/logo-512x512.png`,
        founderName: DEFAULT_FOUNDER_NAME,
        phone: DEFAULT_PHONE,
        whatsapp: DEFAULT_WHATSAPP,
        instagramUrl: DEFAULT_INSTAGRAM,
        instagramHandle: DEFAULT_INSTAGRAM_HANDLE,
    };
    try {
        await connectDB();
        const settings = await SEOSettings.findOne({ key: "global" }).lean().exec();
        if (!settings) return fallback;
        return {
            ...fallback,
            ...settings,
            siteName: ["seo-product", "nearfolk"].includes(clean(settings.siteName, 120).toLowerCase()) ? fallback.siteName : (clean(settings.siteName, 120) || fallback.siteName),
            siteUrl: safeSiteUrl(settings.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL),
            defaultTitle: !clean(settings.defaultTitle, 100) || /seo-product|nearfolk|seo platform|discover local businesses\s*&\s*places/i.test(clean(settings.defaultTitle, 100)) ? fallback.defaultTitle : clean(settings.defaultTitle, 100),
            titleTemplate: !clean(settings.titleTemplate, 120) || /seo-product|nearfolk/i.test(clean(settings.titleTemplate, 120)) ? fallback.titleTemplate : clean(settings.titleTemplate, 120),
            defaultDescription: !clean(settings.defaultDescription, 200) || /seo-product|nearfolk/i.test(clean(settings.defaultDescription, 200)) ? fallback.defaultDescription : clean(settings.defaultDescription, 200),
            organizationName: ["seo-product", "nearfolk"].includes(clean(settings.organizationName, 120).toLowerCase()) ? fallback.organizationName : (clean(settings.organizationName, 120) || clean(settings.siteName, 120) || fallback.organizationName),
            organizationLogo: settings.organizationLogo || fallback.organizationLogo,
            founderName: DEFAULT_FOUNDER_NAME,
            phone: DEFAULT_PHONE,
            whatsapp: DEFAULT_WHATSAPP,
            instagramUrl: DEFAULT_INSTAGRAM,
            instagramHandle: DEFAULT_INSTAGRAM_HANDLE,
        };
    } catch (error) {
        console.error("[PUBLIC SEO] Global settings unavailable:", error.message);
        return fallback;
    }
}

export async function getOrganizationStructuredData() {
    const settings = await getGlobalSeoSettings();
    const siteUrl = settings.siteUrl || DEFAULT_SITE_URL;

    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: settings.siteName || "GaavConnect",
        alternateName: [
            "गाव कनेक्ट",
            "Gav Connect",
            "GavConnect",
            "Gaav Connect",
            "Gaaavconnect",
            "GaavConnect India",
            "GaavConnect Maharashtra",
            "GaavConnect Nashik",
        ],
        disambiguatingDescription: "GaavConnect (गाव कनेक्ट, gaavconnect.in) is India's hyper-local business discovery platform, verified local directory, and digital utility engine connecting cities, towns, highways, and local markets across India, founded by Om Vilas Shinde. It is an independent local search and business directory engine, not a vehicle booking or transport application.",
        url: siteUrl,
        logo: {
            "@type": "ImageObject",
            url: `${siteUrl}/logo-512x512.png`,
            width: 512,
            height: 512,
            caption: "GaavConnect Official Logo",
        },
        image: `${siteUrl}/logo-512x512.png`,
        description: settings.defaultDescription,
        founder: {
            "@type": "Person",
            name: DEFAULT_FOUNDER_NAME,
            jobTitle: "Founder & CEO",
            url: `${siteUrl}/about`,
        },
        sameAs: [
            DEFAULT_INSTAGRAM,
            "https://www.instagram.com/gaavconnect.in/",
            "https://instagram.com/gaavconnect.in",
        ],
        contactPoint: [
            {
                "@type": "ContactPoint",
                email: DEFAULT_EMAIL,
                contactType: "customer service",
                areaServed: "IN",
                availableLanguage: ["en", "mr", "hi"],
            },
        ],
        address: {
            "@type": "PostalAddress",
            addressLocality: "Igatpuri",
            addressRegion: "Maharashtra",
            addressCountry: "IN",
            postalCode: "422403",
        },
        areaServed: [
            { "@type": "Country", name: "India" },
            { "@type": "State", name: "Maharashtra" },
            { "@type": "City", name: "Mumbai" },
            { "@type": "City", name: "Delhi" },
            { "@type": "City", name: "Bengaluru" },
            { "@type": "City", name: "Pune" },
            { "@type": "City", name: "Nashik" },
            { "@type": "City", name: "Thane" },
            { "@type": "City", name: "Igatpuri" },
            { "@type": "City", name: "Ghoti" },
        ],
        knowsAbout: [
            "Local Business Discovery Across India",
            "Hyperlocal SEO Storefronts & Google Structured Data",
            "Digital Business Cards & Printable QR Code Standees",
            "Direct WhatsApp & Phone Lead Generation (0% Commission)",
            "Verified Real Estate & Agricultural Land Advisory",
            "Client-Side Browser PDF & Image Utilities",
        ],
        publishingPrinciples: `${siteUrl}/safety`,
    };
}

export function extractOwnerName(item) {
    if (!item) return null;
    if (typeof item.ownerName === "string" && item.ownerName.trim()) return item.ownerName.trim();
    const text = `${item.description || ""} ${item.tagline || ""} ${item.internalNotes || ""}`;
    const patterns = [
        /(?:managed by|owned by|proprietor|partner|owner|founder|founded by|founded in \d+ by|run by|संचालक|मालक)[:\s]+([A-Za-z\u0900-\u097F]+(?:\s+[A-Za-z\u0900-\u097F]+)+)/i,
        /\b(?:by|with)\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/i,
    ];
    for (const pat of patterns) {
        const match = text.match(pat);
        if (match && match[1]) {
            const candidate = match[1].trim();
            if (!/^(GaavConnect|Maharashtra|Nashik|Igatpuri|Ghoti|Rice|Station|Hospital|Pure|Wada|Authentic|Best|Verified|Building|Materials|Quality|Bricks)/i.test(candidate)) {
                return candidate;
            }
        }
    }
    return null;
}

export function generateBusinessKeywords({ item, entityName, categoryName, locationName, districtName = "Nashik", ownerName }) {
    const list = [
        entityName,
        categoryName,
        locationName,
        districtName,
        // Owner combinations (high-value exact query matching):
        ...(ownerName ? [
            `${entityName} by ${ownerName}`,
            `${ownerName} ${entityName}`,
            `${entityName} ${ownerName}`,
            `${ownerName} ${locationName}`,
            `${ownerName} ${districtName}`,
            `${ownerName} contact number`,
            `${ownerName} phone`,
            `${ownerName} mobile number`,
            `${ownerName} whatsapp`,
            `${ownerName} ${categoryName}`,
            `${ownerName} ghoti`,
            `${ownerName} igatpuri`,
        ] : []),
        // Name + Location exact queries:
        `${entityName} ${locationName}`,
        `${entityName} in ${locationName}`,
        `${entityName} ${districtName}`,
        `${entityName} ${locationName} Maharashtra`,
        `${categoryName} in ${locationName}`,
        `${categoryName} in ${districtName}`,
        `best ${categoryName} in ${locationName}`,
        `top ${categoryName} in ${locationName}`,
        `${categoryName} near me in ${locationName}`,
        `${categoryName} shop in ${locationName}`,
        `verified ${categoryName} ${locationName}`,
        // High-Intent Direct Action Queries:
        `${entityName} phone contact`,
        `${entityName} contact number`,
        `${entityName} mobile number`,
        `${entityName} whatsapp`,
        `${entityName} address`,
        `${entityName} location map`,
        `${entityName} timings`,
        `${entityName} opening hours`,
        `${entityName} photos`,
        `${entityName} reviews`,
        `${entityName} rating`,
        `${entityName} price list`,
        `${entityName} wholesale rate`,
        // Platform brand + Search Intent:
        `gaavconnect ${entityName}`,
        `gaavconnect ${entityName} ${locationName}`,
        `gaav connect ${entityName}`,
        `gaavconnect.in ${entityName}`,
        `${entityName} gaavconnect`,
        `${entityName} on gaavconnect`,
        // Vernacular Marathi Combinations:
        `गाव कनेक्ट ${entityName}`,
        `गावकनेक्ट ${entityName}`,
        `गाव कनेक्ट ${locationName}`,
        `${entityName} संपर्क क्रमांक`,
        `${entityName} फोन नंबर`,
        `${entityName} पत्ता`,
        `${entityName} माहिती`,
        `${locationName} मधील दुकाने`,
        `${categoryName} ${locationName}`,
        "गाव कनेक्ट",
        "गावकनेक्ट",
        "gav connect",
        "gaav connect",
        // Services & Offerings:
        ...(Array.isArray(item.services) ? item.services : []),
        ...(Array.isArray(item.services) ? item.services.map((s) => `${s} in ${locationName}`) : []),
        ...(Array.isArray(item.services) ? item.services.map((s) => `${s} wholesale`) : []),
        ...(Array.isArray(item.services) ? item.services.map((s) => `${entityName} ${s}`) : []),
        // Water Purifier & RO Service targeted high-intent queries:
        ...(/water|purifier|ro\b|softener|प्युरिफायर|क्षार/i.test(`${entityName} ${item.tagline || ""} ${(item.services || []).join(" ")}`) ? [
            `ro service in ${locationName}`,
            `ro service near me`,
            `ro repair in ${locationName}`,
            `water purifier service ${locationName}`,
            `best ro service in ${locationName}`,
            `doorstep ro service in ${locationName}`,
            `ro filter replacement ${locationName}`,
            `ro membrane change ${locationName}`,
            `kent ro service ${locationName}`,
            `aquaguard ro service ${locationName}`,
            `livpure ro service ${locationName}`,
            `water purifier repair near me`,
            `water softener plant ${locationName}`,
            `borewell hard water filter ${locationName}`,
            `${locationName} ro service contact number`,
            `${locationName} water purifier repair technician`,
            `आरओ सर्व्हिस ${locationName}`,
            `वॉटर प्युरिफायर रिपेअरिंग ${locationName}`,
        ] : []),
        // Fuel Station & Petrol Pump targeted queries:
        ...(/petrol|fuel|cng|filling station|hpcl|bpcl|indianoil|jio-bp/i.test(`${entityName} ${item.tagline || ""}`) ? [
            `petrol pump in ${locationName}`,
            `petrol pump near me`,
            `24 hour petrol pump ${locationName}`,
            `cng pump near me`,
            `cng gas station ${locationName}`,
            `ev fast charging station mumbai nashik highway`,
            `petrol pump before kasara ghat`,
            `fuel station on nh 160`,
            `high speed diesel pump ${locationName}`,
            `पेट्रोल पंप ${locationName}`,
            `सीएनजी पंप`,
        ] : []),
        // Healthcare, Hospital & Pharmacy targeted queries:
        ...(/hospital|medical|chemist|pharmacy|रुग्णालय|औषध/i.test(`${entityName} ${item.tagline || ""}`) ? [
            `hospital in ${locationName}`,
            `24 hour hospital in ${locationName}`,
            `emergency casualty hospital near me`,
            `chemist in ${locationName}`,
            `24 hour medical store ${locationName}`,
            `medical store near me`,
            `doctor clinic in ${locationName}`,
            `ambulance service ${locationName}`,
            `pathology laboratory ${locationName}`,
            `रुग्णालय ${locationName}`,
            `मेडिकल स्टोअर ${locationName}`,
        ] : []),
        // Restaurant & Highway Dhaba targeted queries:
        ...(/restaurant|dhaba|dining|pure veg|food plaza|hotel/i.test(`${entityName} ${item.tagline || ""}`) ? [
            `restaurants in ${locationName}`,
            `best dhaba in ${locationName}`,
            `highway dhaba mumbai nashik highway`,
            `pure veg restaurant ${locationName}`,
            `family restaurant nh 160`,
            `dhaba near kasara ghat`,
            `food stop mumbai nashik expressway`,
            `dhaba near ghoti phata`,
            `हॉटेल ढाबा ${locationName}`,
            `शाकाहारी जेवण ${locationName}`,
        ] : []),
        // Tours, Travels & Rental targeted queries:
        ...(/tour|travel|cab|taxi|rent/i.test(`${entityName} ${item.tagline || ""}`) ? [
            `car rental in ${locationName}`,
            `cab booking ${locationName}`,
            `taxi service igatpuri ghoti`,
            `force traveller on rent ${locationName}`,
            `bhandardara tour cab`,
            `travel agency ${locationName}`,
            `ट्रॅव्हल्स ${locationName}`,
            `कार भाड्याने`,
        ] : []),
        // Amenities & Value Props:
        ...(Array.isArray(item.amenities) ? item.amenities : []),
        ...(Array.isArray(item.amenities) ? item.amenities.map((a) => `${a} in ${locationName}`) : []),
        // Locality & Landmarks:
        item.address?.line1,
        item.address?.area && `${item.address.area} ${locationName}`,
        item.address?.landmark && `near ${item.address.landmark} ${locationName}`,
        item.address?.postalCode && `${entityName} ${item.address.postalCode}`,
        // Regional Rural Network:
        "Ghoti market",
        "Igatpuri Taluka",
        "Nashik district directory",
        "highway NH-160 businesses",
        "Maharashtra rural business",
    ];
    return list.filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
}

export async function buildEntityMetadata({ type, slug, path }) {
    const settings = await getGlobalSeoSettings();
    let item = null;
    let template = null;
    try {
        await connectDB();
        const [seoTemplate] = await Promise.all([
            SEOTemplate.findOne({ entityType: type }).lean().exec(),
        ]);
        template = seoTemplate;
        if (type === "business") {
            item = await Business.findOne({ slug, status: "published" })
                .select("name slug tagline description coverImage logo images seo category location address contact services amenities ownerName internalNotes")
                .populate({ path: "category", select: "name slug", match: { status: "active" } })
                .populate({ path: "location", select: "name slug address", match: { status: "active" } })
                .lean().exec();
            if (!item?.category || !item?.location) item = null;
        } else if (type === "category") {
            item = await Category.findOne({ slug, status: "active" }).select("name slug description icon seo").lean().exec();
        } else if (type === "location") {
            item = await Location.findOne({ slug, status: "active" }).select("name slug description seo address guide").lean().exec();
        } else if (["place", "guide", "event"].includes(type)) {
            item = await ContentItem.findOne({ slug, kind: type, status: "published" })
                .select("title slug summary body coverImage seo kind location")
                .populate({ path: "location", select: "name slug address" })
                .lean().exec();
            if (!item && type === "place") {
                const landmark = findLandmarkBySlug(slug);
                if (landmark) {
                    item = {
                        title: landmark.title,
                        name: landmark.title,
                        slug: landmark.slug,
                        summary: landmark.desc,
                        description: landmark.desc,
                        kind: "place",
                        seo: {
                            title: `${landmark.title} | ${landmark.townName} Landmark & Visitor Guide | GaavConnect`,
                            description: landmark.desc,
                        },
                    };
                }
            } else if (item) {
                item.name = item.title;
            }
        }
    } catch (error) {
        console.error("[PUBLIC SEO] Entity metadata unavailable:", error.message);
    }

    if (!item) {
        return {
            title: { absolute: `${clean(slug.replace(/-/g, " "), 150)} | ${settings.siteName}` },
            description: settings.defaultDescription,
            robots: { index: false, follow: true },
        };
    }

    const entitySeo = item.seo || {};
    const entityName = clean(item.name || item.title, 180);
    const townGuide = type === "location" ? getTownGuide(slug, entityName, item.guide) : null;
    const rawDescription = clean(
        entitySeo.description ||
        item.description ||
        (townGuide ? townGuide.overview : "") ||
        item.summary ||
        item.tagline ||
        settings.defaultDescription,
        300
    );
    const description = rawDescription.slice(0, 170);
    const rawTemplate = template?.titleTemplate || settings.titleTemplate;
    const configuredTitleTemplate = /seo-product|nearfolk/i.test(rawTemplate) ? settings.titleTemplate : rawTemplate;
    const locationName = item.location?.name || item.address?.city || (type === "location" ? entityName : "India");
    const categoryName = item.category?.name || (type === "category" ? entityName : "Local Directory");
    const districtName = item.location?.address?.district || item.address?.district || "";
    const ownerName = type === "business" ? extractOwnerName(item) : null;

    let title = clean(entitySeo.title, 160);
    if (!title) {
        if (type === "business") {
            const locSuffix = [locationName, districtName].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
            title = `${entityName}${ownerName ? ` by ${ownerName}` : ""} — ${categoryName} in ${locSuffix} | GaavConnect (गाव कनेक्ट)`;
        } else if (type === "category") {
            title = `${entityName} — Verified Local Businesses & Services Across India | GaavConnect (गाव कनेक्ट)`;
        } else if (type === "location") {
            const district = item.address?.district;
            const state = item.address?.state || "India";
            const regionLabel = district && district.toLowerCase() !== entityName.toLowerCase()
                ? `${district} District, ${state}`
                : state;
            title = `Businesses, Shops & Services in ${entityName}, ${regionLabel} | GaavConnect (गाव कनेक्ट)`;
        } else {
            title = applyTemplate(configuredTitleTemplate, entityName, { ...item, path }, settings);
        }
    } else if (type === "business") {
        if (!/gaavconnect/i.test(title)) {
            // Guarantee GaavConnect brand in title so "gaavconnect + business" queries match 100%
            title = `${title.replace(/\s*\|\s*$/, "")} | GaavConnect`;
        }
    }

    const descriptionTemplate = template?.descriptionTemplate;
    let finalDescription = entitySeo.description ? description : descriptionTemplate ? applyTemplate(descriptionTemplate, description, { ...item, path }, settings).slice(0, 170) : description;
    if (type === "business") {
        if (ownerName && !new RegExp(ownerName, "i").test(finalDescription) && finalDescription.length + ownerName.length <= 150) {
            finalDescription = `${finalDescription.replace(/\.?\s*$/, "")} Managed by ${ownerName}.`.slice(0, 170);
        }
        if (!/gaavconnect/i.test(finalDescription) && finalDescription.length <= 135) {
            finalDescription = `${finalDescription.replace(/\.?\s*$/, "")} on GaavConnect. Verified local contacts.`.slice(0, 170);
        }
    }
    const canonical = safeCanonical(entitySeo.canonicalUrl || (template?.canonicalTemplate ? applyTemplate(template.canonicalTemplate, entityName, { ...item, path }, settings) : `${settings.siteUrl}/${path}/${slug}`), settings.siteUrl);
    const rawImage = item.coverImage?.url || item.logo?.url || item.icon?.url || settings.defaultImage || undefined;
    const image = rawImage ? toDomainImageUrl(rawImage, settings.siteUrl) : undefined;
    const shouldIndex = settings.robotsIndex !== false && (entitySeo.noIndex !== undefined ? entitySeo.noIndex !== true : template?.noIndexByDefault !== true);

    const keywords = type === "business"
        ? generateBusinessKeywords({ item, entityName, categoryName, locationName, districtName, ownerName })
        : [
            entityName,
            categoryName,
            locationName,
            `gaavconnect ${entityName}`,
            `gaav connect ${entityName}`,
            `gaavconnect.in ${entityName}`,
            `${entityName} ${locationName}`,
            `${entityName} in ${locationName}`,
            `${categoryName} in ${locationName}`,
            "गाव कनेक्ट",
            "गावकनेक्ट",
            "gav connect",
            "gaav connect",
            "gaavconnect instagram",
            "gaav connect instagram",
            "@gaavconnect.in",
            "local businesses India",
            "verified service providers India",
            "pan-India business directory",
        ].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);

    return {
        title: { absolute: title },
        description: finalDescription,
        keywords,
        alternates: {
            canonical,
            languages: {
                "en-IN": canonical,
                "mr-IN": canonical,
                "x-default": canonical,
            },
        },
        robots: {
            index: shouldIndex,
            follow: true,
            googleBot: {
                index: shouldIndex,
                follow: true,
                "max-image-preview": "large",
                "max-snippet": -1,
                "max-video-preview": -1,
            },
        },
        openGraph: {
            type: "website",
            siteName: settings.siteName,
            title,
            description: finalDescription,
            url: canonical,
            locale: "en_IN",
            ...(() => {
                const galleryList = Array.isArray(item.images) ? item.images.map((img) => img?.url).filter(Boolean) : [];
                const allPhotoList = [rawImage, item.logo?.url, ...galleryList]
                    .filter((u) => typeof u === "string" && /^https?:\/\//i.test(u))
                    .map((u) => toDomainImageUrl(u, settings.siteUrl));
                const uniquePhotos = [...new Set(allPhotoList)];
                if (uniquePhotos.length === 0) return {};
                return {
                    images: uniquePhotos.slice(0, 6).map((imgUrl, pIdx) => ({
                        url: imgUrl,
                        width: 1200,
                        height: 630,
                        alt: `${entityName} photo ${pIdx + 1} - GaavConnect`,
                        type: imgUrl.endsWith(".png") ? "image/png" : imgUrl.endsWith(".webp") ? "image/webp" : "image/jpeg",
                    })),
                };
            })(),
        },
        twitter: {
            card: image ? "summary_large_image" : "summary",
            title,
            description: finalDescription,
            site: "@gaavconnect.in",
            creator: "@gaavconnect.in",
            ...(() => {
                const galleryList = Array.isArray(item.images) ? item.images.map((img) => img?.url).filter(Boolean) : [];
                const allPhotoList = [image, ...galleryList].filter((u) => typeof u === "string" && /^https?:\/\//i.test(u));
                const uniquePhotos = [...new Set(allPhotoList)];
                return uniquePhotos.length > 0 ? { images: uniquePhotos.slice(0, 4) } : {};
            })(),
        },
    };
}

export async function getEntityStructuredData({ type, slug }) {
    const settings = await getGlobalSeoSettings();
    const siteUrl = settings.siteUrl || DEFAULT_SITE_URL;

    try {
        await connectDB();
        if (type === "business") {
            const item = await Business.findOne({ slug, status: "published", "seo.noIndex": { $ne: true } })
                .select("name slug tagline description contact address coordinates coverImage logo images openingHours businessType priceRange socialLinks services paymentMethods amenities languages establishedYear")
                .populate({ path: "category", select: "name slug", match: { status: "active" } })
                .populate({ path: "location", select: "name slug address", match: { status: "active" } })
                .lean().exec();
            if (!item?.category || !item?.location) return null;

            const schemaTypes = {
                restaurant: "Restaurant",
                hotel: "Hotel",
                healthcare: "MedicalBusiness",
                retail: "Store",
                professional_service: "ProfessionalService",
                automotive: "AutoRepair",
            };
            const address = item.address || {};
            const businessUrl = `${siteUrl}/businesses/${item.slug}`;

            const daysMap = {
                monday: "https://schema.org/Monday",
                tuesday: "https://schema.org/Tuesday",
                wednesday: "https://schema.org/Wednesday",
                thursday: "https://schema.org/Thursday",
                friday: "https://schema.org/Friday",
                saturday: "https://schema.org/Saturday",
                sunday: "https://schema.org/Sunday",
            };
            const openingHoursSpecs = [];
            const weeklyHours = item.openingHours?.weekly || (item.openingHours && !item.openingHours.weekly && !item.openingHours.timezone ? item.openingHours : null);
            if (weeklyHours) {
                for (const [day, periods] of Object.entries(weeklyHours)) {
                    const schemaDay = daysMap[day.toLowerCase()];
                    if (schemaDay && Array.isArray(periods)) {
                        for (const p of periods) {
                            if (p?.open && p?.close) {
                                openingHoursSpecs.push({
                                    "@type": "OpeningHoursSpecification",
                                    dayOfWeek: schemaDay,
                                    opens: p.open,
                                    closes: p.close,
                                });
                            }
                        }
                    }
                }
            }

            const allPhotoUrls = [
                item.coverImage?.url,
                item.logo?.url,
                ...(Array.isArray(item.images) ? item.images.map((img) => img?.url) : []),
            ].filter((u) => typeof u === "string" && /^https?:\/\//i.test(u))
            .map((u) => toDomainImageUrl(u, siteUrl));
            const uniquePhotos = [...new Set(allPhotoUrls)];

            const imageObjects = uniquePhotos.map((photoUrl, pIdx) => ({
                "@type": "ImageObject",
                "@id": `${businessUrl}#photo-${pIdx + 1}`,
                contentUrl: photoUrl,
                url: photoUrl,
                name: `${item.name} - Photo ${pIdx + 1}`,
                caption: `${item.name} in ${item.location.name}${districtName ? `, ${districtName}` : ""} — Photo ${pIdx + 1}`,
                width: 1200,
                height: 800,
                encodingFormat: photoUrl.endsWith(".png") ? "image/png" : photoUrl.endsWith(".webp") ? "image/webp" : "image/jpeg",
                creditText: `${item.name} on GaavConnect`,
                creator: {
                    "@type": "Organization",
                    name: "GaavConnect",
                    url: siteUrl,
                },
                copyrightNotice: `© ${new Date().getFullYear()} ${item.name} via GaavConnect. All rights reserved.`,
                license: `${siteUrl}/terms`,
                acquireLicensePage: `${businessUrl}`,
                representativeOfPage: pIdx === 0,
            }));

            const ownerName = extractOwnerName(item);

            const isMedicalStore = item.businessType === "healthcare" && /medical|pharmacy|chemist|औषध/i.test(`${item.name} ${item.tagline} ${(item.services || []).join(" ")}`);
            const isHospital = item.businessType === "healthcare" && /hospital|रुग्णालय|icu|trauma|clinic|centre|center|laboratory/i.test(`${item.name} ${item.tagline}`);
            const isWaterPurifierStore = /water|purifier|ro\b|softener|प्युरिफायर|क्षार/i.test(`${item.name} ${item.tagline} ${(item.services || []).join(" ")}`);
            const isPlumbingStore = /plumb|sanitary|pipe|fittings|pumps|faucet|bath|hardware|सॅनिटरी|पाईप|मोटर्स/i.test(`${item.name} ${item.tagline} ${(item.services || []).join(" ")}`);
            const isGasStation = /petrol|fuel|cng|filling station|hpcl|bpcl|indianoil|jio-bp/i.test(`${item.name} ${item.tagline}`);
            const isRestaurant = item.businessType === "restaurant" || item.category?.slug === "restaurants-dhabas" || /restaurant|dhaba/i.test(`${item.name} ${item.tagline}`);
            const isTravel = item.category?.slug === "tours-travels" || /travel|tour|cab|taxi/i.test(`${item.name} ${item.tagline}`);
            const isAgro = item.category?.slug === "agriculture-agro-centers" || /agro|rice|mill/i.test(`${item.name} ${item.tagline}`);
            const isClothing = item.category?.slug === "fashion-clothing" || /footwear|saree|garment|clothing/i.test(`${item.name} ${item.tagline}`);
            const isElectronics = item.category?.slug === "electronics-mobile-stores" || /electronics|mobile|tv/i.test(`${item.name} ${item.tagline}`);
            const isConstruction = item.category?.slug === "home-construction-services" || /bricks|building|cement/i.test(`${item.name} ${item.tagline}`);

            const computedSchemaType = isMedicalStore
                ? "Pharmacy"
                : isHospital
                ? "Hospital"
                : isWaterPurifierStore
                ? "HomeGoodsStore"
                : isPlumbingStore
                ? "HardwareStore"
                : isGasStation
                ? "GasStation"
                : isRestaurant
                ? "Restaurant"
                : isTravel
                ? "TravelAgency"
                : isAgro
                ? "WholesaleStore"
                : isClothing
                ? "ClothingStore"
                : isElectronics
                ? "ElectronicsStore"
                : isConstruction
                ? "GeneralContractor"
                : (schemaTypes[item.businessType] || "LocalBusiness");

            const localBusiness = {
                "@type": computedSchemaType,
                "@id": `${businessUrl}#business`,
                name: item.name,
                alternateName: [
                    `${item.name} GaavConnect`,
                    `gaavconnect ${item.name}`,
                    `गाव कनेक्ट ${item.name}`,
                    `${item.name} ${item.location.name}`,
                    ...(ownerName ? [
                        `${item.name} ${ownerName}`,
                        `${ownerName} ${item.name}`,
                        `${item.name} by ${ownerName}`,
                    ] : []),
                ],
                url: businessUrl,
                parentOrganization: {
                    "@type": "Organization",
                    "@id": `${siteUrl}/#organization`,
                    name: "GaavConnect",
                    url: siteUrl,
                },
                isAccessibleForFree: true,
                description: clean(item.description || item.tagline, 500),
                telephone: item.contact?.phone || undefined,
                ...(ownerName ? {
                    founder: {
                        "@type": "Person",
                        name: ownerName,
                        jobTitle: "Founder / Proprietor",
                    },
                    employee: [{
                        "@type": "Person",
                        name: ownerName,
                        jobTitle: "Owner",
                    }],
                } : {}),
                email: item.contact?.email || undefined,
                image: uniquePhotos.length > 0 ? (uniquePhotos.length === 1 ? uniquePhotos[0] : uniquePhotos) : undefined,
                logo: item.logo?.url ? toDomainImageUrl(item.logo.url, siteUrl) : undefined,
                priceRange: item.priceRange && item.priceRange !== "not_applicable" ? item.priceRange : undefined,
                currenciesAccepted: "INR",
                paymentAccepted: Array.isArray(item.paymentMethods) && item.paymentMethods.length > 0 ? item.paymentMethods.join(", ") : "Cash, UPI, PhonePe, Google Pay",
                knowsLanguage: Array.isArray(item.languages) && item.languages.length > 0 ? item.languages : ["Marathi", "Hindi", "English"],
                ...(item.establishedYear ? { foundingDate: String(item.establishedYear) } : {}),
                address: {
                    "@type": "PostalAddress",
                    streetAddress: [address.line1, address.line2, address.area].filter(Boolean).join(", ") || undefined,
                    addressLocality: address.city || item.location.name || undefined,
                    addressRegion: address.state || "Maharashtra",
                    postalCode: address.postalCode || undefined,
                    addressCountry: address.country || "IN",
                },
                areaServed: [
                    { "@type": "Place", name: item.location.name },
                    ...(districtName ? [{ "@type": "Place", name: districtName }] : []),
                    ...(address.state ? [{ "@type": "Place", name: address.state }] : []),
                    ...(Array.isArray(item.serviceAreas) ? item.serviceAreas.map((area) => ({ "@type": "Place", name: area })) : []),
                ],
                ...(item.coordinates?.latitude != null && item.coordinates?.longitude != null ? {
                    geo: {
                        "@type": "GeoCoordinates",
                        latitude: item.coordinates.latitude,
                        longitude: item.coordinates.longitude,
                    },
                } : {}),
                hasMap: item.coordinates?.latitude != null && item.coordinates?.longitude != null
                    ? `https://maps.google.com/?q=${item.coordinates.latitude},${item.coordinates.longitude}`
                    : undefined,
                contactPoint: item.contact?.phone ? {
                    "@type": "ContactPoint",
                    telephone: item.contact.phone,
                    contactType: "customer service",
                    areaServed: "IN",
                    availableLanguage: ["en", "hi", "mr"],
                } : undefined,
                ...(openingHoursSpecs.length > 0 ? { openingHoursSpecification: openingHoursSpecs } : {}),
                ...(Array.isArray(item.services) && item.services.length > 0 ? {
                    hasOfferCatalog: {
                        "@type": "OfferCatalog",
                        name: `${item.name} Offerings`,
                        itemListElement: item.services.map((svc, sIdx) => ({
                            "@type": "Offer",
                            itemOffered: {
                                "@type": "Service",
                                name: svc,
                            },
                            position: sIdx + 1,
                        })),
                    },
                } : {}),
                sameAs: [
                    item.socialLinks?.instagram || null,
                    item.socialLinks?.facebook || null,
                    item.socialLinks?.youtube || null,
                    item.contact?.website || null,
                    item.contact?.whatsapp ? `https://wa.me/${normalizeWhatsAppNumber(item.contact.whatsapp)}` : null,
                ].filter(Boolean),
            };

            const businessFaqs = getBusinessFaqs(item);

            const faqSchema = {
                "@type": "FAQPage",
                "@id": `${businessUrl}#faq`,
                mainEntity: businessFaqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: faq.answer,
                    },
                })),
            };

            const breadcrumbs = {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                    { "@type": "ListItem", position: 2, name: "Businesses", item: `${siteUrl}/businesses` },
                    { "@type": "ListItem", position: 3, name: item.category.name, item: `${siteUrl}/categories/${item.category.slug}` },
                    { "@type": "ListItem", position: 4, name: item.location.name, item: `${siteUrl}/locations/${item.location.slug}` },
                    { "@type": "ListItem", position: 5, name: item.name, item: businessUrl },
                ],
            };

            return {
                "@context": "https://schema.org",
                "@graph": [localBusiness, breadcrumbs, faqSchema, ...imageObjects],
            };
        }

        if (type === "category") {
            const item = await Category.findOne({ slug, status: "active", "seo.noIndex": { $ne: true } }).select("name slug description").lean().exec();
            if (!item) return null;
            const categoryUrl = `${siteUrl}/categories/${item.slug}`;

            const faqPage = {
                "@type": "FAQPage",
                mainEntity: [
                    {
                        "@type": "Question",
                        name: `Where can I find verified ${item.name} across India?`,
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: `You can discover verified ${item.name} businesses across cities, towns, and local markets in India on GaavConnect (गाव कनेक्ट). Every listing includes official contact numbers, WhatsApp chat, and accurate physical directions.`,
                        },
                    },
                    {
                        "@type": "Question",
                        name: `How do I contact ${item.name} providers on GaavConnect?`,
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: `Each business profile on GaavConnect provides 1-tap direct Call and WhatsApp buttons to connect directly with the local owner without middleman charges.`,
                        },
                    },
                ],
            };

            return {
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "CollectionPage",
                        "@id": `${categoryUrl}#page`,
                        name: `${item.name} — Verified Local Businesses Across India`,
                        description: clean(item.description || `Explore ${item.name} and verified local service providers across cities, towns, and rural markets in India on GaavConnect.`, 300),
                        url: categoryUrl,
                        isPartOf: { "@type": "WebSite", name: settings.siteName, url: siteUrl },
                    },
                    {
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                            { "@type": "ListItem", position: 2, name: "Categories", item: `${siteUrl}/categories` },
                            { "@type": "ListItem", position: 3, name: item.name, item: categoryUrl },
                        ],
                    },
                    faqPage,
                ],
            };
        }

        if (type === "location") {
            const matches = await Location.find({ slug, status: "active", "seo.noIndex": { $ne: true } })
                .select("name marathiName slug description type address guide coverImage")
                .limit(2)
                .lean()
                .exec();
            if (matches.length !== 1) return null;
            const item = matches[0];
            const locationUrl = `${siteUrl}/locations/${item.slug}`;
            const district = item.address?.district;
            const regionLabel = district && district.toLowerCase() !== item.name.toLowerCase()
                ? `${district} District, Maharashtra`
                : (item.address?.state || "Maharashtra");

            const locationImageUrl = item.coverImage?.url ? toDomainImageUrl(item.coverImage.url, siteUrl) : `${siteUrl}/logo-512x512.png`;
            const locationImageObjects = item.coverImage?.url ? [
                {
                    "@type": "ImageObject",
                    "@id": `${locationUrl}#primaryimage`,
                    url: locationImageUrl,
                    contentUrl: locationImageUrl,
                    caption: `${item.name}, ${regionLabel} — GaavConnect`,
                },
            ] : [];

            const faqTownGuide = getTownGuide(item.slug, item.name, item.guide);
            const mainFaqEntities = (faqTownGuide.faqs && faqTownGuide.faqs.length > 0)
                ? faqTownGuide.faqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: f.a,
                    },
                }))
                : [
                    {
                        "@type": "Question",
                        name: `What local businesses and services are listed in ${item.name}?`,
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: `GaavConnect features verified local businesses in ${item.name}, including retail shops, agro centers, rice mills, healthcare clinics, highway dhabas, and essential repair services with verified phone numbers and directions.`,
                        },
                    },
                    {
                        "@type": "Question",
                        name: `How can local shop owners in ${item.name} register on GaavConnect?`,
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: `Shop owners in ${item.name} can register and get verified on GaavConnect by visiting gaavconnect.in/add-business or contacting our local community support team.`,
                        },
                    },
                ];

            const faqPage = {
                "@type": "FAQPage",
                mainEntity: mainFaqEntities,
            };

            return {
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "CollectionPage",
                        "@id": `${locationUrl}#page`,
                        name: `Businesses & Places in ${item.name}, ${regionLabel}`,
                        description: clean(faqTownGuide.overview || item.description || `Discover local businesses, dhabas, farmstays, and services in ${item.name}, ${regionLabel} on GaavConnect.`, 300),
                        url: locationUrl,
                        image: locationImageUrl,
                        primaryImageOfPage: {
                            "@type": "ImageObject",
                            url: locationImageUrl,
                        },
                        about: { "@type": "Place", name: item.name },
                        isPartOf: { "@type": "WebSite", name: settings.siteName, url: siteUrl },
                    },
                    {
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                            { "@type": "ListItem", position: 2, name: "Locations", item: `${siteUrl}/locations` },
                            { "@type": "ListItem", position: 3, name: item.name, item: locationUrl },
                        ],
                    },
                    faqPage,
                    ...locationImageObjects,
                ],
            };
        }

        if (type === "place") {
            let item = await ContentItem.findOne({ slug, kind: "place", status: "published", "seo.noIndex": { $ne: true } })
                .select("title slug summary body coverImage location seo")
                .populate({ path: "location", select: "name slug address" })
                .lean().exec();
            if (!item) {
                const landmark = findLandmarkBySlug(slug);
                if (landmark) {
                    item = {
                        title: landmark.title,
                        slug: landmark.slug,
                        summary: landmark.desc,
                        location: { name: landmark.townName, slug: landmark.townSlug },
                    };
                }
            }
            if (!item) return null;
            const placeUrl = `${siteUrl}/places/${item.slug}`;
            const locName = item.location?.name || "Maharashtra";
            const district = item.location?.address?.district || "Maharashtra";
            const imageAlt = item.coverImage?.alt || `${item.title} in ${locName}, ${district}, Maharashtra`;
            const placeImageUrl = item.coverImage?.url ? toDomainImageUrl(item.coverImage.url, siteUrl) : `${siteUrl}/logo-512x512.png`;
            const placeImageObjects = item.coverImage?.url ? [
                {
                    "@type": "ImageObject",
                    "@id": `${placeUrl}#photo`,
                    url: placeImageUrl,
                    contentUrl: placeImageUrl,
                    name: imageAlt,
                    caption: `${imageAlt} — GaavConnect Verified Landmark`,
                    creditText: "GaavConnect Local Guide",
                },
            ] : [];

            return {
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "TouristAttraction",
                        "@id": `${placeUrl}#attraction`,
                        name: item.title,
                        description: clean(item.seo?.description || item.summary || item.body || `Explore ${item.title} in ${locName}, ${district}, Maharashtra on GaavConnect.`, 400),
                        url: placeUrl,
                        image: placeImageUrl,
                        location: {
                            "@type": "Place",
                            name: locName,
                            address: {
                                "@type": "PostalAddress",
                                addressLocality: locName,
                                addressRegion: district && district.toLowerCase() !== locName.toLowerCase() ? `${district}, Maharashtra` : "Maharashtra",
                                addressCountry: "IN",
                            },
                        },
                        isPartOf: { "@type": "WebSite", name: settings.siteName, url: siteUrl },
                    },
                    {
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                            { "@type": "ListItem", position: 2, name: "Places", item: `${siteUrl}/places` },
                            { "@type": "ListItem", position: 3, name: item.title, item: placeUrl },
                        ],
                    },
                    ...placeImageObjects,
                ],
            };
        }

        if (type === "guide") {
            const item = await ContentItem.findOne({ slug, kind: "guide", status: "published", "seo.noIndex": { $ne: true } })
                .select("title slug summary body coverImage location seo publishedAt createdAt updatedAt")
                .populate({ path: "location", select: "name slug" })
                .lean().exec();
            if (!item) return null;
            const guideUrl = `${siteUrl}/guides/${item.slug}`;

            return {
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "Article",
                        "@id": `${guideUrl}#article`,
                        headline: item.title,
                        description: clean(item.summary || item.body || `Guide: ${item.title} in Nashik district.`, 400),
                        url: guideUrl,
                        ...(item.coverImage?.url ? { image: item.coverImage.url } : {}),
                        inLanguage: "en-IN",
                        author: {
                            "@type": "Person",
                            name: DEFAULT_FOUNDER_NAME,
                            url: `${siteUrl}/about`,
                        },
                        publisher: {
                            "@id": `${siteUrl}/#organization`,
                        },
                        datePublished: item.publishedAt || item.createdAt,
                        dateModified: item.updatedAt || item.publishedAt || item.createdAt,
                        mainEntityOfPage: guideUrl,
                    },
                    {
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                            { "@type": "ListItem", position: 2, name: "Guides", item: `${siteUrl}/guides` },
                            { "@type": "ListItem", position: 3, name: item.title, item: guideUrl },
                        ],
                    },
                ],
            };
        }

        if (type === "event") {
            const item = await ContentItem.findOne({ slug, kind: "event", status: "published", "seo.noIndex": { $ne: true } })
                .select("title slug summary body coverImage location event seo")
                .populate({ path: "location", select: "name slug" })
                .lean().exec();
            if (!item) return null;
            const eventUrl = `${siteUrl}/events/${item.slug}`;
            const locName = item.location?.name || "India";

            return {
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "Event",
                        "@id": `${eventUrl}#event`,
                        name: item.title,
                        description: clean(item.summary || item.body || `Event: ${item.title} in ${locName}.`, 400),
                        url: eventUrl,
                        ...(item.coverImage?.url ? { image: item.coverImage.url } : {}),
                        ...(item.event?.startsAt ? { startDate: item.event.startsAt } : {}),
                        ...(item.event?.endsAt ? { endDate: item.event.endsAt } : {}),
                        location: {
                            "@type": "Place",
                            name: item.event?.venue || locName,
                            address: {
                                "@type": "PostalAddress",
                                addressLocality: locName,
                                addressRegion: "Maharashtra",
                                addressCountry: "IN",
                            },
                        },
                        organizer: {
                            "@id": `${siteUrl}/#organization`,
                        },
                    },
                    {
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                            { "@type": "ListItem", position: 2, name: "Events", item: `${siteUrl}/events` },
                            { "@type": "ListItem", position: 3, name: item.title, item: eventUrl },
                        ],
                    },
                ],
            };
        }
    } catch (error) {
        console.error("[PUBLIC SEO] Structured data unavailable:", error.message);
    }
    return null;
}
