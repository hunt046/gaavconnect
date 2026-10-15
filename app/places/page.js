import Link from "next/link";
import { connectDB } from "@/lib/db";
import ContentItem from "@/models/ContentItem";
import Location from "@/models/Location";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import PlacesDirectoryClient from "@/components/places-directory-client";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const dynamic = "force-dynamic";

export const generateMetadata = () => getStaticPageMetadata("/places");

async function getPublishedPlaces() {
  try {
    await connectDB();
    const rawPlaces = await ContentItem.find({ kind: "place", status: "published" })
      .populate("location", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return rawPlaces.map((p) => ({
      _id: p._id.toString(),
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      body: p.body,
      coverImage: p.coverImage,
      location: p.location
        ? {
            name: p.location.name,
            slug: p.location.slug,
          }
        : null,
    }));
  } catch (error) {
    console.error("[PLACES PAGE] Error fetching places:", error.message);
    return [];
  }
}

export default async function PlacesPage() {
  const places = await getPublishedPlaces();
  const structuredData = getStaticPageStructuredData("/places");

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <PublicNavbar activePath="/places" />

        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
          {/* Breadcrumb */}
          <nav className="text-xs text-slate-500 mb-6 flex items-center gap-1.5" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-slate-900 transition">Home</Link>
            <span>/</span>
            <span className="font-semibold text-slate-800">Places & Attractions</span>
          </nav>

          {/* Hero Banner */}
          <section className="bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl mb-10 relative overflow-hidden">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            <div className="max-w-2xl relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-4 border border-emerald-500/30">
                ⌖ Landmark & Winter Travel Directory
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Famous Places & Treks in <span className="text-emerald-400">Nashik District</span>
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
                Discover Mount Kalsubai, Harihar Fort vertical rock stairs, Bhavali Dam winter camping, Trimbakeshwar Jyotirlinga, Sula Vineyards, and ancient caves across Ghoti, Igatpuri, and the Western Ghats.
              </p>
            </div>
          </section>

          {/* Interactive Places Directory Client (Search & Location Filter Tabs) */}
          <PlacesDirectoryClient places={places} />
        </main>

        <PublicFooter />
      </div>
    </>
  );
}
