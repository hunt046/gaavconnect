import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import Business from "@/models/Business";
import StructuredData from "@/components/structured-data";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";
import CategoryBrowser from "@/components/category-browser";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const title = "Browse Business Categories Across India | GaavConnect (गाव कनेक्ट)";
  const description =
    "Explore verified business categories across India — from restaurants, stays, tours & travels, healthcare, and retail shops to sales & service centers on GaavConnect.";
  const canonical = `${siteUrl}/categories`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      "business categories India",
      "local service directory India",
      "restaurants and dhabas directory",
      "stays and resorts India",
      "tours and travels directory",
      "GaavConnect directory",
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
      images: [{ url: logoUrl, alt: "GaavConnect Categories Directory" }],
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

export default async function CategoriesPage() {
  let categories = [];
  const countMap = {};
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";

  try {
    await connectDB();
    const [cats, counts] = await Promise.all([
      Category.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug description icon parent sortOrder")
        .sort({ sortOrder: 1, name: 1 })
        .limit(100)
        .lean()
        .exec(),
      Business.aggregate([
        { $match: { status: "published", "seo.noIndex": { $ne: true } } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    counts.forEach((c) => {
      if (c._id) {
        countMap[c._id.toString()] = c.count;
      }
    });

    // Only surface categories with published businesses to comply with AdSense quality policies
    const populated = cats.filter((c) => (countMap[c._id.toString()] || 0) > 0);
    categories = JSON.parse(JSON.stringify(populated));
  } catch (error) {
    console.error("[CATEGORY DIRECTORY]", error.message);
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/categories#page`,
        name: "Local Business Categories Across India",
        description: "Explore verified business categories across Indian cities, towns, and rural markets.",
        url: `${siteUrl}/categories`,
        isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: categories.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            url: `${siteUrl}/categories/${item.slug}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Categories", item: `${siteUrl}/categories` },
        ],
      },
    ],
  };

  return (
    <>
      <StructuredData data={structuredData} />
      <CategoryBrowser categories={categories} countMap={countMap} />
    </>
  );
}
