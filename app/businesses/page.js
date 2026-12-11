import BusinessDirectory from "@/components/business-directory";
import StructuredData from "@/components/structured-data";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const title = "Explore Verified Businesses Across India | GaavConnect (गाव कनेक्ट)";
  const description =
    "Search verified local shops, highway dhabas, farmstays, clinics, sales & service centers, tours & travels, and essential services across India on GaavConnect.";
  const canonical = `${siteUrl}/businesses`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      "verified local businesses India",
      "business directory India",
      "local shops and services India",
      "highway dhabas India",
      "farmstays and resorts India",
      "tours and travels directory",
      "GaavConnect",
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
      images: [{ url: logoUrl, alt: "GaavConnect Local Business Directory" }],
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

export default async function BusinessesPage() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/businesses#page`,
        name: "Verified Local Businesses Across India | GaavConnect",
        description: "Browse verified local businesses, food spots, stays, and services across India with direct Call & WhatsApp.",
        url: `${siteUrl}/businesses`,
        isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Businesses", item: `${siteUrl}/businesses` },
        ],
      },
    ],
  };

  return (
    <>
      <StructuredData data={structuredData} />
      <BusinessDirectory />
    </>
  );
}
