import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import ImageCompressorTool from "@/components/tools/image-compressor-tool";
import Link from "next/link";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Compress Image to Exact KB Online (20KB, 50KB, 100KB, 200KB) | Free & Private";
  const description =
    "100% Free Online Target KB Image Compressor. Compress JPG, PNG, and WebP to an exact file size: 20KB, 50KB, 100KB, or 200KB without quality loss. Runs 100% in your browser, zero server uploads.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "compress image to 50kb",
      "compress image to 100kb",
      "compress image to 20kb",
      "compress jpg to exact size online",
      "image size reducer in kb",
      "compress photo to 200kb",
      "online image compressor target kb",
      "reduce image size in kb for job application",
      "free photo compressor without quality loss",
    ],
    alternates: {
      canonical: `${siteUrl}/tools/image-compressor`,
      languages: {
        "en-IN": `${siteUrl}/tools/image-compressor`,
        "mr-IN": `${siteUrl}/tools/image-compressor`,
        "x-default": `${siteUrl}/tools/image-compressor`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/image-compressor`,
      siteName: "GaavConnect Tools",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect Online Tools — Target KB Image Compressor",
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

export default function ImageCompressorPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/image-compressor#app`,
        name: "Target KB Image Compressor",
        url: `${siteUrl}/tools/image-compressor`,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        description:
          "Compress JPG, PNG, and WebP images to exact target file sizes (20KB, 50KB, 100KB, 200KB) directly in your browser with zero server uploads.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
          { "@type": "ListItem", position: 3, name: "Image Compressor", item: `${siteUrl}/tools/image-compressor` },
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
              <span className="tool-crumb-current">Target KB Image Compressor</span>
            </nav>
          </div>
        </div>

        <div className="tool-container">
          <ImageCompressorTool />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
