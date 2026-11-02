import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import ContentItem from "@/models/ContentItem";
import Business from "@/models/Business";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PlaceShareButton from "@/components/place-share-button";
import RichMarkdownRenderer from "@/components/rich-markdown-renderer";
import { buildEntityMetadata, getEntityStructuredData } from "@/lib/seo/public-metadata";
import { toDomainImageUrl } from "@/lib/cloudinary/url";

export const dynamic = "force-dynamic";

const staticGuides = {
  "choosing-a-local-service": {
    title: "How to choose a local service",
    summary: "A practical checklist for comparing local service providers and asking the right questions before you book.",
    location: "Nashik District",
    body: `## Overview

Choosing a reliable service provider requires clarity on scope, timing, and terms. Whether you are hiring a local mechanic, booking a stay, or ordering catering, these practical guidelines help you make confident decisions.

---

## 1. Be clear about the job
Describe what you need, where the work is required and any important constraints. Clear expectations make it easier to compare responses.

## 2. Ask about scope and cost
Before agreeing to work, ask what is included, what may cost extra, how changes are handled and when payment is due. Get important terms in writing where appropriate.

## 3. Check relevant experience
For specialist or regulated work, ask about relevant experience, licences, qualifications or insurance where applicable. Verify credentials with the appropriate source when the stakes are high.

## 4. Confirm availability and contact details
Confirm timing, address, service area and the best contact method directly. Directory details may not reflect last-minute changes.

## 5. Make a considered decision
Compare the information you receive, ask follow-up questions and avoid pressure to pay before you understand the service and terms.`
  },
  "useful-business-listing": {
    title: "What makes a useful business listing?",
    summary: "A checklist of the business details that help people understand an offering and take the next step.",
    location: "Nashik District",
    body: `## Overview

A well-crafted business listing gives potential customers immediate confidence. Here are the core elements that ensure your business stands out on GaavConnect.

---

## 1. Use the real business name
Choose the name customers recognise on your storefront. Avoid adding repeated location or service keywords that make the name confusing or spammy.

## 2. Choose the closest category
A relevant category helps people understand what the business does and helps directory search and filters stay genuinely useful.

## 3. Write for customers first
Explain the main products or services, who they are for and what makes the offering clear. Specific, honest information is more useful than generic superlatives.

## 4. Keep location and contact details current
Check address, service area, phone, website and other contact details before submitting. Only share contact details intended for public business use.

## 5. Use genuine images and update changes
Use images you own or have permission to publish. Update important changes such as a move, new services or changed contact details.`
  },
  "before-you-visit": {
    title: "A checklist before visiting a business",
    summary: "Simple checks that can save a wasted trip and help you arrive prepared.",
    location: "Nashik District",
    body: `## Overview

Visiting a new business or destination in a rural or highway town requires a little preparation. These quick checks prevent wasted trips and ensure smooth visits.

---

## 1. Confirm opening hours
Hours may change for holidays, staffing or special events. Contact the business if your visit depends on a particular time or late arrival.

## 2. Check the location & landmark
Confirm the address, entrance, landmark or service area. Use a map service for directions and allow extra travel time for local road conditions.

## 3. Ask about availability
For appointments, special products, dining tables or repair services, check availability by phone before travelling.

## 4. Understand prices and payment methods
Ask about current pricing, accepted payment methods (cash vs UPI), and any booking or cancellation terms that matter to you.

## 5. Keep sensitive information private
Share only information necessary for the service. Never disclose passwords, one-time codes or banking credentials to prove your identity.`
  },
  "business-discovery-basics": {
    title: "Help your local business get discovered",
    summary: "Practical ways to keep your business information clear, consistent and useful to customers online.",
    location: "Nashik District",
    body: `## Overview

Local search visibility is built on consistency and real customer value. Here is how small businesses in Ghoti, Igatpuri, and Nashik can build enduring online presence.

---

## 1. Keep the basics consistent
Use the same real business name, address and public contact details across the places where customers find you. Correct inconsistencies whenever details change.

## 2. Explain your service in plain language
Write a concise description of what you offer, the area you serve and the customers you help. Avoid stuffing the same search terms into every sentence.

## 3. Choose useful categories
Select the category that most accurately describes the business. Add details that distinguish your service rather than choosing unrelated categories for reach.

## 4. Maintain customer trust
Use genuine photos, answer customer enquiries professionally and update outdated information promptly. Never publish fabricated reviews.

## 5. Treat SEO as a long-term practice
A complete listing helps people understand your business, but no single listing guarantees rankings, leads or sales. Keep improving the real customer experience.`
  }
};

function estimateReadingTime(text = "") {
  if (!text) return "4 min read";
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(3, Math.ceil(words / 170));
  return `${minutes} min read`;
}

async function getGuide(slug) {
  try {
    await connectDB();
    const guide = await ContentItem.findOne({ slug, kind: "guide", status: "published" })
      .populate("location", "name slug type")
      .lean();

    if (guide) {
      let nearbyBusinesses = [];
      let relatedPlaces = [];

      if (guide.location?._id) {
        [nearbyBusinesses, relatedPlaces] = await Promise.all([
          Business.find({
            status: "published",
            location: guide.location._id,
          })
            .select("name slug tagline category contact coverImage")
            .populate("category", "name slug")
            .limit(3)
            .lean(),
          ContentItem.find({
            kind: "place",
            status: "published",
            location: guide.location._id,
          })
            .select("title slug summary coverImage")
            .limit(3)
            .lean(),
        ]);
      }

      return { guide, nearbyBusinesses, relatedPlaces, isStatic: false };
    }
  } catch (error) {
    console.error("[GUIDE DETAIL] Error loading guide:", error.message);
  }

  // Fallback to static guide
  if (staticGuides[slug]) {
    const staticItem = staticGuides[slug];
    return {
      guide: {
        title: staticItem.title,
        slug,
        summary: staticItem.summary,
        body: staticItem.body,
        location: { name: staticItem.location, slug: "nashik" },
        coverImage: { url: "" },
      },
      nearbyBusinesses: [],
      relatedPlaces: [],
      isStatic: true,
    };
  }

  return null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (staticGuides[slug]) {
    const s = staticGuides[slug];
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
    return {
      title: { absolute: `${s.title} | GaavConnect Guides` },
      description: s.summary,
      keywords: [s.title, "Nashik local guide", "Ghoti", "Igatpuri", "GaavConnect"],
      alternates: { canonical: `${siteUrl}/guides/${slug}` },
    };
  }
  return buildEntityMetadata({ type: "guide", slug, path: "guides" });
}

export default async function GuideDetailPage({ params }) {
  const { slug } = await params;
  const data = await getGuide(slug);
  if (!data?.guide) notFound();

  const { guide, nearbyBusinesses, relatedPlaces, isStatic } = data;
  const structuredData = !isStatic ? await getEntityStructuredData({ type: "guide", slug }) : null;
  const readingTime = estimateReadingTime(guide.body);

  return (
    <>
      {structuredData && <StructuredData data={structuredData} />}
      <div className="site-shell min-h-screen flex flex-col justify-between bg-[#fbfaf7] text-[#202a24]">
        <PublicNavbar />

        <main className="flex-1 w-full pb-16">
          {/* Breadcrumb Navigation */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3">
            <nav
              className="flex items-center gap-1.5 text-xs text-slate-500 overflow-x-auto py-1 whitespace-nowrap"
              aria-label="Breadcrumb"
            >
              <Link href="/" className="hover:text-emerald-700 transition font-medium">
                Home
              </Link>
              <span className="text-slate-300">/</span>
              <Link href="/guides" className="hover:text-emerald-700 transition font-medium">
                Guides
              </Link>
              <span className="text-slate-300">/</span>
              {guide.location?.name && (
                <>
                  <Link
                    href={`/locations/${guide.location.slug || ""}`}
                    className="hover:text-emerald-700 transition font-medium"
                  >
                    {guide.location.name}
                  </Link>
                  <span className="text-slate-300">/</span>
                </>
              )}
              <span className="font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-none">
                {guide.title}
              </span>
            </nav>
          </div>

          {/* Hero Visual Banner */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
            <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md border border-slate-200/80 bg-slate-950 aspect-[16/10] sm:aspect-[21/9] max-h-[460px]">
              {guide.coverImage?.url ? (
                <img
                  src={toDomainImageUrl(guide.coverImage.url)}
                  alt={guide.coverImage.alt || guide.title}
                  className="w-full h-full object-cover block"
                />
              ) : (
                /* Elegant SVG gradient fallback when user has not yet uploaded an image */
                <div className="w-full h-full bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(16,185,129,0.15),transparent_60%)] pointer-events-none" />
                  <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
                  <span className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-emerald-300 text-3xl flex items-center justify-center mb-3 shadow-inner">
                    📖
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                    GaavConnect Editorial Field Guide
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    {guide.location?.name ? `${guide.location.name} · Nashik District` : "Nashik Highway & Valley Corridor"}
                  </span>
                </div>
              )}

              {/* Rich Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20 pointer-events-none" />

              {/* Floating Top Badges */}
              <div className="absolute top-4 sm:top-6 left-4 sm:left-6 flex flex-wrap items-center gap-2 z-10">
                {guide.location?.name && (
                  <Link
                    href={`/locations/${guide.location.slug || ""}`}
                    className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-emerald-900 hover:bg-white px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold shadow-md transition"
                  >
                    <span className="text-emerald-600">⌖</span> {guide.location.name} · Nashik
                  </Link>
                )}
                <span className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-md text-emerald-300 border border-emerald-300/30 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm">
                  ✦ Curated Field Note
                </span>
                <span className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-md text-slate-300 border border-white/20 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm">
                  ⏱ {readingTime}
                </span>
              </div>

              {/* Bottom Hero Title & Metadata */}
              <div className="absolute bottom-4 sm:bottom-8 left-4 sm:left-8 right-4 sm:right-8 z-10 text-white">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5 block drop-shadow">
                  Local Itinerary & Road Guide
                </span>
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                  {guide.title}
                </h1>
              </div>
            </div>
          </div>

          {/* Main Content Layout (Responsive 2-Column on Desktop) */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Primary Content (8 Columns) */}
              <div className="lg:col-span-8 space-y-6">
                {/* Summary Box */}
                {guide.summary && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-sm">
                    <div className="flex items-start gap-3.5">
                      <div className="w-1.5 self-stretch bg-emerald-600 rounded-full shrink-0" />
                      <p className="text-base sm:text-lg font-medium text-slate-700 leading-relaxed">
                        {guide.summary}
                      </p>
                    </div>
                  </div>
                )}

                {/* Detailed Guide Content Rendered with RichMarkdownRenderer */}
                {guide.body && (
                  <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-6 sm:p-9 shadow-sm">
                    <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                        📖
                      </span>
                      <div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                          Curated Route, Itinerary & Insights
                        </h2>
                        <p className="text-xs text-slate-500">
                          Researched recommendations from GaavConnect local community editors.
                        </p>
                      </div>
                    </div>
                    <RichMarkdownRenderer content={guide.body} />
                  </div>
                )}

                {/* Related Places along this route */}
                {relatedPlaces.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900">
                          Landmarks & Places in {guide.location?.name || "this area"}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Key destinations covered along this trail.
                        </p>
                      </div>
                      <Link
                        href="/places"
                        className="text-xs font-bold text-emerald-700 hover:underline shrink-0"
                      >
                        All places ↗
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {relatedPlaces.map((pl) => (
                        <Link
                          key={pl._id.toString()}
                          href={`/places/${pl.slug}`}
                          className="bg-slate-50/80 rounded-xl border border-slate-200/70 p-3.5 hover:border-emerald-300 hover:shadow-xs transition group block"
                        >
                          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                            📍 Landmark
                          </span>
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition line-clamp-1">
                            {pl.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {pl.summary}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nearby Verified Services & Stays */}
                {nearbyBusinesses.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900">
                          Recommended businesses & dhabas in {guide.location?.name || "this area"}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Verified local services ready to serve road-trippers and travelers.
                        </p>
                      </div>
                      <Link
                        href={`/businesses?location=${guide.location?.slug || ""}`}
                        className="text-xs font-bold text-emerald-700 hover:underline shrink-0"
                      >
                        View all ↗
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {nearbyBusinesses.map((biz) => (
                        <div
                          key={biz._id.toString()}
                          className="bg-slate-50/70 rounded-xl border border-slate-200/80 p-4 hover:border-emerald-300 hover:shadow-sm transition flex flex-col justify-between"
                        >
                          <div>
                            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                              {biz.category?.name || "Local Business"}
                            </span>
                            <h3 className="text-sm font-bold text-slate-900">
                              <Link href={`/businesses/${biz.slug}`} className="hover:text-emerald-700 transition">
                                {biz.name}
                              </Link>
                            </h3>
                            <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                              {biz.tagline || "Verified local service"}
                            </p>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between">
                            {biz.contact?.phone ? (
                              <a
                                href={`tel:${biz.contact.phone}`}
                                className="text-xs font-semibold text-slate-700 hover:text-emerald-700 transition"
                              >
                                📞 Call
                              </a>
                            ) : (
                              <span />
                            )}
                            <Link
                              href={`/businesses/${biz.slug}`}
                              className="text-xs font-bold text-emerald-700 hover:underline"
                            >
                              View details ↗
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar: Location, Route Info & Share (4 Columns) */}
              <aside className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm sticky top-24 space-y-5">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
                    <span>📖</span> Guide Fast Facts
                  </h3>

                  <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100/70">
                      <span className="text-slate-400 font-medium">Focus Area</span>
                      <span className="font-semibold text-slate-800">
                        {guide.location?.name || "Nashik"} · Maharashtra
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100/70">
                      <span className="text-slate-400 font-medium">Read Time</span>
                      <span className="font-semibold text-emerald-700">
                        {readingTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100/70">
                      <span className="text-slate-400 font-medium">Format</span>
                      <span className="font-semibold text-slate-800">
                        Curated Road Itinerary
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-slate-400 font-medium">Verified by</span>
                      <span className="font-semibold text-slate-800">GaavConnect Editorial</span>
                    </div>
                  </div>

                  {/* Share button */}
                  <PlaceShareButton title={guide.title} />

                  {/* Add business promo callout */}
                  <div className="pt-4 border-t border-slate-100 text-center">
                    <p className="text-xs text-slate-500 mb-2">
                      Run a dhaba, farmstay, or service along this trail?
                    </p>
                    <Link
                      href="/add-business"
                      className="inline-block text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      + Get Your Business Listed
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </main>

        <PublicFooter />
      </div>
    </>
  );
}
