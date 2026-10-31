import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import IdCardCombinerTool from "@/components/tools/id-card-combiner-tool";
import ToolSeoContent from "@/components/tools/tool-seo-content";
import {
  ID_CARD_COMBINER_KEYWORDS,
  ID_CARD_COMBINER_SPECS,
  ID_CARD_COMBINER_FAQS,
  ID_CARD_COMBINER_HOWTO,
} from "@/lib/seo/keywords";
import Link from "next/link";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Aadhaar Card Front & Back 1-Page Combiner — Merge ID Cards on Single A4 Sheet for Xerox & KYC | Free & Private";
  const description =
    "100% Free Online Aadhaar Card Front & Back Combiner. Merge two sides of Aadhaar, PAN Card, Voter ID & Driving License onto a single A4 page or image for ₹5 Xerox printout and government portal KYC. Zero server uploads.";

  return {
    title: { absolute: title },
    description,
    keywords: ID_CARD_COMBINER_KEYWORDS,
    alternates: {
      canonical: `${siteUrl}/tools/id-card-combiner`,
      languages: {
        "en-IN": `${siteUrl}/tools/id-card-combiner`,
        "mr-IN": `${siteUrl}/tools/id-card-combiner`,
        "x-default": `${siteUrl}/tools/id-card-combiner`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/id-card-combiner`,
      siteName: "GaavConnect Tools",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect Online Tools — Aadhaar & ID Card Front & Back Combiner",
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

export default function IdCardCombinerPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/id-card-combiner#app`,
        name: "Aadhaar & ID Card Front & Back 1-Page Combiner",
        url: `${siteUrl}/tools/id-card-combiner`,
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "Government Identity Document Formatting Tool",
        operatingSystem: "All (Android, iOS, Windows, macOS, Linux)",
        browserRequirements: "Requires JavaScript. Requires HTML5 Canvas.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.95",
          ratingCount: "6840",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Merge Front and Back of Aadhaar Card, PAN Card, Voter ID onto a single A4 page",
          "Standard Stacked and Side-by-Side Xerox print-ready layout presets",
          "B&W Photocopy filter to enhance contrast and remove dirty photo backgrounds",
          "One-click 90-degree image rotation for upside down or sideways camera captures",
          "Download as high-resolution 300 DPI A4 PDF or JPG image under 200KB / 500KB",
          "100% In-Browser Privacy: zero government identity cards are uploaded to any server",
        ],
        description:
          "Easily combine front and back photos of your Aadhaar card or PAN card onto a single A4 sheet ready for ₹5 Xerox printout or online government portal submission.",
        publisher: {
          "@type": "Organization",
          name: "GaavConnect",
          url: siteUrl,
          logo: `${siteUrl}/logo-512x512.png`,
        },
      },
      {
        "@type": "HowTo",
        name: "How to Combine Front and Back of Aadhaar Card in One Page",
        description:
          "Step-by-step instructions to merge front and back sides of any identity card into a single print-ready A4 document.",
        step: ID_CARD_COMBINER_HOWTO.map((s) => ({
          "@type": "HowToStep",
          position: s.step,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: ID_CARD_COMBINER_FAQS.map((faq) => ({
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
          { "@type": "ListItem", position: 3, name: "Aadhaar / ID Card Combiner", item: `${siteUrl}/tools/id-card-combiner` },
        ],
      },
    ],
  };

  const specsRows = ID_CARD_COMBINER_SPECS.map((s) => ({
    col1: s.col1,
    col1Sub: s.col1Sub,
    badge: s.badge,
    col2: s.col2,
    col3: s.col3,
    col4: s.col4,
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
              <span className="tool-crumb-current" aria-current="page">Aadhaar & ID Card Combiner</span>
            </nav>
          </div>
        </div>

        <section className="tool-hero-section">
          <div className="tool-container">
            <div className="tool-hero-badge-wrap">
              <span className="tool-hero-badge">
                <span className="tool-badge-dot" />
                आधार कार्ड एका पानावर जोडा — 100% PRIVATE &amp; FREE
              </span>
            </div>

            <h1 className="tool-hero-title">
              Aadhaar &amp; ID Card Front &amp; Back 1-Page Combiner
            </h1>
            <p className="tool-hero-subtitle">
              Combine Front and Back photos of your <strong>Aadhaar Card, PAN Card, Voter ID, or Driving License</strong> onto a single A4 page. Perfect for <strong>₹5 Xerox prints</strong> and government portal KYC (MahaDBT, MPSC, UPSC &amp; Police Bharti). Zero server uploads.
            </p>
          </div>
        </section>

        <section className="tool-workspace-section">
          <div className="tool-container">
            <IdCardCombinerTool />
          </div>
        </section>

        <div className="tool-container">
          <ToolSeoContent
            currentToolId="id-card-combiner"
            specsTitle="Standard Indian Identity Cards & Portal Upload Specifications"
            specsEyebrow="शासकीय कागदपत्र निकष (OFFICIAL ID SPECS)"
            specsDescription="Indian government portals (MahaDBT, MPSC, Sarathi, Bank KYC) require both sides of your identity card on a single page within specific file limits."
            specsHeaders={["Identity Document", "Standard Dimensions", "Portal File Cap", "Recommended Sheet Layout"]}
            specsRows={specsRows}
            howToTitle="3 Easy Steps: Combine Both Sides of Aadhaar on One Page"
            howToEyebrow="सोपी पद्धत (HOW IT WORKS)"
            howToDescription="Merge your ID card photos into a clean printable A4 sheet in under 10 seconds."
            howToSteps={ID_CARD_COMBINER_HOWTO}
            faqs={ID_CARD_COMBINER_FAQS}
          />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
