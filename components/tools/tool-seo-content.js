import Link from "next/link";
import { ONLINE_TOOLS } from "@/lib/tools-data";
import { SponsoredProductsShelf } from "@/components/sponsored-product-card";
import MerchantListingPromo from "@/components/tools/merchant-listing-promo";
import FitLedgerPromoBanner from "@/components/tools/fitledger-promo-banner";

export default function ToolSeoContent({
  currentToolId,
  specsTitle,
  specsEyebrow = "शासकीय निकष (OFFICIAL SPECIFICATIONS)",
  specsDescription,
  specsHeaders = ["Exam / Requirement", "Photo Dimensions & KB", "Signature Spec", "Background Rule"],
  specsRows = [],
  howToTitle,
  howToEyebrow = "सोपी पद्धत (HOW IT WORKS)",
  howToDescription,
  howToSteps = [],
  faqs = [],
}) {
  const otherTools = ONLINE_TOOLS.filter((t) => t.id !== currentToolId);

  return (
    <div className="tool-seo-content-container space-y-10 pt-10 pb-6">
      {/* 1. Official Specifications Matrix Table */}
      {specsRows.length > 0 && (
        <section className="safedocs-specs-section" aria-label="Official Portal Requirements">
          <div className="safedocs-section-header">
            <span className="eyebrow">{specsEyebrow}</span>
            <h2>{specsTitle}</h2>
            {specsDescription && <p>{specsDescription}</p>}
          </div>

          <div className="safedocs-table-responsive">
            <div className="safedocs-table-scroll-hint sm:hidden">
              👈 आडवे स्क्रोल करा (Swipe horizontally to view full table) 👉
            </div>
            <table className="safedocs-specs-table">
              <thead>
                <tr>
                  {specsHeaders.map((header, i) => (
                    <th key={i}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specsRows.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <strong style={{ color: "#1c3d2e", display: "inline-block" }}>{row.col1}</strong>
                      {row.col1Sub && (
                        <span style={{ fontSize: "11px", color: "#637166", display: "block" }}>
                          {row.col1Sub}
                        </span>
                      )}
                      {row.badge && <span className="safedocs-portal-badge">{row.badge}</span>}
                    </td>
                    <td>
                      <span className="safedocs-size-pill">{row.col2}</span>
                    </td>
                    <td>{row.col3}</td>
                    <td>
                      <strong style={{ color: "#2d3748" }}>{row.col4}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. Step-by-Step How To Guide */}
      {howToSteps.length > 0 && (
        <section className="safedocs-how-section" aria-label="Step-by-Step Instructions">
          <div className="safedocs-section-header">
            <span className="eyebrow">{howToEyebrow}</span>
            <h2>{howToTitle}</h2>
            {howToDescription && <p>{howToDescription}</p>}
          </div>

          <div className="safedocs-how-grid">
            {howToSteps.map((step, idx) => (
              <div className="safedocs-how-card" key={idx}>
                <span className="card-number">{step.step || idx + 1}</span>
                <h3>{step.name}</h3>
                {step.nameMr && (
                  <p style={{ fontSize: "12px", color: "#1c3d2e", fontWeight: 700, margin: "0 0 6px" }}>
                    {step.nameMr}
                  </p>
                )}
                <p style={{ margin: 0, color: "#556458", fontSize: "13.5px", lineHeight: 1.5 }}>
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. 100% Client-Side Privacy Guarantee */}
      <section className="safedocs-privacy-showcase" aria-label="100% Client-Side Privacy Guarantee">
        <span className="promo-eyebrow" style={{ color: "#86efac" }}>
          १००% सुरक्षित व खाजगी (ZERO SERVER UPLOADS)
        </span>
        <h3>Why GaavConnect Tools are 100% Safe &amp; Private</h3>
        <p>
          Unlike commercial web utilities that upload your confidential photographs, Aadhaar cards, signatures, and certificates to remote third-party cloud servers, GaavConnect runs 100% in your device&apos;s browser memory via HTML5 Canvas and WebAssembly. Your personal files never leave your phone or computer.
        </p>
        <div className="safedocs-comparison-chips">
          <span className="comparison-chip yes">✓ 100% In-Browser Memory</span>
          <span className="comparison-chip yes">✓ Zero Server File Storage</span>
          <span className="comparison-chip yes">✓ No Phone Number or Login Required</span>
          <span className="comparison-chip yes">✓ No Watermark Added</span>
          <span className="comparison-chip yes">✓ Fast Browser Processing</span>
        </div>
      </section>

      {/* 4. Cross-Tool Interlinking Hub */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <span className="text-[11px] font-bold text-emerald-700 tracking-wider uppercase">
            अधिक टूल्स (MORE UTILITIES)
          </span>
          <h3 className="text-base font-bold text-slate-900 mt-0.5">Explore Other Online Tools</h3>
          <p className="text-xs text-slate-500">
            Fast, client-side tools designed for students, job applicants &amp; daily document workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {otherTools.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/50"
            >
              <div>
                <span className="text-xs font-bold text-slate-900 line-clamp-1">{tool.title}</span>
                <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">{tool.tagline}</p>
              </div>
              <span className="mt-3 text-[11px] font-bold text-emerald-700">Open Tool →</span>
            </Link>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block mb-2">
            Popular Document &amp; Exam Workflows (लोकप्रिय शोध)
          </span>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {[
              { label: "Aadhaar Front & Back 1-Page Combine", href: "/tools/id-card-combiner" },
              { label: "MPSC & Police Bharti Photo (<50KB)", href: "/tools/photo-resizer" },
              { label: "Resize Signature Under 20KB", href: "/tools/photo-resizer" },
              { label: "Compress Image to 20KB / 50KB / 100KB", href: "/tools/image-compressor" },
              { label: "4x6 Passport Photo Sheet (8 Photos)", href: "/tools/passport-photo" },
              { label: "Merge PDF Certificates Online", href: "/tools/merge-pdf" },
              { label: "Compress PDF Under 2MB / 500KB", href: "/tools/compress-pdf" },
              { label: "Convert Photos / Marksheets to A4 PDF", href: "/tools/jpg-to-pdf" },
              { label: "Jio & Airtel 5G Speed Test", href: "/tools/speed-test" },
              { label: "All Free Browser Tools", href: "/tools" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-bold text-emerald-900 hover:border-emerald-300 hover:bg-emerald-50 transition"
              >
                {item.label} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Local Xerox & Stationery Support */}
      <section className="safedocs-local-promo">
        <div className="promo-inner">
          <div className="promo-text">
            <span className="promo-eyebrow">स्थानिक सेवा व प्रिंटिंग (LOCAL SUPPORT)</span>
            <h3>Need Physical Color Xerox, Lamination or Stamp Paper?</h3>
            <p>
              Find verified cyber cafés, stationery shops, and digital Xerox centers across Ghoti, Igatpuri, and Nashik on GaavConnect with contact numbers and exact directions.
            </p>
          </div>
          <Link href="/businesses?category=printing-press-and-stationery" className="btn-promo-explore">
            <span>Find Local Print &amp; Xerox Shops →</span>
          </Link>
        </div>
      </section>

      {/* 5.5 Business Conversion Promo for CSC Centers, Studios & Local Shops */}
      <MerchantListingPromo />

      {/* 5.6 FitLedger Gym & Fitness Studio SaaS Spotlight */}
      <FitLedgerPromoBanner />

      {/* 6. Sponsored Supplies & Accessories (Amazon Associate) */}
      <SponsoredProductsShelf
        placement="tools"
        limit={3}
        title="Recommended Office, Print & Document Supplies"
        subtitle="Top-rated photo papers, lamination pouches, and accessories for home, studio & cyber cafe."
      />

      {/* 7. Bilingual FAQ Section (Google Featured Snippets) */}
      {faqs.length > 0 && (
        <section className="safedocs-faq-section" aria-label="Frequently Asked Questions">
          <div className="faq-heading">
            <span className="eyebrow">नेहमी विचारले जाणारे प्रश्न (FAQ)</span>
            <h2>Frequently Asked Questions</h2>
            <p>Common questions about file limits, portal guidelines, and privacy.</p>
          </div>

          <div className="faq-grid">
            {faqs.map((faq, idx) => (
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
        </section>
      )}

      {/* 7. Official Legal & Non-Affiliation Disclaimer */}
      <aside className="safedocs-disclaimer-box" aria-label="Official Non-Affiliation Disclaimer">
        <p className="safedocs-disclaimer-text">
          <strong>अस्वीकरण / Non-Affiliation Disclaimer:</strong> GaavConnect (गाव कनेक्ट) is an independent local utility platform and business directory. This website and its online document formatting utilities are <strong>not affiliated, endorsed by, authorized, or associated</strong> with UIDAI (Unique Identification Authority of India), MahaDBT, MPSC, UPSC, MoRTH (Parivahan), or any Indian government department or authority. All trademarks, registered logos, and document names (such as Aadhaar, PAN Card, Voter ID, Driving License) remain the exclusive property of their respective official issuers. All tools operate 100% locally in your client browser memory; no personal identity numbers, photos, or documents are ever uploaded, transmitted, or stored on our servers.
        </p>
      </aside>
    </div>
  );
}
