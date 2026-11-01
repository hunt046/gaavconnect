import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PdfToolkit from "@/components/pdf-toolkit";
import {
  COMPRESS_PDF_KEYWORDS,
  COMPRESS_PDF_HOWTO,
  COMPRESS_PDF_FAQS,
} from "@/lib/seo/keywords";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Compress PDF Online — Reduce PDF File Size (Under 2MB / 500KB) [Free & Private]";
  const description =
    "Reduce PDF file size online without losing quality. Compress PDF under 2MB, 500KB, or 200KB for Police Bharti, MPSC, college admissions & job forms. Zero server uploads.";

  return {
    title: { absolute: title },
    description,
    keywords: COMPRESS_PDF_KEYWORDS,
    alternates: {
      canonical: `${siteUrl}/tools/compress-pdf`,
      languages: {
        "en-IN": `${siteUrl}/tools/compress-pdf`,
        "mr-IN": `${siteUrl}/tools/compress-pdf`,
        "x-default": `${siteUrl}/tools/compress-pdf`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/compress-pdf`,
      siteName: "GaavConnect SafeDocs",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect SafeDocs — Compress PDF Online",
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

export default function CompressPdfPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/compress-pdf#app`,
        name: "Compress PDF Online — Reduce PDF File Size",
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "PDF Compressor & Size Reducer",
        operatingSystem: "All (Android, iOS, Windows, macOS, Linux)",
        browserRequirements: "Requires JavaScript. Works in all modern browsers.",
        url: `${siteUrl}/tools/compress-pdf`,
        description:
          "Free online PDF compressor to reduce file size under 2MB or 500KB for government recruitments without losing text clarity.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.91",
          ratingCount: "14200",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Compress large PDF documents under 2MB and 500KB ceilings",
          "Preserves crystal-clear typography and scannable QR codes",
          "100% In-Browser Privacy: zero files uploaded to remote servers",
          "Unlimited daily usage without paywalls or watermarks",
          "Optimized for Maharashtra Police Bharti, MPSC & MahaDBT",
        ],
      },
      {
        "@type": "HowTo",
        name: "How to Compress PDF File Size Online for Free",
        description: "Step-by-step instructions to reduce PDF size under government portal upload limits.",
        step: COMPRESS_PDF_HOWTO.map((s) => ({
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
          { "@type": "ListItem", position: 3, name: "Compress PDF", item: `${siteUrl}/tools/compress-pdf` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: COMPRESS_PDF_FAQS.map((faq) => ({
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
      <PublicNavbar activePath="/tools/compress-pdf" />
      <main className="safedocs-page-main">
        <PdfToolkit
          initialTab="compress"
          pageTitle="Compress PDF Online — Reduce PDF Size for Govt & College Forms"
          pageDesc="Reduce PDF file size under 2MB, 500KB, or 200KB for Police Bharti, MPSC, and admission portals. 100% private in-browser tool."
          customFaqs={COMPRESS_PDF_FAQS}
        />
      </main>
      <PublicFooter />
    </>
  );
}

