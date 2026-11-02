"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, X, MapPin, Compass, Mountain, Sparkles, ArrowRight } from "lucide-react";
import { toDomainImageUrl } from "@/lib/cloudinary/url";

const PLACE_BADGES = {
  "kalsubai-peak-trek": { tag: "Highest Peak in MH", color: "bg-amber-500/10 text-amber-800 border-amber-300" },
  "harihar-fort-trek": { tag: "80° Vertical Stairs", color: "bg-red-500/10 text-red-800 border-red-300" },
  "bhavali-dam-waterfall": { tag: "Winter Camping & Lake", color: "bg-emerald-500/10 text-emerald-800 border-emerald-300" },
  "trimbakeshwar-jyotirlinga-temple": { tag: "Sacred Jyotirlinga", color: "bg-orange-500/10 text-orange-800 border-orange-300" },
  "tringalwadi-fort": { tag: "Family Trek & Cave", color: "bg-sky-500/10 text-sky-800 border-sky-300" },
  "sula-vineyards-nashik": { tag: "Wine Country & Tasting", color: "bg-purple-500/10 text-purple-800 border-purple-300" },
  "anjaneri-hills-nashik": { tag: "Hanuman Birthplace", color: "bg-amber-500/10 text-amber-800 border-amber-300" },
  "dhamma-giri-vipassana": { tag: "Golden Pagoda & Peace", color: "bg-emerald-500/10 text-emerald-800 border-emerald-300" },
  "vihigaon-waterfall": { tag: "Ashoka Waterfall", color: "bg-cyan-500/10 text-cyan-800 border-cyan-300" },
  "kavnai-fort-kapildhara": { tag: "Ancient Fort & Tirth", color: "bg-indigo-500/10 text-indigo-800 border-indigo-300" },
};

export default function PlacesDirectoryClient({ places = [] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");

  // Extract unique locations from published places
  const locationOptions = useMemo(() => {
    const locMap = new Map();
    places.forEach((p) => {
      if (p.location?.slug && p.location?.name) {
        locMap.set(p.location.slug, p.location.name);
      }
    });
    return Array.from(locMap.entries()).map(([slug, name]) => ({ slug, name }));
  }, [places]);

  // Filtered places
  const filteredPlaces = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return places.filter((place) => {
      // Location filter
      if (selectedLocation !== "all" && place.location?.slug !== selectedLocation) {
        return false;
      }
      // Search query filter
      if (!q) return true;
      const titleMatch = place.title?.toLowerCase().includes(q);
      const summaryMatch = place.summary?.toLowerCase().includes(q);
      const locMatch = place.location?.name?.toLowerCase().includes(q);
      const bodyMatch = place.body?.toLowerCase().includes(q);
      return titleMatch || summaryMatch || locMatch || bodyMatch;
    });
  }, [places, searchQuery, selectedLocation]);

  return (
    <div className="space-y-8">
      {/* Search Bar & Location Filter Tabs */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-sm space-y-4">
        {/* Search input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search waterfalls, forts, dams, temples, camping spots..."
            className="w-full pl-11 pr-10 py-3 sm:py-3.5 bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200/60 transition"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Location Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedLocation("all")}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition shadow-sm ${
              selectedLocation === "all"
                ? "bg-emerald-800 text-white shadow-emerald-900/20"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            🌟 All Destinations ({places.length})
          </button>
          {locationOptions.map((loc) => {
            const count = places.filter((p) => p.location?.slug === loc.slug).length;
            const isSelected = selectedLocation === loc.slug;
            return (
              <button
                key={loc.slug}
                type="button"
                onClick={() => setSelectedLocation(loc.slug)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition shadow-sm ${
                  isSelected
                    ? "bg-emerald-800 text-white shadow-emerald-900/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                ⌖ {loc.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Results summary counter */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>
            Showing <strong className="text-slate-800 font-semibold">{filteredPlaces.length}</strong>{" "}
            {filteredPlaces.length === 1 ? "destination" : "destinations"}
            {selectedLocation !== "all" && ` in ${locationOptions.find((l) => l.slug === selectedLocation)?.name}`}
          </span>
          {(searchQuery || selectedLocation !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedLocation("all");
              }}
              className="text-emerald-700 hover:underline font-semibold"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Grid of Places */}
      {filteredPlaces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPlaces.map((place) => {
            const badge = PLACE_BADGES[place.slug] || {
              tag: "Verified Landmark",
              color: "bg-slate-100 text-slate-700 border-slate-200",
            };

            return (
              <article
                key={place._id?.toString() || place.slug}
                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:border-emerald-300 transition duration-300 flex flex-col overflow-hidden group"
              >
                {/* Cover Image & Badges */}
                <div className="h-52 bg-slate-900 relative overflow-hidden">
                  {place.coverImage?.url ? (
                    <img
                      src={toDomainImageUrl(place.coverImage.url)}
                      alt={place.coverImage.alt || place.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 to-emerald-950 flex items-center justify-center text-4xl">
                      🏞️
                    </div>
                  )}

                  {/* Gradient shadow for text visibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />

                  {/* Location badge */}
                  {place.location?.name && (
                    <span className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md text-slate-800 px-3 py-1 rounded-full text-xs font-bold shadow-md">
                      ⌖ {place.location.name}
                    </span>
                  )}

                  {/* Feature tag */}
                  <span
                    className={`absolute bottom-3.5 left-3.5 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${badge.color} bg-white/90`}
                  >
                    ✦ {badge.tag}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 group-hover:text-emerald-700 transition leading-snug">
                      <Link href={`/places/${place.slug}`}>{place.title}</Link>
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {place.summary ||
                        "Explore historical heritage, mountain trekking routes, winter camping, and scenic valley lookouts."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Winter Season Open
                    </span>
                    <Link
                      href={`/places/${place.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-800 transition group-hover:translate-x-0.5"
                    >
                      <span>Explore Guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-slate-200/90 shadow-sm max-w-lg mx-auto">
          <span className="text-4xl mb-3 block">🔍</span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">No destinations match your search</h3>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
            Try searching for another keyword like &quot;dam&quot;, &quot;fort&quot;, &quot;waterfall&quot;, or clear your location filter.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedLocation("all");
              }}
              className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              Clear all filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
