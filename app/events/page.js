import Link from "next/link";
import { connectDB } from "@/lib/db";
import ContentItem from "@/models/ContentItem";
import Location from "@/models/Location";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const dynamic = "force-dynamic";

export const generateMetadata = () => getStaticPageMetadata("/events");

const FOUNDATIONAL_EVENTS = [
  {
    _id: "ghoti-weekly-krushi-mandi",
    slug: "ghoti-weekly-krushi-mandi",
    title: "Ghoti Weekly Krushi & Livestock Mandi",
    summary: "Historic weekly agricultural marketplace drawing farmers, vegetable traders, cattle merchants, and village shoppers from 50+ surrounding taluka settlements.",
    schedule: "Every Friday · 7:00 AM – 5:00 PM",
    badgeDate: { month: "EVERY", day: "FRI" },
    venue: "Main Bazaar Road & Mandi Ground, Ghoti",
    location: { name: "Ghoti", slug: "ghoti" },
    category: "Agricultural Market",
  },
  {
    _id: "trimbakeshwar-somwar-pheri",
    slug: "trimbakeshwar-somwar-pheri",
    title: "Trimbakeshwar Weekly Somwar Pheri & Aarti",
    summary: "Traditional Monday pilgrimage procession around the sacred Kushavarta Tirtha and Brahmagiri mountain base with traditional bhajan mandalis.",
    schedule: "Every Monday · 6:00 PM – 9:00 PM",
    badgeDate: { month: "EVERY", day: "MON" },
    venue: "Kushavarta Tirtha & Temple Ring, Trimbakeshwar",
    location: { name: "Trimbakeshwar", slug: "trimbakeshwar" },
    category: "Spiritual Pilgrimage",
  },
  {
    _id: "igatpuri-monsoon-mist-season",
    slug: "igatpuri-monsoon-mist-season",
    title: "Igatpuri Monsoon Mist & Waterfall Gathering",
    summary: "Annual monsoon celebration of Sahyadri trekking, Bhavali lake camping, and green countryside exploration welcoming travelers from Mumbai and Nashik.",
    schedule: "July to September · Peak Monsoon Weekends",
    badgeDate: { month: "JUL", day: "SEP" },
    venue: "Bhavali Dam, Camel Valley & Ghatandevi, Igatpuri",
    location: { name: "Igatpuri", slug: "igatpuri" },
    category: "Nature & Eco-Tourism",
  },
  {
    _id: "bhandardara-fireflies-twilight",
    slug: "bhandardara-fireflies-twilight",
    title: "Bhandardara & Kalsubai Fireflies Twilight (Kajawa Mahotsav)",
    summary: "Seasonal pre-monsoon nature phenomenon where millions of bioluminescent fireflies illuminate the forest canopies around Kalsubai and Arthur Lake.",
    schedule: "Late May to Mid-June · Night Evenings",
    badgeDate: { month: "MAY", day: "JUN" },
    venue: "Bari Base Village & Lake Perimeter, Igatpuri Border",
    location: { name: "Igatpuri", slug: "igatpuri" },
    category: "Nature Spectacle",
  },
  {
    _id: "nashik-grape-harvest-festival",
    slug: "nashik-grape-harvest-festival",
    title: "Nashik Valley Grape Harvest & Agro Festival",
    summary: "Celebrating fresh vineyard grape harvesting, farm tours, agro-processing exhibitions, and fresh rural produce across Nashik district.",
    schedule: "January to March · Harvest Season",
    badgeDate: { month: "JAN", day: "MAR" },
    venue: "Agro Centers & Farmsteads, Nashik District",
    location: { name: "Nashik City", slug: "nashik-city" },
    category: "Agro-Tourism Festival",
  },
];

function formatEventDate(dateString) {
  if (!dateString) return null;
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return null;
  return {
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: d.toLocaleDateString("en-US", { day: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
    full: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
  };
}

async function getPublishedEvents() {
  try {
    await connectDB();
    return await ContentItem.find({ kind: "event", status: "published" })
      .populate("location", "name slug")
      .sort({ "event.startsAt": 1, createdAt: -1 })
      .lean();
  } catch (error) {
    console.error("[EVENTS PAGE] Error fetching events:", error.message);
    return [];
  }
}

export default async function EventsPage() {
  const dynamicEvents = await getPublishedEvents();
  const structuredData = getStaticPageStructuredData("/events");

  // Merge dynamic DB events with evergreen foundational community events
  const existingSlugs = new Set(dynamicEvents.map((e) => e.slug));
  const fallbackFormatted = FOUNDATIONAL_EVENTS.filter((e) => !existingSlugs.has(e.slug));
  const allEvents = [...dynamicEvents, ...fallbackFormatted];

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <PublicNavbar />

        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
          {/* Breadcrumb */}
          <nav className="text-xs text-slate-500 mb-6 flex items-center gap-1.5" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-slate-900 transition">Home</Link>
            <span>/</span>
            <span className="font-semibold text-slate-800">Local Events</span>
          </nav>

          {/* Hero Banner */}
          <section className="bg-gradient-to-br from-amber-900 via-slate-900 to-slate-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl mb-12 relative overflow-hidden">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
            <div className="max-w-2xl relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-4 border border-amber-500/30">
                📅 Community Calendar
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Community Events & Fairs in <span className="text-amber-400">Nashik District</span>
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
                Find upcoming weekly farmers’ markets, seasonal celebrations, monsoon treks, and cultural gatherings across Ghoti, Igatpuri, and neighboring villages.
              </p>
            </div>
          </section>

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {allEvents.map((item) => {
              const startObj = item.event?.startsAt ? formatEventDate(item.event.startsAt) : item.badgeDate;
              return (
                <article
                  key={item._id.toString()}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-amber-300 transition flex flex-col overflow-hidden group"
                >
                  {/* Media Header */}
                  <div className="h-48 bg-slate-800 relative overflow-hidden">
                    {item.coverImage?.url ? (
                      <img
                        src={item.coverImage.url}
                        alt={item.coverImage.alt || item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-4xl mb-2">🎪</span>
                        <span className="text-xs font-semibold text-amber-300 uppercase tracking-widest">
                          {item.category || "Community Gathering"}
                        </span>
                      </div>
                    )}
                    {startObj && (
                      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm rounded-xl px-2.5 py-1 text-center shadow-md border border-slate-200">
                        <span className="block text-[10px] font-bold text-amber-700 uppercase leading-none">
                          {startObj.month}
                        </span>
                        <span className="block text-lg font-black text-slate-900 leading-tight">
                          {startObj.day}
                        </span>
                      </div>
                    )}
                    {item.location?.name && (
                      <span className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-semibold">
                        ⌖ {item.location.name}
                      </span>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 group-hover:text-amber-700 transition">
                        {item.title}
                      </h2>

                      {(item.event?.venue || item.venue) && (
                        <p className="mt-2 text-xs font-medium text-slate-500 flex items-center gap-1">
                          📍 {item.event?.venue || item.venue}
                        </p>
                      )}

                      <p className="mt-3 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {item.summary || "Community gathering and local event in Nashik District."}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-400">
                        {item.schedule || (startObj?.full ? `${startObj.full} · ${startObj.time}` : "Community Event")}
                      </span>
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800 transition"
                      >
                        Inquire event ↗
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </main>

        <PublicFooter />
      </div>
    </>
  );
}
