import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import ImageCompressorTool from "@/components/tools/image-compressor-tool";
import ToolSeoContent from "@/components/tools/tool-seo-content";
import {
  IMAGE_COMPRESSOR_KEYWORDS,
  IMAGE_COMPRESSOR_SPECS,
  IMAGE_COMPRESSOR_FAQS,
  IMAGE_COMPRESSOR_HOWTO,
} from "@/lib/seo/keywords";
import { buildToolMetadata, buildToolWebPageSchema } from "@/lib/seo/tool-page-seo";
import Link from "next/link";

export const dynamic = "force-static";

const IMAGE_COMPRESSOR_TITLE = "Compress Image to 20KB, 50KB, 100KB Free | GaavConnect";
const IMAGE_COMPRESSOR_DESCRIPTION =
  "Free target KB image compressor. Shrink JPG, PNG & WebP photos to exact 20KB, 50KB, 100KB, or 200KB for govt portals & college forms without quality loss.";

export function generateMetadata() {
  return buildToolMetadata({
    path: "/tools/image-compressor",
    title: IMAGE_COMPRESSOR_TITLE,
    description: IMAGE_COMPRESSOR_DESCRIPTION,
    keywords: IMAGE_COMPRESSOR_KEYWORDS,
    siteName: "GaavConnect Tools",
    imageAlt: "GaavConnect Free Target KB Image Compressor",
  });
}

export default function ImageCompressorPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      buildToolWebPageSchema({
        siteUrl,
        path: "/tools/image-compressor",
        title: IMAGE_COMPRESSOR_TITLE,
        description: IMAGE_COMPRESSOR_DESCRIPTION,
      }),
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/image-compressor#app`,
        name: "Target KB Image Compressor",
        url: `${siteUrl}/tools/image-compressor`,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: "Lossless Image Size Reducer and Target KB Compressor",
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
          ratingCount: "3650",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Compress JPG, PNG & WebP images to exact target KB (20KB, 50KB, 100KB, 200KB, 500KB)",
          "Batch image compression: process multiple photos at once with 1-click Download All",
          "Instant side-by-side visual preview with byte weight indicators",
          "100% In-Browser Privacy: zero photos sent to remote servers",
          "Smart aspect-ratio scaling to avoid pixelation and blur at low file sizes",
        ],
        description:
          "Compress JPG, PNG, and WebP images to exact target file sizes (20KB, 50KB, 100KB, 200KB) directly in your browser with zero server uploads.",
        publisher: {
          "@type": "Organization",
          name: "GaavConnect",
          url: siteUrl,
          logo: `${siteUrl}/logo-512x512.png`,
        },
      },
      {
        "@type": "HowTo",
        name: "How to Compress Images to an Exact File Size in KB",
        description:
          "Step-by-step instructions to downscale and compress images to 20KB, 50KB, or 100KB for government job and entrance exam applications.",
        step: IMAGE_COMPRESSOR_HOWTO.map((s) => ({
          "@type": "HowToStep",
          position: s.step,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: IMAGE_COMPRESSOR_FAQS.map((faq) => ({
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
          { "@type": "ListItem", position: 3, name: "Image Compressor", item: `${siteUrl}/tools/image-compressor` },
        ],
      },
    ],
  };

  const specsRows = IMAGE_COMPRESSOR_SPECS.map((s) => ({
    col1: s.target,
    col1Sub: s.targetMr,
    badge: s.badge,
    col2: s.format,
    col3: s.typicalUse,
    col4: s.quality,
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
              <span className="tool-crumb-current">Target KB Image Compressor</span>
            </nav>
          </div>
        </div>

        <div className="tool-container">
          <ImageCompressorTool />

          {/* High-Impact SEO & Rich Informational Content */}
          <ToolSeoContent
            currentToolId="image-compressor"
            specsTitle="Standard Target Size Presets for Documents & Portals"
            specsEyebrow="नियम व मार्गदर्शक (PORTAL UPLOAD SIZE GUIDELINES)"
            specsDescription="Choose the right target KB limit for your documents to ensure fast uploads and immediate acceptance."
            specsHeaders={["Target KB Size", "Recommended Output Format", "Typical Portal Use Case", "Clarity & Readability"]}
            specsRows={specsRows}
            howToTitle="How to Compress Images in 3 Easy Steps"
            howToEyebrow="सोपी पद्धत (COMPRESSION GUIDE)"
            howToDescription="Batch compress single or multiple images directly in your phone or PC memory."
            howToSteps={IMAGE_COMPRESSOR_HOWTO}
            faqs={IMAGE_COMPRESSOR_FAQS}
          />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
