"use client";

import Link from "next/link";
import {
  MapPin,
  Calendar,
  Compass,
  ArrowRight,
  HelpCircle,
  Mountain,
  Car,
  Store,
} from "lucide-react";
import { TOWN_GUIDES, getTownGuide } from "@/lib/data/town-guides";

export { TOWN_GUIDES, getTownGuide };

export default function LocationAreaGuideCard({ slug, title, customGuide, places = [] }) {
  const guide = getTownGuide(slug, title, customGuide, places);

  return (
    <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-9 mb-12 space-y-8">
      {/* Top Header */}
      <div className="border-b border-slate-100 pb-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2.5 border border-emerald-200/60">
          <Compass className="w-3.5 h-3.5 text-emerald-600" />
          Regional Area Guide & Traveler Overview
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Exploring {title}: Local Life, Commerce & Sights
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          {guide.overview}
        </p>
      </div>

      {/* Snapshot Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span>Taluka & District</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.taluka}</p>
        </div>

        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span>Best Season</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.bestSeason}</p>
        </div>

        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <Car className="w-3.5 h-3.5 text-emerald-600" />
            <span>Highway & Rail</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.transit}</p>
        </div>

        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <Store className="w-3.5 h-3.5 text-emerald-600" />
            <span>Trade & Produce</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.specialty}</p>
        </div>
      </div>

      {/* Famous Landmarks in this Area */}
      {guide.landmarks?.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mountain className="w-5 h-5 text-emerald-700" />
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Famous Landmarks & Winter Spots near {title}
              </h3>
            </div>
            <Link
              href="/places"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline shrink-0"
            >
              All places ↗
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {guide.landmarks.map((place) => {
              const imageUrl = place.image || place.coverImage?.url || "";
              return (
                <Link
                  key={place.slug}
                  href={`/places/${place.slug}`}
                  className="group bg-slate-50/70 hover:bg-emerald-50/40 rounded-2xl border border-slate-200/80 hover:border-emerald-300 overflow-hidden transition shadow-sm hover:shadow flex flex-col justify-between"
                >
                  {imageUrl ? (
                    <div className="relative w-full h-44 bg-slate-900 overflow-hidden">
                      <img
                        src={imageUrl}
                        alt={place.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
                      <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-emerald-900 backdrop-blur-sm border border-white/60 shadow-sm">
                        ✦ {place.tag || "Verified Landmark"}
                      </span>
                    </div>
                  ) : (
                    <div className="px-4 pt-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-emerald-800 border border-emerald-200 mb-1">
                        ✦ {place.tag || "Verified Landmark"}
                      </span>
                    </div>
                  )}

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition">
                        {place.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {place.desc}
                      </p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-emerald-700">
                      <span>Explore guide</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Contextual Land & Real Estate Internal Hub Link for Igatpuri / Ghoti / Nashik Region */}
      {["igatpuri", "ghoti", "nashik", "nashik-city", "trimbakeshwar", "sinnar"].includes(slug) && (
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-[#10261b] to-[#1c3d2e] p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#d8ed91]">
              Verified Property &amp; Land Advisory
            </span>
            <h3 className="text-base sm:text-lg font-black text-white mt-0.5">
              Looking for a Land Broker, NA Plots, or Dam-View Acreage in {title}?
            </h3>
            <p className="text-xs text-emerald-100/85 mt-1">
              Explore 7/12 Satbara verified farmland, Vaitarna lake-touch plots, current Guntha/Acre rates &amp; our land calculator.
            </p>
          </div>
          <Link
            href="/categories/real-estate-property"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#d8ed91] px-4 text-xs font-black text-[#10261b] transition hover:bg-[#e7f7ad]"
          >
            <span>Explore Land &amp; Plots</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Local FAQs */}
      {guide.faqs?.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Frequently Asked Questions About {title}
            </h3>
          </div>

          <div className="space-y-3">
            {guide.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-slate-50/70 rounded-2xl p-4 sm:p-5 border border-slate-200/80"
              >
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-start gap-2">
                  <span className="text-emerald-600 font-extrabold shrink-0">Q:</span>
                  <span>{faq.q}</span>
                </h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 pl-5 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
