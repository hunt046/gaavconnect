import { connectDB } from "@/lib/db";
import Location from "@/models/Location";
import Business from "@/models/Business";
import StructuredData from "@/components/structured-data";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import LocationsDirectoryClient from "@/components/locations-directory-client";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const title = "Explore Cities, Towns & Commercial Hubs Across India | GaavConnect (गाव कनेक्ट)";
  const description =
    "Discover verified local businesses, highway dhabas, farmstays, manufacturers, and services across cities, towns, commercial hubs, and rural regions throughout India on GaavConnect.";
  const canonical = `${siteUrl}/locations`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      "locations in India",
      "city business directory India",
      "town directory India",
      "local area guide",
      "pan-India business directory",
      "tier 2 tier 3 cities India",
      "highway corridors India",
      "commercial hubs India",
      "गाव कनेक्ट शहरे",
      "GaavConnect locations",
    ],
    alternates: { canonical },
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
      siteName: "GaavConnect",
      url: canonical,
      locale: "en_IN",
      images: [{ url: logoUrl, alt: "GaavConnect Locations Directory" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: "@gaavconnect.in",
      creator: "@gaavconnect.in",
      images: [logoUrl],
    },
  };
}

export default async function LocationsPage() {
  let locations = [];
  let upcomingLocations = [];
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";

  try {
    await connectDB();
    const [rawLocations, counts] = await Promise.all([
      Location.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug description type coverImage sortOrder address seo coordinates")
        .sort({ sortOrder: 1, name: 1 })
        .limit(100)
        .lean()
        .exec(),
      Business.aggregate([
        { $match: { status: "published", "seo.noIndex": { $ne: true } } },
        { $group: { _id: "$location", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = {};
    counts.forEach((c) => {
      if (c._id) countMap[c._id.toString()] = c.count;
    });

    // Surface populated locations in the browsable directory (and list upcoming hubs for business onboarding)
    const populated = rawLocations
      .filter((l) => (countMap[l._id.toString()] || 0) > 0)
      .map((l) => ({ ...l, businessCount: countMap[l._id.toString()] || 0 }));
    const unpopulated = rawLocations
      .filter((l) => (countMap[l._id.toString()] || 0) === 0);

    locations = JSON.parse(JSON.stringify(populated));
    upcomingLocations = JSON.parse(JSON.stringify(unpopulated));
  } catch (error) {
    console.error("[LOCATION DIRECTORY]", error.message);
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/locations#page`,
        name: "Cities, Towns & Commercial Hubs Across India",
        description: "Explore verified local businesses, trade hubs, and services across cities, towns, and rural markets throughout India on GaavConnect (गाव कनेक्ट).",
        url: `${siteUrl}/locations`,
        isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: locations.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            url: `${siteUrl}/locations/${item.slug}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Locations", item: `${siteUrl}/locations` },
        ],
      },
    ],
  };

  return (
    <main className="locations-page-wrapper">
      <StructuredData data={structuredData} />
      <PublicNavbar activePath="/locations" />
      <LocationsDirectoryClient initialLocations={locations} upcomingLocations={upcomingLocations} />
      <PublicFooter />
    </main>
  );
}
