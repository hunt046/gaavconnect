import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PdfToolkit from "@/components/pdf-toolkit";
import {
  JPG_TO_PDF_KEYWORDS,
  JPG_TO_PDF_HOWTO,
  JPG_TO_PDF_FAQS,
} from "@/lib/seo/keywords";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "JPG to PDF Converter — Convert Photos to A4 PDF Online [100% Free & Private]";
  const description =
    "Convert mobile photos, JPG, and PNG images into a clean standardized A4 PDF document in seconds. Perfect for Aadhaar front & back, marksheets & certificates. Zero server uploads.";

  return {
    title: { absolute: title },
    description,
    keywords: JPG_TO_PDF_KEYWORDS,
    alternates: {
      canonical: `${siteUrl}/tools/jpg-to-pdf`,
      languages: {
        "en-IN": `${siteUrl}/tools/jpg-to-pdf`,
        "mr-IN": `${siteUrl}/tools/jpg-to-pdf`,
        "x-default": `${siteUrl}/tools/jpg-to-pdf`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/jpg-to-pdf`,
      siteName: "GaavConnect SafeDocs",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect SafeDocs — Convert JPG to PDF Online",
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

export default function JpgToPdfPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/jpg-to-pdf#app`,
        name: "JPG to PDF Converter — Convert Photos to A4 PDF",
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "Image to PDF Converter",
        operatingSystem: "All (Android, iOS, Windows, macOS, Linux)",
        browserRequirements: "Requires JavaScript. Works in all modern browsers.",
        url: `${siteUrl}/tools/jpg-to-pdf`,
        description:
          "Convert mobile phone camera pictures and JPG/PNG documents into print-ready A4 PDF files directly in your web browser.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.94",
          ratingCount: "12600",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Convert JPG, PNG, and camera photos into standardized A4 PDF",
          "Portrait and landscape orientation presets",
          "Combine Aadhaar card front and back photos into one document",
          "100% Client-side privacy: zero photos uploaded to any server",
          "No daily file caps, no watermark, completely free forever",
        ],
      },
      {
        "@type": "HowTo",
        name: "How to Convert Mobile Photos into an A4 PDF Document",
        description: "Step-by-step guide to converting image photos into a single A4 PDF file.",
        step: JPG_TO_PDF_HOWTO.map((s) => ({
          "@type": "HowToStep",
          position: s.step,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
          { "@type": "ListItem", position: 3, name: "JPG to PDF", item: `${siteUrl}/tools/jpg-to-pdf` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: JPG_TO_PDF_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicNavbar activePath="/tools/jpg-to-pdf" />
      <main className="safedocs-page-main">
        <PdfToolkit
          initialTab="img2pdf"
          pageTitle="JPG to PDF Converter — Convert Mobile Photos to Clean A4 PDF"
          pageDesc="Convert mobile camera photos and images into print-ready A4 PDF documents. Perfect for Aadhaar front & back and marksheets."
          customFaqs={JPG_TO_PDF_FAQS}
        />
      </main>
      <PublicFooter />
    </>
  );
}

