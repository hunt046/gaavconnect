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
import { findLandmarkBySlug } from "@/lib/data/town-guides";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import { SponsoredProductsShelf } from "@/components/sponsored-product-card";

export const dynamic = "force-dynamic";

async function getPlace(slug) {
  try {
    await connectDB();
    let place = await ContentItem.findOne({ slug, kind: "place", status: "published" })
      .populate("location", "name slug type address coverImage")
      .lean();

    if (!place) {
      const landmark = findLandmarkBySlug(slug);
      if (landmark) {
        const Location = (await import("@/models/Location")).default;
        const loc = await Location.findOne({ slug: landmark.townSlug, status: "active" })
          .select("name slug type address coverImage")
          .lean();

        place = {
          _id: "landmark-" + landmark.slug,
          slug: landmark.slug,
          title: landmark.title,
          summary: landmark.desc,
          kind: "place",
          location: loc || {
            name: landmark.townName,
            slug: landmark.townSlug,
            type: "city",
            address: { state: "Maharashtra" },
          },
          coverImage: {
            url: landmark.image?.url || (typeof landmark.image === "string" ? landmark.image : "") || loc?.coverImage?.url || "",
            alt: landmark.title,
          },
          body: `# ${landmark.title} — Visitor & Landmark Guide

${landmark.desc}

---

## Quick Landmark Snapshot
- **Location:** ${landmark.title}, ${landmark.taluka || landmark.townName}
- **Region:** ${landmark.taluka || landmark.townName}
- **Best Season to Visit:** October to March (Pleasant Autumn & Winter)
- **Category:** ${landmark.tag}
- **Verified Listing:** Curated Destination on GaavConnect

---

## Why Visit ${landmark.title}
${landmark.desc} As one of the premier highlights of **${landmark.townName}**, this destination attracts local travelers, weekend road-trippers, and history enthusiasts across Maharashtra. 

### Key Highlights:
1. **Scenic & Cultural Significance:** Renowned for its unique setting, rich architecture, and authentic local surroundings.
2. **Easy Connectivity:** Well connected by major state transport, regional bus lines, and national highway corridors.
3. **Local Food & Commerce:** Surrounded by authentic Maharashtrian eateries, local bazaars, and trusted merchants listed on GaavConnect.

---

## Travel & Navigation Tips
- **Transit:** Easily accessible via regional roads connecting ${landmark.townName} with surrounding districts.
- **Local Services:** Discover verified local stores, automotive repair, food stalls, and family stays directly on GaavConnect.
`,
          seo: {
            title: `${landmark.title} | ${landmark.townName} Landmark & Visitor Guide`,
            description: landmark.desc,
          },
          status: "published",
        };
      }
    }

    if (!place) return null;

    let nearbyBusinesses = [];
    if (place.location?._id && typeof place.location._id === "object") {
      nearbyBusinesses = await Business.find({
        status: "published",
        location: place.location._id,
      })
        .select("name slug tagline category contact coverImage")
        .populate("category", "name slug")
        .limit(3)
        .lean();
    }

    return { place, nearbyBusinesses };
  } catch (error) {
    console.error("[PLACE DETAIL] Error loading place:", error.message);
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return buildEntityMetadata({ type: "place", slug, path: "places" });
}

export default async function PlaceDetailPage({ params }) {
  const { slug } = await params;
  const data = await getPlace(slug);
  if (!data?.place) notFound();

  const { place, nearbyBusinesses } = data;
  const structuredData = await getEntityStructuredData({ type: "place", slug });

  const mapsQuery = encodeURIComponent(
    `${place.title}, ${place.location?.name || "Nashik"}, Maharashtra, India`
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <>
      <StructuredData data={structuredData} />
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
              <Link href="/places" className="hover:text-emerald-700 transition font-medium">
                Places
              </Link>
              <span className="text-slate-300">/</span>
              {place.location?.name && (
                <>
                  <Link
                    href={`/locations/${place.location.slug}`}
                    className="hover:text-emerald-700 transition font-medium"
                  >
                    {place.location.name}
                  </Link>
                  <span className="text-slate-300">/</span>
                </>
              )}
              <span className="font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-none">
                {place.title}
              </span>
            </nav>
          </div>

          {/* Hero Visual Banner */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
            <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md border border-slate-200/80 bg-slate-950 aspect-[16/10] sm:aspect-[21/9] max-h-[460px]">
              {place.coverImage?.url ? (
                <img
                  src={toDomainImageUrl(place.coverImage.url)}
                  alt={place.coverImage.alt || place.title}
                  className="w-full h-full object-cover block"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 flex items-center justify-center text-emerald-200/40 text-6xl">
                  ✦
                </div>
              )}

              {/* Rich Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20 pointer-events-none" />

              {/* Floating Top Badges */}
              <div className="absolute top-4 sm:top-6 left-4 sm:left-6 flex flex-wrap items-center gap-2 z-10">
                {place.location?.name && (
                  <Link
                    href={`/locations/${place.location.slug}`}
                    className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-emerald-900 hover:bg-white px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold shadow-md transition"
                  >
                    <span className="text-emerald-600">⌖</span> {place.location.name} · {place.location?.address?.district || place.location?.address?.state || "Maharashtra"}
                  </Link>
                )}
                <span className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-md text-amber-300 border border-amber-300/30 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm">
                  ✦ Verified Landmark
                </span>
              </div>

              {/* Bottom Hero Title & Badges */}
              <div className="absolute bottom-4 sm:bottom-8 left-4 sm:left-8 right-4 sm:right-8 z-10 text-white">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5 block drop-shadow">
                  Destination in {place.location?.address?.district ? `${place.location.address.district} District` : (place.location?.name || "Maharashtra")}
                </span>
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                  {place.title}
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
                {place.summary && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-sm">
                    <div className="flex items-start gap-3.5">
                      <div className="w-1.5 self-stretch bg-emerald-600 rounded-full shrink-0" />
                      <p className="text-base sm:text-lg font-medium text-slate-700 leading-relaxed">
                        {place.summary}
                      </p>
                    </div>
                  </div>
                )}

                {/* Detailed Article & Visitor Guide */}
                {place.body && (
                  <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-6 sm:p-9 shadow-sm">
                    <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                        ✦
                      </span>
                      <div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                          Visitor Guide & In-Depth Information
                        </h2>
                        <p className="text-xs text-slate-500">
                          Curated travel, trekking, timings, and local route details.
                        </p>
                      </div>
                    </div>
                    <RichMarkdownRenderer content={place.body} />
                  </div>
                )}

                {/* Nearby Verified Services & Stays (Tablet & Mobile Fallback View) */}
                {nearbyBusinesses.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900">
                          Nearby services & stays in {place.location?.name || "this area"}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Verified local businesses ready to serve travelers.
                        </p>
                      </div>
                      <Link
                        href={`/businesses?location=${place.location?.slug || ""}`}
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

              {/* Sidebar: Location, Maps & Share (4 Columns) */}
              <aside className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm sticky top-24 space-y-5">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
                    <span>📍</span> Quick Landmark Facts
                  </h3>

                  <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100/70">
                      <span className="text-slate-400 font-medium">Landmark</span>
                      <span className="font-semibold text-slate-800 text-right truncate max-w-[160px]">
                        {place.title}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100/70">
                      <span className="text-slate-400 font-medium">Location</span>
                      <span className="font-semibold text-slate-800">
                        {place.location?.name || "Nashik"} · Maharashtra
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100/70">
                      <span className="text-slate-400 font-medium">Type</span>
                      <span className="font-semibold text-emerald-700">
                        Historical & Tourism
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-slate-400 font-medium">Verified by</span>
                      <span className="font-semibold text-slate-800">GaavConnect India</span>
                    </div>
                  </div>

                  {/* Open in Google Maps */}
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-sm hover:shadow transition transform hover:-translate-y-0.5"
                  >
                    <span>🧭</span> Open in Google Maps ↗
                  </a>

                  {/* Share button */}
                  <PlaceShareButton title={place.title} />

                  {/* Add business promo callout */}
                  <div className="pt-4 border-t border-slate-100 text-center">
                    <p className="text-xs text-slate-500 mb-2">
                      Run a shop, dhaba, or travel service near {place.title}?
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

            {/* Highway & Road Trip Essentials */}
            <SponsoredProductsShelf
              placement="travel"
              limit={3}
              title="Essential Road Trip & Highway Gear"
              subtitle="Top-rated chargers, dash cameras and travel utility gear for Maharashtra expressways."
            />
          </div>
        </main>

        <PublicFooter />
      </div>
    </>
  );
}
