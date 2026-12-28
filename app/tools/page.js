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
  Wifi,
  CreditCard,
} from "lucide-react";
import { ONLINE_TOOLS } from "@/lib/tools-data";
import ToolsHubTracker from "@/components/tools/tools-hub-tracker";
import { TOOLS_HUB_KEYWORDS, TOOLS_HUB_FAQS } from "@/lib/seo/keywords";
import { buildToolMetadata, buildToolWebPageSchema } from "@/lib/seo/tool-page-seo";
import FitLedgerPromoBanner from "@/components/tools/fitledger-promo-banner";
import { SponsoredProductsShelf } from "@/components/sponsored-product-card";

const ICON_MAP = {
  UserCheck,
  Minimize2,
  Printer,
  FileText,
  Wifi,
  CreditCard,
};

export const dynamic = "force-static";

const TOOLS_HUB_TITLE = "Free Online PDF, Photo & Govt Exam Tools | GaavConnect";
const TOOLS_HUB_DESCRIPTION =
  "Free in-browser online tools for PDF merge & compress, Aadhaar ID combiner, 50KB/20KB exam photo resizer, 4x6 passport sheet & 5G speed test. Zero uploads.";

export function generateMetadata() {
  return buildToolMetadata({
    path: "/tools",
    title: TOOLS_HUB_TITLE,
    description: TOOLS_HUB_DESCRIPTION,
    keywords: TOOLS_HUB_KEYWORDS,
    siteName: "GaavConnect Tools",
    imageAlt: "GaavConnect Free Online PDF, Photo & Govt Exam Tools",
  });
}

export default function ToolsHubPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      buildToolWebPageSchema({
        siteUrl,
        path: "/tools",
        title: TOOLS_HUB_TITLE,
        description: TOOLS_HUB_DESCRIPTION,
        speakableSelectors: ["h1", ".tools-hub-lead"],
      }),
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/tools#directory`,
        name: "GaavConnect Online Web Tools Suite",
        url: `${siteUrl}/tools`,
        description:
          "Curated suite of fast, client-side web tools including Govt Exam Photo & Signature Resizer, Target KB Compressor, Passport Photo Sheet Maker, and SafeDocs PDF Toolkit.",
      },
      {
        "@type": "ItemList",
        name: "GaavConnect Online Tools",
        itemListElement: ONLINE_TOOLS.map((tool, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: tool.title,
          url: `${siteUrl}${tool.href}`,
          description: tool.tagline,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: TOOLS_HUB_FAQS.map((faq) => ({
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
              <span>PRIVATE CLIENT-SIDE UTILITIES · ZERO SERVER STORAGE</span>
            </div>
            <h1 className="tools-hub-title">Free Online PDF, Photo &amp; Govt Exam Tools</h1>
            <p className="tools-hub-lead">
              Fast, browser-only utilities for Aadhaar &amp; ID cards, MPSC/SSC photo &amp; signature sizing, PDF compression, and 5G speed checks — zero server uploads.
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

        {/* Ecosystem SaaS Spotlights: Zapiya & FitLedger */}
        <section className="tool-container pb-10 space-y-6">
          <div className="rounded-3xl border border-indigo-200/40 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-7 sm:p-10 text-white shadow-xl shadow-indigo-950/20 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                ⚡ Sister Product by Om Vilas Shinde
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Zapiya – ATS Resume Builder
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Applying for IT, engineering, software, or private jobs? Build single-column Harvard &amp; tech ATS resumes with instant vector PDF download and zero watermarks.
              </p>
            </div>
            <a
              href="https://www.zapiya.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 shrink-0"
            >
              <span>Build ATS Resume</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <FitLedgerPromoBanner />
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
                  <strong>Lightning Fast &amp; Clean</strong>
                  <p>No waiting for upload queues. Instant conversions designed with high performance and zero intrusive ads.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recommended Office, Print & Tech Gear (Amazon Affiliate) */}
        <section className="tool-container pb-4">
          <SponsoredProductsShelf
            placement="tools"
            limit={3}
            title="Essential Office, Printing & Tech Gear"
            subtitle="Top-rated photo papers, lamination pouches, and accessories recommended for cyber cafes and home desks."
          />
        </section>

        {/* Bilingual FAQ Section (Google Rich Snippets) */}
        <section className="tool-container pt-8 pb-14">
          <div className="safedocs-faq-section" aria-label="Frequently Asked Questions">
            <div className="faq-heading">
              <span className="eyebrow">नेहमी विचारले जाणारे प्रश्न (FAQ)</span>
              <h2>Frequently Asked Questions</h2>
              <p>Everything you need to know about GaavConnect online web tools and privacy.</p>
            </div>

            <div className="faq-grid">
              {TOOLS_HUB_FAQS.map((faq, idx) => (
                <div className="faq-card" key={idx}>
                  <h4>{faq.question}</h4>
                  {faq.questionMr && (
                    <p style={{ fontSize: "12px", color: "#1c3d2e", fontWeight: 700, marginBottom: "6px" }}>
                      {faq.questionMr}
                    </p>
                  )}
                  <p>{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
