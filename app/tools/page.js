import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import Link from "next/link";
import {
  FileText,
  UserCheck,
  Minimize2,
  Printer,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock,
  Cpu,
} from "lucide-react";
import { ONLINE_TOOLS } from "@/lib/tools-data";
import ToolsHubTracker from "@/components/tools/tools-hub-tracker";

const ICON_MAP = {
  UserCheck,
  Minimize2,
  Printer,
  FileText,
};

export const dynamic = "force-static";

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const title = "Free Online Web Tools — 100% Client-Side & Private Utilities | GaavConnect";
  const description =
    "Explore GaavConnect's suite of 100% free, client-side web tools. Govt exam photo & signature resizer, target KB image compressor, printable passport photo sheet maker, and SafeDocs PDF toolkit. Zero server uploads, maximum privacy.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "free online web tools",
      "free client side tools",
      "mpsc photo resizer online",
      "police bharti signature resize 20kb",
      "compress image to 50kb online",
      "passport photo sheet maker 4x6",
      "free pdf tools no upload",
      "gaavconnect tools",
    ],
    alternates: {
      canonical: `${siteUrl}/tools`,
      languages: {
        "en-IN": `${siteUrl}/tools`,
        "mr-IN": `${siteUrl}/tools`,
        "x-default": `${siteUrl}/tools`,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${siteUrl}/tools`,
      siteName: "GaavConnect Tools",
      locale: "en_IN",
      images: [
        {
          url: `${siteUrl}/logo-512x512.png`,
          width: 512,
          height: 512,
          alt: "GaavConnect Free Online Web Tools Suite",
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

export default function ToolsHubPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/tools#directory`,
        name: "GaavConnect Free Online Web Tools Suite",
        url: `${siteUrl}/tools`,
        description:
          "Curated suite of free, client-side web tools including Govt Exam Photo & Signature Resizer, Target KB Compressor, Passport Photo Sheet Maker, and SafeDocs PDF Toolkit.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
        ],
      },
    ],
  };

  return (
    <div className="tool-page-root">
      <ToolsHubTracker />
      <StructuredData data={structuredData} />
      <PublicNavbar />

      <main className="tool-main-content">
        {/* Breadcrumb */}
        <div className="tool-breadcrumb-bar">
          <div className="tool-container">
            <nav aria-label="Breadcrumb" className="tool-breadcrumb">
              <Link href="/" className="tool-crumb-link">Home</Link>
              <span className="tool-crumb-sep">/</span>
              <span className="tool-crumb-current">Online Tools Hub</span>
            </nav>
          </div>
        </div>

        {/* Hub Hero */}
        <section className="tools-hub-hero">
          <div className="tool-container text-center">
            <div className="tool-header-pill inline-flex">
              <Zap className="w-4 h-4 text-emerald-600 fill-emerald-600" />
              <span>100% FREE CLIENT-SIDE UTILITIES · ZERO SERVER STORAGE</span>
            </div>
            <h1 className="tools-hub-title">Daily Web Utilities Built for Speed &amp; Privacy</h1>
            <p className="tools-hub-lead">
              Powerful, lightweight online tools that process everything in your browser. No files are ever uploaded or saved on our servers.
            </p>
          </div>
        </section>

        {/* Tools Showcase Grid */}
        <section className="tools-hub-grid-section">
          <div className="tool-container">
            <div className="tools-hub-cards-grid">
              {ONLINE_TOOLS.map((tool) => {
                const IconComponent = ICON_MAP[tool.iconName] || Zap;
                return (
                  <div key={tool.id} className="tools-hub-card group">
                    <div className="hub-card-header">
                      <div
                        className="hub-card-icon"
                        style={{
                          backgroundColor: tool.bgColor,
                          borderColor: tool.borderColor,
                          color: tool.color,
                        }}
                      >
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <span className={`tools-card-badge badge-${tool.badgeType}`}>
                        {tool.badge}
                      </span>
                    </div>

                    <div className="hub-card-body">
                      <span className="hub-card-category">{tool.category}</span>
                      <h2 className="hub-card-title">{tool.title}</h2>
                      <p className="hub-card-tagline">{tool.tagline}</p>

                      <ul className="hub-card-features">
                        {tool.features.map((feat, idx) => (
                          <li key={idx}>
                            <span className="tools-feat-dot" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="hub-card-footer">
                      <Link href={tool.href} className="hub-card-btn group-hover:bg-emerald-700">
                        <span>Launch Tool</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Privacy & Architecture Guarantees */}
        <section className="tools-hub-trust-section">
          <div className="tool-container">
            <div className="tools-trust-card">
              <div className="tools-trust-header">
                <ShieldCheck className="w-8 h-8 text-emerald-400" />
                <div>
                  <h3 className="tools-trust-title">Why GaavConnect Tools are 100% Private</h3>
                  <p className="tools-trust-subtitle">
                    Standard online compressors and photo editors upload your Aadhaar, signatures, and personal photos to third-party cloud servers. We do not.
                  </p>
                </div>
              </div>

              <div className="tools-trust-grid">
                <div className="trust-item">
                  <Cpu className="w-5 h-5 text-emerald-400 mb-2" />
                  <strong>Zero Server Processing</strong>
                  <p>Our algorithms run directly on your phone or PC hardware via modern HTML5 Canvas, WebAssembly, and Blob APIs.</p>
                </div>
                <div className="trust-item">
                  <Lock className="w-5 h-5 text-emerald-400 mb-2" />
                  <strong>Never Saved, Never Tracked</strong>
                  <p>Your documents, signatures, and photographs remain strictly in local memory and disappear the second you close the tab.</p>
                </div>
                <div className="trust-item">
                  <Zap className="w-5 h-5 text-emerald-400 mb-2" />
                  <strong>Lightning Fast &amp; AdSense Compliant</strong>
                  <p>No waiting for upload queues. Instant conversions designed with clean, policy-compliant layout standards.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
