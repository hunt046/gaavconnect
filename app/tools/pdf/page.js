import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PdfToolkit from "@/components/pdf-toolkit";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Free SafeDocs PDF Tools — Merge, Photos to PDF, Word & Compress | 100% Private | GaavConnect";
  const description =
    "Free & 100% Private PDF tools running completely in your browser. Merge PDFs, convert photos to PDF, compress for govt exams (Police Bharti, MPSC, Ladki Bahin). No server uploads.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "Merge PDF online free",
      "Photos to PDF converter",
      "Aadhaar card front and back merge in one pdf",
      "Police Bharti marksheet merge pdf",
      "MPSC document compressor",
      "Ladki Bahin form document merge",
      "Word to PDF free",
      "PDF to Word converter",
      "मोफत पीडीएफ टूल",
      "फोटो ते पीडीएफ बनवा",
      "आधार कार्ड एकत्र जोडा",
      "GaavConnect SafeDocs",
      "free pdf tools Nashik",
      "Ghoti cyber cafe pdf tool",
    ],
    alternates: {
      canonical: `${siteUrl}/tools/pdf`,
      languages: {
        "en-IN": `${siteUrl}/tools/pdf`,
        "mr-IN": `${siteUrl}/tools/pdf`,
        "x-default": `${siteUrl}/tools/pdf`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/pdf`,
      siteName: "GaavConnect",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect SafeDocs PDF Toolkit",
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
      },
    },
  };
}

export default function SafeDocsPdfPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/pdf#app`,
        name: "GaavConnect SafeDocs PDF Toolkit",
        applicationCategory: "UtilityApplication",
        operatingSystem: "Web, iOS, Android, Windows, macOS",
        url: `${siteUrl}/tools/pdf`,
        description:
          "Free, 100% private in-browser PDF tools to merge PDFs, convert camera photos to A4 PDF, compress file size under 2MB, and convert Word documents without server uploads.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        featureList: [
          "Merge multiple PDFs into one",
          "Convert mobile camera photos into clean A4 PDF",
          "Compress PDF file size for government forms",
          "Word (.docx) to PDF conversion",
          "PDF to Word (.docx) text extraction",
          "100% Client-Side Privacy: zero files uploaded to servers",
        ],
        browserRequirements: "Requires JavaScript. Requires HTML5 Canvas.",
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools/pdf` },
          { "@type": "ListItem", position: 3, name: "SafeDocs PDF Toolkit", item: `${siteUrl}/tools/pdf` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Are my personal documents or Aadhaar cards saved on your server?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No, never. All document operations, merging, photo conversions, and compression happen directly inside your browser memory using client-side Web APIs. Your files are never uploaded to any cloud or database.",
            },
          },
          {
            "@type": "Question",
            name: "Can I merge marksheets and certificates for Police Bharti and MPSC?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. SafeDocs compiles marksheets, domicile, caste certificates, and photos into a single PDF under standard 2MB limits required by Maharashtra government portals.",
            },
          },
          {
            "@type": "Question",
            name: "Is GaavConnect SafeDocs free to use without limits?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, SafeDocs is 100% free with unlimited document processing and zero daily quotas or paywalls.",
            },
          },
        ],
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
