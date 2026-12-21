import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PdfToolkit from "@/components/pdf-toolkit";
import {
  JPG_TO_PDF_KEYWORDS,
  JPG_TO_PDF_HOWTO,
  JPG_TO_PDF_FAQS,
} from "@/lib/seo/keywords";
import { buildToolMetadata, buildToolWebPageSchema } from "@/lib/seo/tool-page-seo";

export const dynamic = "force-static";

const JPG_TO_PDF_TITLE = "JPG to PDF Converter Free — A4 Print Ready | GaavConnect";
const JPG_TO_PDF_DESCRIPTION =
  "Free JPG & PNG to A4 PDF converter. Turn phone camera photos of Aadhaar, marksheets & certificates into crisp multi-page A4 PDF in seconds. Zero server uploads.";

export function generateMetadata() {
  return buildToolMetadata({
    path: "/tools/jpg-to-pdf",
    title: JPG_TO_PDF_TITLE,
    description: JPG_TO_PDF_DESCRIPTION,
    keywords: JPG_TO_PDF_KEYWORDS,
    siteName: "GaavConnect SafeDocs",
    imageAlt: "GaavConnect SafeDocs — Convert JPG to PDF Online Free",
  });
}

export default function JpgToPdfPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      buildToolWebPageSchema({
        siteUrl,
        path: "/tools/jpg-to-pdf",
        title: JPG_TO_PDF_TITLE,
        description: JPG_TO_PDF_DESCRIPTION,
      }),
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
          "No daily file caps, no watermark, instant browser processing",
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

