import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PassportPhotoTool from "@/components/tools/passport-photo-tool";
import ToolSeoContent from "@/components/tools/tool-seo-content";
import AdsterraNativeBanner from "@/components/ads/adsterra-native-banner";
import {
  PASSPORT_PHOTO_KEYWORDS,
  PASSPORT_PHOTO_SPECS,
  PASSPORT_PHOTO_FAQS,
  PASSPORT_PHOTO_HOWTO,
} from "@/lib/seo/keywords";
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
    keywords: PASSPORT_PHOTO_KEYWORDS,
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
        applicationSubCategory: "Printable Passport Photo Sheet Generator",
        operatingSystem: "All (Android, iOS, Windows, macOS, Linux)",
        browserRequirements: "Requires JavaScript. Requires HTML5 Canvas.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          ratingCount: "5120",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Official 3.5 × 4.5 cm passport photo aspect ratio for India and international visas",
          "Printable 4×6 photo paper layout: fits 8 photos ready for ₹10 Xerox printing",
          "A4 print paper layout: fits 16 photos for school & college admissions",
          "Thin scissor cutting guide lines to easily cut individual photos with scissors",
          "Face alignment framing guide (70-80% face coverage rule compliance)",
          "100% In-Browser Privacy: zero photos sent to remote servers",
        ],
        description:
          "Generate printable 300 DPI passport photo sheets (4x6 photo paper with 8 photos) from any phone portrait or selfie, ready for ₹10 printing at local Xerox shops.",
        publisher: {
          "@type": "Organization",
          name: "GaavConnect",
          url: siteUrl,
          logo: `${siteUrl}/logo-512x512.png`,
        },
      },
      {
        "@type": "HowTo",
        name: "How to Print 8 Passport Photos for ₹10 on 4x6 Paper",
        description:
          "Step-by-step instructions to create and print professional passport size photos from home using a mobile phone selfie.",
        step: PASSPORT_PHOTO_HOWTO.map((s) => ({
          "@type": "HowToStep",
          position: s.step,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: PASSPORT_PHOTO_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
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

  const specsRows = PASSPORT_PHOTO_SPECS.map((s) => ({
    col1: s.layout,
    col1Sub: s.layoutMr,
    badge: s.badge,
    col2: s.paperSize,
    col3: s.photoDimensions,
    col4: s.printCost,
  }));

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

          {/* Sponsored Ad Banner */}
          <AdsterraNativeBanner />

          {/* High-Impact SEO & Rich Informational Content */}
          <ToolSeoContent
            currentToolId="passport-photo"
            specsTitle="Standard Passport Print Layouts &amp; Paper Sizes"
            specsEyebrow="प्रिंटिंग लेआउट (OFFICIAL PRINT SPECIFICATIONS)"
            specsDescription="Select the ideal photo paper sheet format to print at any local Xerox shop, stationery store, or home color printer."
            specsHeaders={["Paper Sheet Layout", "Physical Paper Size", "Per-Photo Dimension", "Cost & Printing Advice"]}
            specsRows={specsRows}
            howToTitle="How to Print 8 Passport Photos for ₹10 in 3 Simple Steps"
            howToEyebrow="सोपी पद्धत (PRINTING GUIDE)"
            howToDescription="Convert your phone selfie into a professional 300 DPI photo studio print sheet."
            howToSteps={PASSPORT_PHOTO_HOWTO}
            faqs={PASSPORT_PHOTO_FAQS}
          />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
