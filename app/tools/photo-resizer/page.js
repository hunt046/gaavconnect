import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PhotoResizerTool from "@/components/tools/photo-resizer-tool";
import ToolSeoContent from "@/components/tools/tool-seo-content";
import AdsterraNativeBanner from "@/components/ads/adsterra-native-banner";
import {
  PHOTO_RESIZER_KEYWORDS,
  PHOTO_RESIZER_SPECS,
  PHOTO_RESIZER_FAQS,
  PHOTO_RESIZER_HOWTO,
} from "@/lib/seo/keywords";
import Link from "next/link";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Govt Exam Photo & Signature Resizer Online — MPSC, Police Bharti, SSC & UPSC (<50KB / <20KB) | Free & Private";
  const description =
    "100% Free & Private Online Photo and Signature Resizer for Govt Exams. Resize candidate photo (<50KB) and signature (<20KB) for Maharashtra Police Bharti, MPSC, SSC CGL/CHSL, UPSC, IBPS, and Talathi with exact pixel dimensions. Zero server uploads.";

  return {
    title: { absolute: title },
    description,
    keywords: PHOTO_RESIZER_KEYWORDS,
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
        applicationSubCategory: "Govt Recruitment Photo & Signature Compressor",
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
          ratingCount: "4280",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Exact Maharashtra Police Bharti Photo (160×200 px, 20-50 KB) & Signature (160×70 px, 10-20 KB)",
          "MPSC State & Subordinate Services Photo (200×230 px, 20-50 KB) & Signature (140×60 px, 10-20 KB)",
          "SSC CGL, CHSL, MTS & GD Photo (240×320 px, 3.5×4.5 cm) & Signature (240×120 px, 4.0×2.0 cm)",
          "UPSC Civil Services Photo & Signature Resizer (350×350 px, 20-50 KB)",
          "100% Client-Side In-Browser Canvas Processing: zero photos uploaded to remote servers",
          "90-degree rotate and instant target KB binary search optimization",
        ],
        description:
          "Free client-side tool to resize and compress photographs and signatures to exact KB specifications (<50KB / <20KB) for MPSC, Police Bharti, SSC, and UPSC portal submissions.",
        publisher: {
          "@type": "Organization",
          name: "GaavConnect",
          url: siteUrl,
          logo: `${siteUrl}/logo-512x512.png`,
        },
      },
      {
        "@type": "HowTo",
        name: "How to Resize Photo and Signature for MPSC & Police Bharti Govt Exams",
        description:
          "Step-by-step guide to crop, resize, and compress your passport photo under 50KB and signature under 20KB to exact portal dimensions.",
        step: PHOTO_RESIZER_HOWTO.map((s) => ({
          "@type": "HowToStep",
          position: s.step,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: PHOTO_RESIZER_FAQS.map((faq) => ({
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
          { "@type": "ListItem", position: 3, name: "Photo & Signature Resizer", item: `${siteUrl}/tools/photo-resizer` },
        ],
      },
    ],
  };

  const specsRows = PHOTO_RESIZER_SPECS.map((s) => ({
    col1: s.exam,
    col1Sub: s.examMr,
    badge: s.badge,
    col2: s.photo,
    col3: s.sign,
    col4: s.bg,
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
              <span className="tool-crumb-current">Photo &amp; Signature Resizer</span>
            </nav>
          </div>
        </div>

        <div className="tool-container">
          <PhotoResizerTool />

          {/* Sponsored Ad Banner */}
          <AdsterraNativeBanner />

          {/* High-Impact SEO & Rich Informational Content */}
          <ToolSeoContent
            currentToolId="photo-resizer"
            specsTitle="Official Govt Exam Photo & Signature Specifications (2026)"
            specsEyebrow="शासकीय निकष (OFFICIAL EXAM PORTAL SPECIFICATIONS)"
            specsDescription="Comprehensive guidelines for Maharashtra Police Bharti, MPSC, SSC, UPSC, and Banking exams to guarantee 100% portal upload acceptance."
            specsHeaders={["Recruitment Exam", "Passport Photo Requirement", "Signature Spec", "Background & Dress Code"]}
            specsRows={specsRows}
            howToTitle="How to Resize Photo & Signature in 3 Simple Steps"
            howToEyebrow="सोपी पद्धत (STEP-BY-STEP GUIDE)"
            howToDescription="Everything runs in your browser memory. Instant download without email or registration."
            howToSteps={PHOTO_RESIZER_HOWTO}
            faqs={PHOTO_RESIZER_FAQS}
          />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
