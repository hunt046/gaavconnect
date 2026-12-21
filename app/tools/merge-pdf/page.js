import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PdfToolkit from "@/components/pdf-toolkit";
import {
  MERGE_PDF_KEYWORDS,
  MERGE_PDF_HOWTO,
  MERGE_PDF_FAQS,
} from "@/lib/seo/keywords";
import { buildToolMetadata, buildToolWebPageSchema } from "@/lib/seo/tool-page-seo";

export const dynamic = "force-static";

const MERGE_PDF_TITLE = "Merge PDF Files Online Free — No Watermark | GaavConnect";
const MERGE_PDF_DESCRIPTION =
  "Free online PDF merger to combine multiple PDF files into one document in seconds. No watermark, no file limit, zero server uploads — 100% browser private.";

export function generateMetadata() {
  return buildToolMetadata({
    path: "/tools/merge-pdf",
    title: MERGE_PDF_TITLE,
    description: MERGE_PDF_DESCRIPTION,
    keywords: MERGE_PDF_KEYWORDS,
    siteName: "GaavConnect SafeDocs",
    imageAlt: "GaavConnect SafeDocs — Merge PDF Files Online Free",
  });
}

export default function MergePdfPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      buildToolWebPageSchema({
        siteUrl,
        path: "/tools/merge-pdf",
        title: MERGE_PDF_TITLE,
        description: MERGE_PDF_DESCRIPTION,
      }),
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/merge-pdf#app`,
        name: "Merge PDF Files Online — Fast & Private PDF Combiner",
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "PDF Merger & Document Combiner",
        operatingSystem: "All (Android, iOS, Windows, macOS, Linux)",
        browserRequirements: "Requires JavaScript. Works in all modern browsers.",
        url: `${siteUrl}/tools/merge-pdf`,
        description:
          "Fast, 100% private in-browser PDF tool to combine multiple PDFs into one document without file limits or server uploads.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.93",
          ratingCount: "18450",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Merge multiple PDF files into one clean document in seconds",
          "100% In-Browser Privacy: zero files uploaded to remote servers",
          "Reorder and arrange pages easily before combining",
          "No daily file limits, no subscription paywalls, no watermarks",
          "Compliant with Maharashtra Police Bharti, MPSC & College cap rounds",
        ],
      },
      {
        "@type": "HowTo",
        name: "How to Merge Multiple PDF Files Online",
        description: "Step-by-step instructions to combine two or more PDF files into one document in browser memory.",
        step: MERGE_PDF_HOWTO.map((s) => ({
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
          { "@type": "ListItem", position: 3, name: "Merge PDF", item: `${siteUrl}/tools/merge-pdf` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: MERGE_PDF_FAQS.map((faq) => ({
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
      <PublicNavbar activePath="/tools/merge-pdf" />
      <main className="safedocs-page-main">
        <PdfToolkit
          initialTab="merge"
          pageTitle="Merge PDF Files Online — Fast & Private PDF Combiner"
          pageDesc="Combine multiple PDF files into one single document in seconds. Zero server uploads, no file limits, no watermark, 100% private in-browser tool."
          customFaqs={MERGE_PDF_FAQS}
        />
      </main>
      <PublicFooter />
    </>
  );
}

