import PublicHome from "@/components/public-home";
import StructuredData from "@/components/structured-data";
import { connectDB } from "@/lib/db";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";
import { HOMEPAGE_KEYWORDS, HOMEPAGE_FAQS } from "@/lib/seo/keywords";
import Business from "@/models/Business";
import Category from "@/models/Category";
import Location from "@/models/Location";
import { getPlatformMetrics } from "@/lib/metrics/platform-metrics";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const title = settings.defaultTitle || "GaavConnect (गाव कनेक्ट) — Local Businesses, Places & Tools across India";
  const description =
    settings.defaultDescription ||
    "Discover verified local businesses, highway dhabas, farmstays, shops, healthcare, and everyday local utilities across cities, towns, and communities throughout India with GaavConnect (गाव कनेक्ट).";
  const image = settings.defaultImage || `${siteUrl}/logo-512x512.png`;

  return {
    metadataBase: new URL(siteUrl),
    title: { absolute: title },
    description,
    keywords: HOMEPAGE_KEYWORDS,
    alternates: {
      canonical: `${siteUrl}`,
      languages: {
        "en-IN": `${siteUrl}`,
        "mr-IN": `${siteUrl}`,
        "x-default": `${siteUrl}`,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: settings.siteName || "GaavConnect",
      locale: "en_IN",
      url: siteUrl,
      images: [{ url: image, width: 512, height: 512, alt: "GaavConnect (गाव कनेक्ट) — Local Discovery across Maharashtra", type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: "@gaavconnect.in",
      creator: "@gaavconnect.in",
      images: [image],
    },
  };
}

export default async function Home() {
  let initialData = { businesses: [], categories: [], locations: [], pagination: null };
  try {
    await connectDB();
    const [businesses, categories, locations] = await Promise.all([
      Business.find({ status: "published", "seo.noIndex": { $ne: true } })
        .select("name slug tagline description businessType category location address coverImage images logo isFeatured isSponsored sponsoredTagline sponsoredBadge sponsoredPriority sponsoredUntil verificationStatus contact")
        .populate({ path: "category", select: "name slug description icon", match: { status: "active", "seo.noIndex": { $ne: true } } })
        .populate({ path: "location", select: "name slug type address coverImage", match: { status: "active", "seo.noIndex": { $ne: true } } })
        .sort({ isSponsored: -1, sponsoredPriority: -1, isFeatured: -1, publishedAt: -1, name: 1 })
        .limit(24)
        .lean()
        .exec(),
      Category.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug description icon sortOrder")
        .sort({ sortOrder: 1, name: 1 })
        .limit(12)
        .lean()
        .exec(),
      Location.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug description type sortOrder")
        .sort({ sortOrder: 1, name: 1 })
        .limit(30)
        .lean()
        .exec(),
    ]);
    const now = new Date();
    const visibleBusinesses = businesses
      .filter((item) => item.category && item.location)
      .map((item) => {
        if (item.isSponsored && item.sponsoredUntil && new Date(item.sponsoredUntil) < now) {
          return { ...item, isSponsored: false };
        }
        return item;
      });

    // Only surface locations that have active listings to guarantee high user value
    const activeLocationIds = new Set(businesses.map((b) => b.location?._id?.toString()).filter(Boolean));
    const visibleLocations = locations.filter((l) => activeLocationIds.has(l._id.toString()));

    initialData = {
      businesses: visibleBusinesses,
      categories,
      locations: visibleLocations.length > 0 ? visibleLocations : locations,
      pagination: { page: 1, limit: 24, total: visibleBusinesses.length, totalPages: visibleBusinesses.length ? 1 : 0 },
    };
    initialData = JSON.parse(JSON.stringify(initialData));
  } catch (error) {
    console.error("[PUBLIC HOME] Initial listings unavailable:", error.message);
  }

  let platformMetrics = null;
  try {
    const rawMetrics = await getPlatformMetrics();
    platformMetrics = JSON.parse(JSON.stringify(rawMetrics));
  } catch (metricsError) {
    console.error("[PUBLIC HOME] Platform metrics unavailable:", metricsError.message);
  }

  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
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
        disambiguatingDescription: "Official website for GaavConnect (गाव कनेक्ट) — India's hyper-local business discovery platform and digital utility suite connecting cities, towns, highways, and villages nationwide. Independent directory, not a vehicle booking or transport service.",
        url: siteUrl,
        description: settings.defaultDescription,
        inLanguage: ["en-IN", "mr-IN"],
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/businesses?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: settings.organizationName || "GaavConnect",
        alternateName: ["गाव कनेक्ट", "Gav Connect", "Gaav Connect", "GaavConnect India", "GaavConnect Maharashtra", "GaavConnect Nashik"],
        disambiguatingDescription: "GaavConnect is India's hyper-local discovery platform for verified businesses, shops, and digital utilities across cities, towns, and rural India, founded by Om Vilas Shinde. It is not affiliated with vehicle booking or transport services.",
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          caption: "GaavConnect Logo",
        },
        image: `${siteUrl}/logo-512x512.png`,
        founder: {
          "@type": "Person",
          name: "Om Vilas Shinde",
          jobTitle: "Founder & CEO",
          url: `${siteUrl}/about`,
        },
        sameAs: [
          "https://www.instagram.com/gaavconnect.in/",
          "https://instagram.com/gaavconnect.in",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          email: "omshinde0412@gmail.com",
          contactType: "customer service",
          areaServed: "IN",
          availableLanguage: ["en", "mr", "hi"],
        },
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        url: siteUrl,
        name: settings.defaultTitle,
        description: settings.defaultDescription,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: {
          "@type": "Country",
          name: "India",
        },
      },
      {
        "@type": "Service",
        "@id": `${siteUrl}/#merchant-directory-service`,
        name: "GaavConnect Verified Business Storefront & Local SEO Directory",
        serviceType: "Local Business Directory, Mini-Website & QR Visiting Card Platform",
        provider: { "@id": `${siteUrl}/#organization` },
        areaServed: { "@type": "Country", name: "India" },
        url: `${siteUrl}/for-businesses`,
        description:
          "Affordable one-page business website, Google-indexed storefront, direct Call & WhatsApp inquiry buttons, and printable QR code standee for Indian shops, restaurants, clinics, stays, and service providers with 0% commission.",
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "GaavConnect Merchant Visibility Plans (INR)",
          itemListElement: [
            {
              "@type": "Offer",
              name: "Verified Annual Business Listing",
              url: `${siteUrl}/add-business`,
              priceCurrency: "INR",
              price: "699",
              description: "1-year verified digital storefront on GaavConnect with Google structured data, Call/WhatsApp links, hours, photos, and downloadable QR card.",
            },
            {
              "@type": "Offer",
              name: "Featured Spotlight Annual Plan",
              url: `${siteUrl}/add-business`,
              priceCurrency: "INR",
              price: "1499",
              description: "1-year top Featured badge placement across homepage, categories & search results plus full digital storefront and QR standee.",
            },
          ],
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: HOMEPAGE_FAQS.map((faq) => ({
          "@type": "Question",
          name: `${faq.question} (${faq.questionMr})`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `${faq.answer} ${faq.answerMr}`,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${siteUrl}/#breadcrumbs`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: siteUrl,
          },
        ],
      },
    ],
  };

  return <><StructuredData data={structuredData} /><PublicHome initialData={initialData} platformMetrics={platformMetrics} /></>;
}
