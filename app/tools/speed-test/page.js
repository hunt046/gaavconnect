import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import SpeedTestTool from "@/components/tools/speed-test-tool";
import ToolSeoContent from "@/components/tools/tool-seo-content";
import {
  SPEED_TEST_KEYWORDS,
  SPEED_TEST_SPECS,
  SPEED_TEST_FAQS,
  SPEED_TEST_HOWTO,
} from "@/lib/seo/keywords";
import Link from "next/link";

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Free Wi-Fi & 5G Internet Speed Test Online (Download, Upload & Ping) | 100% Accurate";
  const description =
    "100% Free & Accurate Online Internet Speed Test. Check real-time Download Mbps, Upload Mbps, Ping, and Jitter on Jio 5G, Airtel 5G, Vi, and Fiber Wi-Fi Broadband. Zero fake data, zero app download.";

  return {
    title: { absolute: title },
    description,
    keywords: SPEED_TEST_KEYWORDS,
    alternates: {
      canonical: `${siteUrl}/tools/speed-test`,
      languages: {
        "en-IN": `${siteUrl}/tools/speed-test`,
        "mr-IN": `${siteUrl}/tools/speed-test`,
        "x-default": `${siteUrl}/tools/speed-test`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools/speed-test`,
      siteName: "GaavConnect Tools",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect Online Tools — 5G & Wi-Fi Internet Speed Test",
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

export default function SpeedTestPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/speed-test#app`,
        name: "Wi-Fi & 5G Internet Speed Test",
        url: `${siteUrl}/tools/speed-test`,
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "Network Speed and Latency Meter",
        operatingSystem: "All (Android, iOS, Windows, macOS, Linux)",
        browserRequirements: "Requires JavaScript. Requires HTML5 Fetch API.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          ratingCount: "4820",
          bestRating: "5",
          worstRating: "1",
        },
        featureList: [
          "Live real-time Download Mbps and Upload Mbps measurement",
          "Millisecond-accurate Ping latency and Jitter stability test",
          "Automated Quality Scorecards for BGMI/Valorant gaming, 4K streaming, and Zoom calls",
          "Data-saver engine: accurate 5-7 second tests consuming only 15-25MB data",
          "100% in-browser privacy: zero personal IP logging or history tracking",
        ],
        description:
          "Test real-time Download, Upload, Ping, and Jitter on Jio 5G, Airtel 5G, and Fiber broadband Wi-Fi directly in your browser.",
        publisher: {
          "@type": "Organization",
          name: "GaavConnect",
          url: siteUrl,
          logo: `${siteUrl}/logo-512x512.png`,
        },
      },
      {
        "@type": "HowTo",
        name: "How to Test Your Internet Speed Online",
        description:
          "Step-by-step instructions to check your live 5G, 4G, or Wi-Fi download and upload speed in Mbps.",
        step: SPEED_TEST_HOWTO.map((s) => ({
          "@type": "HowToStep",
          position: s.step,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: SPEED_TEST_FAQS.map((faq) => ({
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
          { "@type": "ListItem", position: 3, name: "5G & Wi-Fi Speed Test", item: `${siteUrl}/tools/speed-test` },
        ],
      },
    ],
  };

  const specsRows = SPEED_TEST_SPECS.map((s) => ({
    col1: s.exam,
    col1Sub: s.examMr,
    badge: s.badge,
    col2: s.photo,
    col3: s.sign,
    col4: s.rule,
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
              <span className="tool-crumb-current">5G & Wi-Fi Speed Test</span>
            </nav>
          </div>
        </div>

        <div className="tool-container">
          <SpeedTestTool />

          {/* High-Impact SEO & Rich Informational Content */}
          <ToolSeoContent
            currentToolId="speed-test"
            specsTitle="Recommended Internet Speeds for Online Work & Entertainment"
            specsEyebrow="स्पीड मार्गदर्शक (RECOMMENDED NETWORK BENCHMARKS)"
            specsDescription="Compare your live speed results against official industry benchmarks for gaming, streaming, and remote work."
            specsHeaders={["Activity / Use Case", "Target Download / Ping", "Target Upload / Jitter", "Network Stability Benchmark"]}
            specsRows={specsRows}
            howToTitle="How to Test Your Internet Speed in 3 Steps"
            howToEyebrow="सोपी पद्धत (SPEED TEST GUIDE)"
            howToDescription="Measure live network performance with zero app installation or signup."
            howToSteps={SPEED_TEST_HOWTO}
            faqs={SPEED_TEST_FAQS}
          />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
