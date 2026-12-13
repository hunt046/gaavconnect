"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Phone,
  MessageSquare,
  Share2,
  MapPin,
  Waves,
  CheckCircle2,
  ShieldCheck,
  Navigation,
  Copy,
  Check,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Video,
  Camera,
  ArrowLeft,
  ExternalLink,
  Compass,
  BadgeCheck,
} from "lucide-react";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import {
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsHref,
  buildPropertyInquiryWhatsappUrl,
  buildPropertyShareText,
  buildPropertyWhatsappShareUrl,
  getYouTubeEmbedUrl,
  MICRO_MARKET_LABELS,
  normalizeCallNumber,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@/lib/properties/helpers";

export default function PropertyDetailView({
  property,
  relatedProperties = [],
  siteUrl = "https://www.gaavconnect.in",
}) {
  const [copied, setCopied] = useState(""); // "", "link", "brochure", "coords"
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const phone = normalizeCallNumber(property.contactPhone);
  const phoneDisplay = `+91 ${phone}`;
  const inquiryWaUrl = buildPropertyInquiryWhatsappUrl(property, siteUrl);
  const shareWaUrl = buildPropertyWhatsappShareUrl(property, siteUrl);
  const mapsHref = buildGoogleMapsHref(property);
  const mapsEmbedUrl = buildGoogleMapsEmbedUrl(property);
  const canonicalUrl = `${siteUrl.replace(/\/$/, "")}/properties/${property.slug}`;

  // Combine coverImage + unique gallery images cleanly
  const allPhotos = [];
  const seenUrls = new Set();
  if (property.coverImage?.url) {
    seenUrls.add(property.coverImage.url);
    allPhotos.push(property.coverImage);
  }
  for (const img of property.images || []) {
    if (img?.url && !seenUrls.has(img.url)) {
      seenUrls.add(img.url);
      allPhotos.push(img);
    }
  }

  const videos = Array.isArray(property.videos) ? property.videos : [];

  // Track property view once on mount
  useEffect(() => {
    if (!property?.slug) return;
    fetch(`/api/properties/${property.slug}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "view" }),
    }).catch(() => {});
  }, [property?.slug]);

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev + 1) % allPhotos.length);
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev - 1 + allPhotos.length) % allPhotos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, allPhotos.length]);

  const trackWhatsappClick = () => {
    if (!property?.slug) return;
    fetch(`/api/properties/${property.slug}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "whatsapp" }),
    }).catch(() => {});
  };

  const handleCopy = async (type, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(""), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleNativeShare = async () => {
    const text = buildPropertyShareText(property, siteUrl);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text,
          url: canonicalUrl,
        });
        return;
      } catch {
        // Fallback to WhatsApp share
      }
    }
    window.open(shareWaUrl, "_blank", "noopener,noreferrer");
  };

  const statusBadgeClass =
    property.status === "published"
      ? "bg-emerald-100 text-emerald-900 border-emerald-300"
      : property.status === "under_offer"
      ? "bg-amber-100 text-amber-900 border-amber-300"
      : "bg-rose-100 text-rose-900 border-rose-300";

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#fbfaf7] text-[#202a24] pb-24 md:pb-16">
      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#1c3d2e] border-t border-[#264f3c] px-3 py-2.5 flex items-center justify-between gap-2 shadow-2xl md:hidden">
        <a
          href={`tel:${phone}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold"
          style={{
            backgroundColor: "#142c21",
            color: "#ffffff",
            border: "1px solid rgba(216,237,145,0.45)",
            textDecoration: "none",
          }}
        >
          <Phone className="w-3.5 h-3.5" style={{ color: "#d8ed91" }} />
          <span>Call</span>
        </a>
        <a
          href={inquiryWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={trackWhatsappClick}
          className="flex-[1.4] flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold"
          style={{
            backgroundColor: "#25D366",
            color: "#052e16",
            textDecoration: "none",
          }}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>WhatsApp Us</span>
        </a>
        <button
          type="button"
          onClick={handleNativeShare}
          className="flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl text-xs font-bold bg-[#d8ed91] text-[#1c3d2e]"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>
      </div>

      {/* Top Breadcrumb Strip */}
      <div className="bg-[#f4f7f2] border-b border-[#e2e8df] py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav className="flex flex-wrap items-center gap-2 text-[#5a665d]">
            <Link href="/" className="hover:text-[#1c3d2e]">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories/real-estate-property" className="hover:text-[#1c3d2e] font-semibold">
              Real Estate &amp; Land
            </Link>
            <span>/</span>
            <span className="text-[#1c3d2e] font-bold truncate max-w-[260px] sm:max-w-md">
              {property.title}
            </span>
          </nav>

          <Link
            href="/categories/real-estate-property"
            className="inline-flex items-center gap-1.5 font-bold text-[#1c3d2e] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Lands</span>
          </Link>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-8 space-y-6 sm:space-y-8">
        {/* Title & Key Header Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#dce5db] shadow-sm p-4 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${statusBadgeClass}`}>
              {PROPERTY_STATUS_LABELS[property.status] || "Available"}
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {MICRO_MARKET_LABELS[property.microMarket] || property.microMarket}
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
              {PROPERTY_TYPE_LABELS[property.propertyType] || property.propertyType}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-3">
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#1c3d2e]">
                {property.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#475249]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <MapPin className="w-4 h-4 text-rose-600" />
                  {property.locationText}
                </span>
                {property.connectivity && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Compass className="w-4 h-4 text-emerald-700" />
                    {property.connectivity}
                  </span>
                )}
              </div>

              {property.specialFeature && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-sm font-bold">
                  <Waves className="w-4 h-4 text-sky-600" />
                  <span>Special Feature: {property.specialFeature}</span>
                </div>
              )}
            </div>

            {/* Price Summary Box */}
            <div className="lg:col-span-4 bg-[#f4f7f2] rounded-2xl border border-[#d6e2d3] p-5 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#556358] block">
                Expected Price
              </span>
              <p className="text-2xl sm:text-3xl font-black text-[#1c3d2e]">
                {property.expectedPrice}
              </p>
              <p className="text-xs font-bold text-emerald-700">
                🤝 {property.negotiationLabel || "Open to Negotiation"}
              </p>
              <div className="pt-2 border-t border-[#dde7da] flex items-center justify-between text-xs text-[#475249]">
                <span>Land Available:</span>
                <strong className="text-[#1c3d2e] text-sm">{property.landForSale}</strong>
              </div>
              {property.totalLand && (
                <div className="flex items-center justify-between text-xs text-[#475249]">
                  <span>Total Holding:</span>
                  <strong className="text-slate-800">{property.totalLand}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 min-[420px]:grid-cols-2 lg:flex lg:flex-wrap lg:items-center gap-2.5 sm:gap-3">
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl font-bold text-xs sm:text-sm shadow transition active:scale-95 whitespace-nowrap"
              style={{
                backgroundColor: "#1c3d2e",
                color: "#ffffff",
                textDecoration: "none",
              }}
            >
              <Phone className="w-4 h-4 flex-shrink-0" style={{ color: "#d8ed91" }} />
              <span>Call: {phoneDisplay}</span>
            </a>

            {phone !== "9850461763" && (
              <a
                href="tel:9850461763"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-xs border border-[#1c3d2e] bg-white text-[#1c3d2e] hover:bg-emerald-50 transition active:scale-95 whitespace-nowrap"
                style={{ textDecoration: "none" }}
              >
                <Phone className="w-4 h-4 flex-shrink-0 text-emerald-700" />
                <span>Call: +91 9850461763</span>
              </a>
            )}

            <a
              href={inquiryWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackWhatsappClick}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl font-extrabold text-xs sm:text-sm shadow transition active:scale-95 whitespace-nowrap"
              style={{
                backgroundColor: "#25D366",
                color: "#052e16",
                textDecoration: "none",
              }}
            >
              <MessageSquare className="w-4 h-4 flex-shrink-0" />
              <span>Inquire on WhatsApp</span>
            </a>

            <a
              href={shareWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm bg-[#edf6eb] text-[#1c3d2e] border border-[#cbe2c7] hover:bg-[#e1efe0] transition whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 flex-shrink-0" />
              <span>Share on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => handleCopy("link", canonicalUrl)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition whitespace-nowrap"
            >
              {copied === "link" ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            {mapsHref && (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm bg-sky-50 text-sky-900 border border-sky-200 hover:bg-sky-100 transition min-[420px]:col-span-2 lg:col-span-1 lg:ml-auto whitespace-nowrap"
              >
                <Navigation className="w-4 h-4 text-sky-600 flex-shrink-0" />
                <span>Open Google Maps</span>
              </a>
            )}
          </div>
        </div>

        {/* Media Section: Photos & Videos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Photos Gallery */}
            <section className="bg-white rounded-3xl border border-[#dce5db] p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-[#1c3d2e] flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-700" />
                  <span>Site Photos ({allPhotos.length})</span>
                </h2>
                {allPhotos.length > 0 && (
                  <span className="text-xs text-slate-500">Tap any photo to zoom</span>
                )}
              </div>

              {allPhotos.length > 0 ? (
                <div className="space-y-3">
                  {/* Hero Cover Image — fits any portrait, square, or landscape aspect ratio cleanly */}
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    className="group relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[460px] rounded-2xl overflow-hidden bg-[#eef3eb] block"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute -inset-4 bg-cover bg-center blur-2xl scale-115 opacity-70 saturate-125 pointer-events-none"
                      style={{ backgroundImage: `url("${toDomainImageUrl(allPhotos[0].url)}")` }}
                    />
                    <img
                      src={toDomainImageUrl(allPhotos[0].url)}
                      alt={allPhotos[0].alt || property.title}
                      className="relative z-10 w-full h-full object-contain object-center group-hover:scale-[1.015] transition-transform duration-300"
                      style={{ width: "100%", height: "100%" }}
                    />
                    <span className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                      <Maximize2 className="w-3.5 h-3.5" />
                      View Fullscreen
                    </span>
                  </button>

                  {allPhotos.length > 1 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {allPhotos.slice(1).map((img, idx) => (
                        <button
                          key={img.publicId || `${img.url}-${idx}`}
                          type="button"
                          onClick={() => setLightboxIndex(idx + 1)}
                          className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#eef3eb] border border-slate-200"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute -inset-3 bg-cover bg-center blur-lg scale-115 opacity-70 saturate-125 pointer-events-none"
                            style={{ backgroundImage: `url("${toDomainImageUrl(img.url)}")` }}
                          />
                          <img
                            src={toDomainImageUrl(img.url)}
                            alt={img.alt || `${property.title} photo ${idx + 2}`}
                            className="relative z-10 w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-300"
                            style={{ width: "100%", height: "100%" }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-br from-[#1c3d2e] to-[#2e5a44] text-white p-8 text-center space-y-3">
                  <div className="text-4xl">🏞️</div>
                  <h3 className="text-lg font-extrabold">
                    Site Photos &amp; Drone Video Updating Soon
                  </h3>
                  <p className="text-sm text-emerald-100 max-w-md mx-auto">
                    Want to see live photos, exact boundary video, or 7/12 extract right now? Message
                    us directly on WhatsApp and our local Ghoti-Igatpuri desk will share them immediately.
                  </p>
                  <div className="pt-2">
                    <a
                      href={inquiryWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={trackWhatsappClick}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] text-[#052e16] font-extrabold text-xs shadow"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Request Live Photos on WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}
            </section>

            {/* Videos Section (renders if videos exist OR subtle note if none) */}
            {videos.length > 0 && (
              <section className="bg-white rounded-3xl border border-[#dce5db] p-5 sm:p-7 shadow-sm space-y-4">
                <h2 className="text-xl font-black text-[#1c3d2e] flex items-center gap-2">
                  <Video className="w-5 h-5 text-emerald-700" />
                  <span>Property Walkthrough &amp; Drone Videos ({videos.length})</span>
                </h2>

                <div className="grid grid-cols-1 gap-5">
                  {videos.map((vid, idx) => {
                    const ytEmbed = getYouTubeEmbedUrl(vid.url);
                    return (
                      <div
                        key={`${vid.url}-${idx}`}
                        className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950"
                      >
                        {ytEmbed ? (
                          <div className="aspect-video w-full">
                            <iframe
                              src={ytEmbed}
                              title={vid.title || `${property.title} video ${idx + 1}`}
                              className="w-full h-full border-0"
                              style={{ width: "100%", height: "100%" }}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <video
                            src={vid.url}
                            controls
                            playsInline
                            preload="metadata"
                            className="w-full max-h-[460px] bg-black"
                          />
                        )}
                        {vid.title && (
                          <div className="bg-white px-4 py-2.5 border-t border-slate-200 text-xs font-bold text-slate-800">
                            🎥 {vid.title}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Specifications & Description */}
            <section className="bg-white rounded-3xl border border-[#dce5db] p-5 sm:p-7 shadow-sm space-y-6">
              <h2 className="text-xl font-black text-[#1c3d2e]">
                Complete Land Specifications &amp; Overview
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <SpecItem icon="📍" label="Location" value={property.locationText} />
                {property.totalLand && (
                  <SpecItem icon="📏" label="Total Land" value={property.totalLand} />
                )}
                <SpecItem icon="📐" label="Available for Sale" value={property.landForSale} />
                <SpecItem icon="💰" label="Expected Price" value={property.expectedPrice} />
                <SpecItem
                  icon="🤝"
                  label="Negotiation"
                  value={property.negotiationLabel || "Open to Negotiation"}
                />
                {property.specialFeature && (
                  <SpecItem icon="🌊" label="Special Feature" value={property.specialFeature} />
                )}
                {property.connectivity && (
                  <SpecItem icon="🛣️" label="Connectivity" value={property.connectivity} />
                )}
                {property.legalStatus && (
                  <SpecItem icon="📄" label="7/12 & Title Check" value={property.legalStatus} />
                )}
                {property.roadAccess && (
                  <SpecItem icon="🚗" label="Road Access" value={property.roadAccess} />
                )}
                {property.waterElectricity && (
                  <SpecItem
                    icon="⚡"
                    label="Water & Electricity"
                    value={property.waterElectricity}
                  />
                )}
              </div>

              {property.highlights?.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="text-base font-extrabold text-[#1c3d2e]">Key Highlights</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {property.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-[#3d4740]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {property.description && (
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <h3 className="text-base font-extrabold text-[#1c3d2e]">Detailed Description</h3>
                  <div className="text-sm text-[#475249] leading-relaxed whitespace-pre-line">
                    {property.description}
                  </div>
                </div>
              )}
            </section>

            {/* Google Maps Section */}
            {(mapsEmbedUrl || mapsHref) && (
              <section className="bg-white rounded-3xl border border-[#dce5db] p-5 sm:p-7 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-black text-[#1c3d2e] flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-rose-600" />
                    <span>Google Map Location &amp; Coordinates</span>
                  </h2>
                  {mapsHref && (
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-xs font-bold shadow-sm"
                      style={{ backgroundColor: "#0284c7", color: "#ffffff", textDecoration: "none" }}
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {typeof property.coordinates?.latitude === "number" &&
                  typeof property.coordinates?.longitude === "number" && (
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs">
                      <span className="font-mono text-slate-700">
                        GPS: {property.coordinates.latitude}, {property.coordinates.longitude}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            "coords",
                            `${property.coordinates.latitude}, ${property.coordinates.longitude}`
                          )
                        }
                        className="font-bold text-emerald-700 hover:underline"
                      >
                        {copied === "coords" ? "✓ Copied" : "Copy Coordinates"}
                      </button>
                    </div>
                  )}

                {mapsEmbedUrl ? (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/10] sm:aspect-[16/9] max-h-[340px] bg-slate-100">
                    <iframe
                      title={`${property.title} Google Map`}
                      src={mapsEmbedUrl}
                      className="w-full h-full border-0"
                      style={{ width: "100%", height: "100%" }}
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-sky-900 font-medium">
                      Exact Google Maps location link is attached for this parcel. Click to navigate directly.
                    </p>
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-sky-700 text-xs font-bold whitespace-nowrap"
                      style={{ backgroundColor: "#0369a1", color: "#ffffff", textDecoration: "none" }}
                    >
                      Launch Google Maps Pin ↗
                    </a>
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right Sidebar: Advisory Contact & Share Brochure */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl border-2 border-[#1c3d2e] p-6 shadow-lg space-y-4 sticky top-20">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#e8f2e6] text-[#1c3d2e] flex items-center justify-center">
                  <BadgeCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-base text-[#1c3d2e]">Schedule Site Visit</h3>
                  <p className="text-xs text-[#68736b]">GaavConnect Verified Land Desk</p>
                </div>
              </div>

              <p className="text-xs text-[#475249] leading-relaxed">
                Speak directly with our local Ghoti-Igatpuri advisor to verify 7/12 Satbara records,
                check approach road access, or book an on-ground site visit.
              </p>

              <div className="space-y-2.5">
                <a
                  href={`tel:${phone}`}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm shadow transition active:scale-95"
                  style={{
                    backgroundColor: "#1c3d2e",
                    color: "#ffffff",
                    textDecoration: "none",
                  }}
                >
                  <Phone className="w-4 h-4" style={{ color: "#d8ed91" }} />
                  <span>Call {phoneDisplay}</span>
                </a>

                {phone !== "9850461763" && (
                  <a
                    href="tel:9850461763"
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm border border-[#1c3d2e] bg-white text-[#1c3d2e] hover:bg-emerald-50 transition active:scale-95"
                    style={{ textDecoration: "none" }}
                  >
                    <Phone className="w-4 h-4 text-emerald-700" />
                    <span>Alt. Call +91 9850461763</span>
                  </a>
                )}

                <a
                  href={inquiryWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsappClick}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-extrabold text-sm shadow transition active:scale-95"
                  style={{
                    backgroundColor: "#25D366",
                    color: "#052e16",
                    textDecoration: "none",
                  }}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Us About This Plot</span>
                </a>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Share This Property With Clients / Family
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={shareWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#edf6eb] text-[#1c3d2e] border border-[#cbe2c7] text-xs font-bold hover:bg-[#e1efe0]"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp Share</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy("brochure", buildPropertyShareText(property, siteUrl))}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold hover:bg-slate-100"
                  >
                    {copied === "brochure" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied Text</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Details</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-[#f7f9f6] rounded-xl p-3.5 border border-[#e2e8df] flex items-start gap-2 text-xs text-[#475249]">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  On-ground 7/12 Satbara check, Non-Tribal confirmation &amp; direct landowner
                  transparency.
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Lands */}
        {relatedProperties.length > 0 && (
          <section className="pt-6 border-t border-[#e2e8df] space-y-4">
            <h2 className="text-xl font-black text-[#1c3d2e]">
              Other Verified Lands in Igatpuri &amp; Vaitarna
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedProperties.map((rel) => (
                <Link
                  key={rel._id || rel.slug}
                  href={`/properties/${rel.slug}`}
                  className="bg-white rounded-2xl border border-[#dce5db] overflow-hidden shadow-xs hover:shadow-md transition block"
                >
                  <div className="aspect-[16/10] w-full bg-[#eef3eb] relative overflow-hidden">
                    {rel.coverImage?.url ? (
                      <>
                        <div
                          aria-hidden="true"
                          className="absolute -inset-4 bg-cover bg-center blur-xl scale-115 opacity-70 saturate-125 pointer-events-none"
                          style={{ backgroundImage: `url("${toDomainImageUrl(rel.coverImage.url)}")` }}
                        />
                        <img
                          src={toDomainImageUrl(rel.coverImage.url)}
                          alt={rel.title}
                          className="relative z-10 w-full h-full object-contain object-center"
                          style={{ width: "100%", height: "100%" }}
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-emerald-100 font-bold text-sm bg-gradient-to-br from-[#1c3d2e] to-[#2d5842]">
                        🏞️ {rel.landForSale}
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-1.5">
                    <h3 className="font-extrabold text-sm text-[#1c3d2e] line-clamp-1">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-slate-600">📍 {rel.locationText}</p>
                    <p className="text-sm font-black text-emerald-700">{rel.expectedPrice}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && allPhotos[lightboxIndex] && (
        <div className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          {allPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) => (prev - 1 + allPhotos.length) % allPhotos.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((prev) => (prev + 1) % allPhotos.length)}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <img
            src={toDomainImageUrl(allPhotos[lightboxIndex].url)}
            alt={allPhotos[lightboxIndex].alt || property.title}
            className="max-h-[85vh] max-w-[92vw] object-contain rounded-lg"
          />

          <div className="absolute bottom-4 text-xs text-white/80 font-semibold">
            {lightboxIndex + 1} / {allPhotos.length}
          </div>
        </div>
      )}
    </div>
  );
}

function SpecItem({ icon, label, value }) {
  return (
    <div className="p-3.5 rounded-xl bg-[#f7f9f6] border border-[#e2e8df] flex items-start gap-3 min-w-0">
      <span className="text-lg leading-none mt-0.5 flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#68736b] block">
          {label}
        </span>
        <span className="text-sm font-bold text-[#1c3d2e] break-words">{value}</span>
      </div>
    </div>
  );
}
