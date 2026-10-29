import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PassportPhotoTool from "@/components/tools/passport-photo-tool";
import Link from "next/link";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Passport Photo Sheet Maker Online (4x6 & A4 Sheet) — Print 8 Photos for ₹10 | Free & Private";
  const description =
    "100% Free Online Passport Photo Maker. Generate a high-resolution 300 DPI printable sheet with 6, 8, or 12 passport photos on 4x6 photo paper. Print at any Xerox shop for ₹10. Zero server uploads.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "passport photo sheet maker online",
      "print 8 passport photos on 4x6 paper",
      "passport size photo maker online free",
      "3.5 x 4.5 cm photo maker",
      "passport photo a4 sheet printable",
      "free passport photo generator india",
      "create passport photo from phone selfie",
      "passport photo print for 10 rupees",
    ],
    alternates: {
      canonical: `${siteUrl}/tools/passport-photo`,
      languages: {
        "en-IN": `${siteUrl}/tools/passport-photo`,
        "mr-IN": `${siteUrl}/tools/passport-photo`,
        "x-default": `${siteUrl}/tools/passport-photo`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/passport-photo`,
      siteName: "GaavConnect Tools",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect Online Tools — Passport Photo Sheet Maker",
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: "@gaavconnect.in",
      creator: "@gaavconnect.in",
      images: [`${siteUrl}/logo-512x512.png`],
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
  };
}

export default function PassportPhotoPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/passport-photo#app`,
        name: "Passport Photo Sheet Maker",
        url: `${siteUrl}/tools/passport-photo`,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        description:
          "Generate printable 300 DPI passport photo sheets (4x6 photo paper with 8 photos) from any phone portrait or selfie, ready for ₹10 printing at local Xerox shops.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
          { "@type": "ListItem", position: 3, name: "Passport Photo Sheet Maker", item: `${siteUrl}/tools/passport-photo` },
        ],
      },
    ],
  };

  return (
    <div className="tool-page-root">
      <StructuredData data={structuredData} />
      <PublicNavbar />

      <main className="tool-main-content">
        <div className="tool-breadcrumb-bar">
          <div className="tool-container">
            <nav aria-label="Breadcrumb" className="tool-breadcrumb">
              <Link href="/" className="tool-crumb-link">Home</Link>
              <span className="tool-crumb-sep">/</span>
              <Link href="/tools" className="tool-crumb-link">Online Tools</Link>
              <span className="tool-crumb-sep">/</span>
              <span className="tool-crumb-current">Passport Photo Sheet Maker</span>
            </nav>
          </div>
        </div>

        <div className="tool-container">
          <PassportPhotoTool />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
