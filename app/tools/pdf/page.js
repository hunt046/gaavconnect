import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PdfToolkit from "@/components/pdf-toolkit";
import { PDF_TOOL_KEYWORDS, PDF_TOOL_FAQS } from "@/lib/seo/keywords";
import { buildToolMetadata, buildToolWebPageSchema } from "@/lib/seo/tool-page-seo";

export const dynamic = "force-static";

const PDF_SUITE_TITLE = "Free Online PDF Tools — Merge, Compress & JPG | GaavConnect";
const PDF_SUITE_DESCRIPTION =
  "Free SafeDocs PDF toolkit to merge multiple PDFs, convert JPG photos to A4 PDF, and compress PDF under 2MB for Police Bharti & MPSC. No watermark, zero uploads.";

export function generateMetadata() {
  return buildToolMetadata({
    path: "/tools/pdf",
    title: PDF_SUITE_TITLE,
    description: PDF_SUITE_DESCRIPTION,
    keywords: PDF_TOOL_KEYWORDS,
    siteName: "GaavConnect SafeDocs",
    imageAlt: "GaavConnect SafeDocs — Free Online PDF Toolkit",
  });
}

export default function SafeDocsPdfPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      buildToolWebPageSchema({
        siteUrl,
        path: "/tools/pdf",
        title: PDF_SUITE_TITLE,
        description: PDF_SUITE_DESCRIPTION,
      }),
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/pdf#app`,
        name: "Online PDF Tools — SafeDocs",
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "Document Management & PDF Utilities",
        operatingSystem: "All (Android, iOS, Windows, macOS, Linux)",
        browserRequirements: "Requires JavaScript. Works in all modern browsers.",
        url: `${siteUrl}/tools/pdf`,
        description:
          "Fast, 100% private in-browser PDF tools to merge PDFs, convert camera photos to A4 PDF, and compress file size under 2MB without server uploads.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.92",
          ratingCount: "16800",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Merge multiple PDFs into one single document in browser memory",
          "Convert mobile camera photos into clean standardized A4 PDF",
          "Compress PDF file size under 2MB for Maharashtra government forms",
          "100% Client-Side Privacy: zero files uploaded to remote servers",
          "Aadhaar front and back photo to single PDF compilation",
          "Police Bharti & MPSC marksheets single PDF creator",
        ],
        fileFormat: [
          "application/pdf",
          "image/jpeg",
          "image/png",
          "image/webp",
        ],
        browserRequirements: "Requires JavaScript. Requires HTML5 Canvas.",
        publisher: {
          "@type": "Organization",
          name: "GaavConnect",
          url: siteUrl,
          logo: `${siteUrl}/logo-512x512.png`,
        },
      },
      {
        "@type": "HowTo",
        name: "How to Merge Multiple PDF Files Online",
        description: "Combine multiple PDF certificates, marksheets, and documents into a single PDF without uploading to servers.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Select PDF Documents",
            text: "Click 'Select PDF Files' and choose the marksheets or documents you want to combine.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Arrange Document Order",
            text: "Review the order of your files and remove any unwanted pages.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Merge and Download",
            text: "Click 'Merge PDFs Now' to compile your files in client-side memory and download instantly.",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to Convert Photos and Aadhaar Card to A4 PDF",
        description: "Convert mobile camera photos of identity cards or marksheets into a standardized A4 PDF for government portals.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Upload Front and Back Photos",
            text: "Select photos of Aadhaar card front and back from your phone gallery or camera.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Choose Page Orientation",
            text: "Pick Portrait or Landscape mode to match your document orientation.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Generate A4 PDF",
            text: "Click 'Convert Photos to PDF' to create a clean, print-ready document.",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to Compress PDF Under 2MB for Government Portals",
        description: "Reduce PDF file size to meet Police Bharti, MPSC, and Ladki Bahin upload limits without losing readability.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Select Heavy PDF File",
            text: "Upload your PDF exceeding portal upload limits (e.g. 5MB or 10MB).",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "In-Browser Compression",
            text: "SafeDocs optimizes image streams and strips excess metadata in browser RAM.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download Compressed File",
            text: "Save your optimized PDF ready for government job portal uploads under 2MB.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
          { "@type": "ListItem", position: 3, name: "SafeDocs PDF Toolkit", item: `${siteUrl}/tools/pdf` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: PDF_TOOL_FAQS.map((faq) => ({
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
      <PublicNavbar activePath="/tools/pdf" />
      <main className="safedocs-page-main">
        <PdfToolkit />
      </main>
      <PublicFooter />
    </>
  );
}
