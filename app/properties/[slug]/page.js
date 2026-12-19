import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Property from "@/models/Property";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PropertyDetailView from "@/components/real-estate/property-detail-view";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import { getYouTubeEmbedUrl } from "@/lib/properties/helpers";

export const dynamic = "force-dynamic";

function serializeProperty(doc) {
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");

  await connectDB();
  const property = await Property.findOne({ slug, status: { $ne: "draft" } }).lean().exec();
  if (!property) {
    return {
      title: "Property Not Found | GaavConnect Real Estate",
      robots: { index: false, follow: false },
    };
  }

  const canonical = `${siteUrl}/properties/${property.slug}`;
  const title =
    property.seo?.title ||
    `${property.title} (${property.landForSale} • ${property.expectedPrice}) | GaavConnect`;
  const description =
    property.seo?.description ||
    `${property.title} at ${property.locationText}. Available for sale: ${property.landForSale}${
      property.totalLand ? ` (Total: ${property.totalLand})` : ""
    }. Price: ${property.expectedPrice} (${property.negotiationLabel || "Open to Negotiation"}). ${
      property.specialFeature ? `${property.specialFeature}. ` : ""
    }${property.connectivity || ""}`.trim();

  const ogImage = property.coverImage?.url
    ? toDomainImageUrl(property.coverImage.url, siteUrl)
    : `${siteUrl}/logo-512x512.png`;

  const keywords = [
    property.title,
    property.village,
    property.taluka,
    property.locationText,
    `${property.village || "Igatpuri"} land for sale`,
    `${property.taluka || "Igatpuri"} plots for sale`,
    "land broker in igatpuri",
    "real estate agent in igatpuri",
    "NA plotting land igatpuri",
    "agricultural farm land igatpuri",
    "7/12 verified land Igatpuri Vaitarna",
    "farmhouse resort plot Nashik",
    ...(Array.isArray(property.seo?.keywords) ? property.seo.keywords : []),
  ].filter(Boolean);

  return {
    title: { absolute: title },
    description: description.slice(0, 220),
    keywords,
    alternates: { canonical },
    robots: property.seo?.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: {
      title,
      description: description.slice(0, 220),
      type: "website",
      siteName: "GaavConnect",
      url: canonical,
      locale: "en_IN",
      images: [{ url: ogImage, alt: property.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description.slice(0, 200),
      images: [ogImage],
    },
  };
}

export default async function PropertyDetailPage({ params }) {
  const { slug } = await params;
  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");

  await connectDB();
  const [propertyDoc, relatedDocs] = await Promise.all([
    Property.findOne({ slug, status: { $ne: "draft" } }).lean().exec(),
    Property.find({ slug: { $ne: slug }, status: "published" })
      .sort({ isFeatured: -1, priority: -1, createdAt: -1 })
      .limit(3)
      .lean()
      .exec(),
  ]);

  if (!propertyDoc) {
    notFound();
  }

  const property = serializeProperty(propertyDoc);
  const relatedProperties = serializeProperty(relatedDocs) || [];
  const canonical = `${siteUrl}/properties/${property.slug}`;
  const primaryImage = property.coverImage?.url
    ? toDomainImageUrl(property.coverImage.url, siteUrl)
    : `${siteUrl}/logo-512x512.png`;

  const galleryUrls = [
    primaryImage,
    ...(Array.isArray(property.images)
      ? property.images
          .map((img) => (img?.url ? toDomainImageUrl(img.url, siteUrl) : null))
          .filter(Boolean)
      : []),
  ];
  const uniqueImages = [...new Set(galleryUrls)];

  const videoNodes = Array.isArray(property.videos)
    ? property.videos
        .filter((v) => v?.url)
        .map((v, idx) => {
          const embedUrl = getYouTubeEmbedUrl(v.url);
          return {
            "@type": "VideoObject",
            "@id": `${canonical}#video-${idx + 1}`,
            name: v.title || `${property.title} — Site & Walkthrough Video`,
            description: `${property.title} (${property.landForSale} at ${property.locationText}) on-ground walkthrough and site video.`,
            thumbnailUrl: primaryImage,
            uploadDate: property.createdAt || new Date().toISOString(),
            ...(embedUrl ? { embedUrl } : { contentUrl: v.url }),
          };
        })
    : [];

  const propPriceInr =
    Number.isFinite(Number(property.priceNumericLakhs)) && Number(property.priceNumericLakhs) > 0
      ? Math.round(Number(property.priceNumericLakhs) * 100000)
      : undefined;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: property.title,
        dateModified: property.updatedAt || property.createdAt,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1"],
        },
      },
      {
        "@type": "RealEstateListing",
        "@id": `${canonical}#listing`,
        name: property.title,
        url: canonical,
        description:
          property.description ||
          `${property.title} at ${property.locationText} — ${property.landForSale} for sale at ${property.expectedPrice}`,
        image: uniqueImages,
        datePosted: property.createdAt,
        dateModified: property.updatedAt || property.createdAt,
        address: {
          "@type": "PostalAddress",
          addressLocality: property.village || property.taluka || "Vaitarna",
          addressRegion: "Maharashtra",
          addressCountry: "IN",
        },
        ...(typeof property.coordinates?.latitude === "number" &&
        typeof property.coordinates?.longitude === "number"
          ? {
              geo: {
                "@type": "GeoCoordinates",
                latitude: property.coordinates.latitude,
                longitude: property.coordinates.longitude,
              },
            }
          : {}),
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          ...(propPriceInr ? { price: propPriceInr } : {}),
          availability:
            property.status === "sold"
              ? "https://schema.org/SoldOut"
              : "https://schema.org/InStock",
          seller: {
            "@type": "RealEstateAgent",
            "@id": `${siteUrl}/categories/real-estate-property#agency`,
            name: "GaavConnect Real Estate Advisory",
            telephone: [`+91-${property.contactPhone || "9373545169"}`, "+91-9850461763"],
          },
        },
      },
      ...videoNodes,
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Real Estate & Property",
            item: `${siteUrl}/categories/real-estate-property`,
          },
          { "@type": "ListItem", position: 3, name: property.title, item: canonical },
        ],
      },
    ],
  };

  return (
    <div className="site-shell min-h-screen flex flex-col bg-[#fbfaf7]">
      <PublicNavbar />
      <StructuredData data={structuredData} />
      <main className="flex-1">
        <PropertyDetailView
          property={property}
          relatedProperties={relatedProperties}
          siteUrl={siteUrl}
        />
      </main>
      <PublicFooter />
    </div>
  );
}
