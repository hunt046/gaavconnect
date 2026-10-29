import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PhotoResizerTool from "@/components/tools/photo-resizer-tool";
import Link from "next/link";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Govt Exam Photo & Signature Resizer Online — MPSC, Police Bharti, SSC & UPSC (<50KB / <20KB) | Free & Private";
  const description =
    "100% Free & Private Online Photo and Signature Resizer for Govt Exams. Compress photo under 50KB and signature under 20KB for Maharashtra Police Bharti, MPSC, SSC CGL/CHSL, UPSC, Talathi, and Banking. Runs 100% in browser, zero server upload.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "mpsc photo resizer",
      "police bharti photo resizer",
      "police bharti signature resize 20kb",
      "mpsc signature resizer 20kb",
      "ssc photo resizer 50kb",
      "compress photo to 50kb online",
      "compress signature to 20kb online",
      "govt exam photo crop resize",
      "mpsc exam online photo size",
      "talathi bharti photo resizer",
      "free photo resizer under 50kb",
      "photo size reduce online",
    ],
    alternates: {
      canonical: `${siteUrl}/tools/photo-resizer`,
      languages: {
        "en-IN": `${siteUrl}/tools/photo-resizer`,
        "mr-IN": `${siteUrl}/tools/photo-resizer`,
        "x-default": `${siteUrl}/tools/photo-resizer`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/photo-resizer`,
      siteName: "GaavConnect Tools",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect Online Tools — Govt Exam Photo & Signature Resizer",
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

export default function PhotoResizerPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/photo-resizer#app`,
        name: "Govt Exam Photo & Signature Resizer",
        url: `${siteUrl}/tools/photo-resizer`,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        description:
          "Free client-side tool to resize and compress photographs and signatures to exact KB specifications (<50KB / <20KB) for MPSC, Police Bharti, SSC, and UPSC portal submissions.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
          { "@type": "ListItem", position: 3, name: "Photo & Signature Resizer", item: `${siteUrl}/tools/photo-resizer` },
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
              <span className="tool-crumb-current">Photo &amp; Signature Resizer</span>
            </nav>
          </div>
        </div>

        <div className="tool-container">
          <PhotoResizerTool />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
