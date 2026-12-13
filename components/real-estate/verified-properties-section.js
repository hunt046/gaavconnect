"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Phone,
  MessageSquare,
  Share2,
  MapPin,
  Waves,
  Navigation,
  Camera,
  Video,
  ArrowRight,
  Copy,
  Check,
  Compass,
  BadgeCheck,
} from "lucide-react";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import {
  buildGoogleMapsHref,
  buildPropertyInquiryWhatsappUrl,
  buildPropertyShareText,
  buildPropertyWhatsappShareUrl,
  MICRO_MARKET_LABELS,
  normalizeCallNumber,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@/lib/properties/helpers";

export default function VerifiedPropertiesSection({
  properties = [],
  siteUrl = "https://www.gaavconnect.in",
}) {
  const [selectedBelt, setSelectedBelt] = useState("all");
  const [copiedId, setCopiedId] = useState("");

  const availableBelts = useMemo(() => {
    const keys = new Set(properties.map((p) => p.microMarket).filter(Boolean));
    return Array.from(keys);
  }, [properties]);

  const filteredProperties = useMemo(() => {
    if (selectedBelt === "all") return properties;
    return properties.filter((p) => p.microMarket === selectedBelt);
  }, [properties, selectedBelt]);

  const trackAction = (slug, action) => {
    if (!slug) return;
    fetch(`/api/properties/${slug}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => {});
  };

  const handleCopyBrochure = async (prop) => {
    try {
      await navigator.clipboard.writeText(buildPropertyShareText(prop, siteUrl));
      setCopiedId(prop._id || prop.slug);
      setTimeout(() => setCopiedId(""), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (!properties || properties.length === 0) {
    return null;
  }

  return (
    <section
      id="verified-properties"
      className="py-10 sm:py-14 px-3 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Live Verified Listings</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1c3d2e] tracking-tight">
            Available Land &amp; Plots for Sale
          </h2>
          <p className="text-sm text-[#525d55] mt-1 max-w-2xl">
            Handpicked, ground-verified land parcels in Vaitarna, Igatpuri, Bhavali &amp; Ghoti
            with transparent owner pricing, photos, videos &amp; Google Maps pins.
          </p>
        </div>

        {/* Belt Filter Pills (shown when multiple belts exist or to highlight Vaitarna) */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedBelt("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
              selectedBelt === "all"
                ? "bg-[#1c3d2e] text-white border-[#1c3d2e]"
                : "bg-white text-[#3d4740] border-[#d3ddd1] hover:bg-[#f4f7f2]"
            }`}
          >
            All ({properties.length})
          </button>
          {availableBelts.map((belt) => (
            <button
              key={belt}
              type="button"
              onClick={() => setSelectedBelt(belt)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                selectedBelt === belt
                  ? "bg-[#1c3d2e] text-white border-[#1c3d2e]"
                  : "bg-white text-[#3d4740] border-[#d3ddd1] hover:bg-[#f4f7f2]"
              }`}
            >
              {MICRO_MARKET_LABELS[belt] || belt}
            </button>
          ))}
        </div>
      </div>

      {/* Property Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
        {filteredProperties.map((prop) => {
          const phone = normalizeCallNumber(prop.contactPhone);
          const inquiryWaUrl = buildPropertyInquiryWhatsappUrl(prop, siteUrl);
          const shareWaUrl = buildPropertyWhatsappShareUrl(prop, siteUrl);
          const mapsHref = buildGoogleMapsHref(prop);
          const photoCount =
            (prop.images?.length || 0) +
            (prop.coverImage?.url &&
            !(prop.images || []).some((img) => img.url === prop.coverImage.url)
              ? 1
              : 0);
          const videoCount = prop.videos?.length || 0;
          const propId = prop._id || prop.slug;

          const statusClass =
            prop.status === "published"
              ? "bg-[#d8ed91] text-[#1c3d2e]"
              : prop.status === "under_offer"
              ? "bg-amber-200 text-amber-950"
              : "bg-rose-200 text-rose-950";

          return (
            <article
              key={propId}
              className="bg-white rounded-2xl sm:rounded-3xl border border-[#dce5db] shadow-lg overflow-hidden flex flex-col transition-all hover:shadow-xl hover:border-[#1c3d2e]/40 min-w-0"
            >
              {/* Media Top Banner — fits ANY image aspect ratio cleanly without dark letterbox bars */}
              <Link
                href={`/properties/${prop.slug}`}
                className="relative w-full aspect-[16/10] bg-[#eef3eb] block overflow-hidden group"
                style={{ textDecoration: "none" }}
              >
                {prop.coverImage?.url ? (
                  <>
                    <div
                      aria-hidden="true"
                      className="absolute -inset-4 bg-cover bg-center blur-2xl scale-115 opacity-70 saturate-125 pointer-events-none"
                      style={{ backgroundImage: `url("${toDomainImageUrl(prop.coverImage.url)}")` }}
                    />
                    <img
                      src={toDomainImageUrl(prop.coverImage.url)}
                      alt={prop.coverImage.alt || prop.title}
                      className="relative z-10 w-full h-full object-contain object-center group-hover:scale-[1.02] transition-transform duration-500"
                      style={{ width: "100%", height: "100%" }}
                    />
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#163326] via-[#1f4735] to-[#0f3847] p-6 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 backdrop-blur">
                        {MICRO_MARKET_LABELS[prop.microMarket] || prop.microMarket}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#d8ed91] text-[#1c3d2e]">
                        {prop.landForSale} For Sale
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-3xl">🏞️</div>
                      <p className="text-xl sm:text-2xl font-black leading-tight text-white">
                        {prop.specialFeature || prop.title}
                      </p>
                      <p className="text-xs text-emerald-100/90">
                        Site photos &amp; drone video updating soon • Tap for full details or
                        WhatsApp for live video
                      </p>
                    </div>
                  </div>
                )}

                {/* Badges Overlay */}
                <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
                  <span
                    className={`text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-2.5 sm:px-3 py-1 rounded-full shadow ${statusClass}`}
                  >
                    {PROPERTY_STATUS_LABELS[prop.status] || "Available"}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/70 text-white backdrop-blur">
                    {PROPERTY_TYPE_LABELS[prop.propertyType] || prop.propertyType}
                  </span>
                </div>

                {/* Bottom Media Indicators */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {photoCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-full bg-black/70 text-white">
                        <Camera className="w-3 h-3" /> {photoCount}
                      </span>
                    )}
                    {videoCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-full bg-black/70 text-white">
                        <Video className="w-3 h-3" /> {videoCount} Video{videoCount > 1 ? "s" : ""}
                      </span>
                    )}
                    {mapsHref && (
                      <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-full bg-sky-900/85 text-white">
                        <MapPin className="w-3 h-3 text-sky-300" /> Map Pin
                      </span>
                    )}
                  </div>
                </div>
              </Link>

              {/* Card Body */}
              <div className="p-4 sm:p-5 lg:p-6 flex-1 flex flex-col justify-between space-y-4 sm:space-y-5 min-w-0">
                <div className="space-y-3 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/properties/${prop.slug}`}
                        className="text-lg sm:text-xl font-black text-[#1c3d2e] hover:underline leading-snug block break-words"
                      >
                        {prop.title}
                      </Link>
                      <p className="text-xs font-semibold text-[#525d55] mt-1 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-600 flex-shrink-0 mt-0.5" />
                        <span>{prop.locationText}</span>
                      </p>
                    </div>
                  </div>

                  {/* Specs Grid */}
                  <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 sm:gap-2.5 text-xs">
                    {prop.totalLand && (
                      <div className="p-2.5 rounded-xl bg-[#f7f9f6] border border-[#e2e8df] min-w-0">
                        <span className="text-[#68736b] block text-[11px]">📏 Total Land</span>
                        <strong className="text-sm text-[#1c3d2e] break-words">{prop.totalLand}</strong>
                      </div>
                    )}
                    <div className="p-2.5 rounded-xl bg-[#f7f9f6] border border-[#e2e8df] min-w-0">
                      <span className="text-[#68736b] block text-[11px]">📐 Available for Sale</span>
                      <strong className="text-sm text-[#1c3d2e] break-words">{prop.landForSale}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 min-w-0">
                      <span className="text-emerald-800 block text-[11px]">💰 Expected Price</span>
                      <strong className="text-sm text-emerald-950 font-black break-words">
                        {prop.expectedPrice}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#f7f9f6] border border-[#e2e8df] min-w-0">
                      <span className="text-[#68736b] block text-[11px]">🤝 Negotiation</span>
                      <strong className="text-xs sm:text-sm text-[#1c3d2e] break-words">
                        {prop.negotiationLabel || "Open to Negotiation"}
                      </strong>
                    </div>
                  </div>

                  {/* Feature & Connectivity */}
                  <div className="space-y-1.5 text-xs text-[#3d4740]">
                    {prop.specialFeature && (
                      <div className="flex items-center gap-2 font-bold text-sky-900 bg-sky-50 border border-sky-200 rounded-xl px-3 py-2">
                        <Waves className="w-4 h-4 text-sky-600 flex-shrink-0" />
                        <span>Special Feature: {prop.specialFeature}</span>
                      </div>
                    )}
                    {prop.connectivity && (
                      <div className="flex items-center gap-2 px-1 pt-1">
                        <Compass className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                        <span>
                          <strong>Connectivity:</strong> {prop.connectivity}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
                    <Link
                      href={`/properties/${prop.slug}`}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#1c3d2e] hover:bg-[#264f3c] text-xs font-bold shadow-xs transition whitespace-nowrap"
                      style={{
                        backgroundColor: "#1c3d2e",
                        color: "#ffffff",
                        textDecoration: "none",
                      }}
                    >
                      <span style={{ color: "#ffffff" }}>View Photos &amp; Details</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#d8ed91] flex-shrink-0" style={{ color: "#d8ed91" }} />
                    </Link>

                    <a
                      href={inquiryWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackAction(prop.slug, "whatsapp")}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-extrabold shadow-xs transition hover:brightness-105 whitespace-nowrap"
                      style={{
                        backgroundColor: "#25D366",
                        color: "#052e16",
                        textDecoration: "none",
                      }}
                    >
                      <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>WhatsApp Us</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={`tel:${phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[#1c3d2e] font-bold hover:bg-slate-100 whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>+91 {phone}</span>
                      </a>
                      {phone !== "9850461763" && (
                        <a
                          href="tel:9850461763"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[#1c3d2e] font-bold hover:bg-slate-100 whitespace-nowrap"
                        >
                          <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>+91 9850461763</span>
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {mapsHref && (
                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-sky-200 bg-sky-50 text-sky-900 font-bold hover:bg-sky-100"
                          title="Open Google Maps Location"
                        >
                          <Navigation className="w-3.5 h-3.5 text-sky-600" />
                          <span>Map</span>
                        </a>
                      )}
                      <a
                        href={shareWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[#cbe2c7] bg-[#edf6eb] text-[#1c3d2e] font-bold hover:bg-[#dfeedd]"
                        title="Share Property on WhatsApp"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyBrochure(prop)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50"
                        title="Copy Property Text for WhatsApp"
                      >
                        {copiedId === propId ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
