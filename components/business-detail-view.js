"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  CreditCard,
  ExternalLink,
  FolderOpen,
  Globe,
  Home,
  Images,
  Info,
  Languages,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Navigation,
  Phone,
  Play,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { formatTime12 } from "@/components/opening-hours-picker";
import {
  copyBusinessShareText,
  getBusinessWhatsAppUrl,
  openBusinessWhatsAppShare,
} from "@/lib/business/whatsapp-share";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import { getBusinessFaqs } from "@/lib/seo/business-faqs";
import { ClaimVerifyBusinessCard, ClaimVerifyModal } from "@/components/claim-verify-modal";
import { DigitalVisitingCardModal } from "@/components/business/digital-visiting-card-modal";
import { cn } from "@/lib/utils";

const WEEK_DAYS = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
  ["saturday", "Saturday"],
  ["sunday", "Sunday"],
];

function formatPeriod(p) {
  if (!p || !p.open || !p.close) return "";
  if (p.open === "00:00" && (p.close === "23:59" || p.close === "24:00")) {
    return "Open 24 Hours";
  }
  return `${formatTime12(p.open)} – ${formatTime12(p.close)}`;
}

function getTodayDayKeyIst() {
  try {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "Asia/Kolkata",
    })
      .format(new Date())
      .toLowerCase();
  } catch {
    const map = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    return map[new Date().getDay()];
  }
}

function isOpenRightNowIst(weekly, dayKey) {
  const periods = weekly?.[dayKey];
  if (!Array.isArray(periods) || periods.length === 0) return false;
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }).formatToParts(new Date());
    const hh = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const mm = Number(parts.find((p) => p.type === "minute")?.value || 0);
    const nowMinutes = hh * 60 + mm;

    return periods.some((p) => {
      if (!p?.open || !p?.close) return false;
      const [oh, om] = p.open.split(":").map(Number);
      const [ch, cm] = p.close.split(":").map(Number);
      const start = oh * 60 + om;
      const end = ch * 60 + cm;
      return nowMinutes >= start && nowMinutes <= end;
    });
  } catch {
    return false;
  }
}

function hasWeeklyHours(weekly) {
  if (!weekly || typeof weekly !== "object") return false;
  return WEEK_DAYS.some(([day]) => Array.isArray(weekly[day]) && weekly[day].length > 0);
}

function hasSocialLinks(links) {
  if (!links || typeof links !== "object") return false;
  return Boolean(
    links.instagram || links.facebook || links.youtube || links.linkedin || links.x || links.tiktok
  );
}

function buildServiceInquiryWhatsAppUrl(phoneRaw, businessName, serviceName) {
  let digits = String(phoneRaw || "").replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  else if (digits.length === 11 && digits.startsWith("0")) digits = `91${digits.slice(1)}`;
  const msg = `नमस्कार! मी GaavConnect वरून पाहत आहे. मला "${businessName}" कडून *"${serviceName}"* बद्दल माहिती व दर (Quote) हवे आहेत.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

export function isGoogleMapsUrl(url) {
  if (!url || typeof url !== "string") return false;
  const lower = url.toLowerCase();
  return (
    lower.includes("maps.app.goo.gl") ||
    lower.includes("google.com/maps") ||
    lower.includes("goo.gl/maps") ||
    lower.includes("maps.google.com")
  );
}

export function getCleanImageAlt(alt, fallback) {
  if (
    !alt ||
    typeof alt !== "string" ||
    /^whatsapp[\s_-]?image|^img[\s_-]?\d|^\d+[\s_-]\d+|^screenshot|^untitled|^image[\s_-]?\d|^post$|^logo$|^footwear-cropped$/i.test(
      alt.trim()
    )
  ) {
    return fallback;
  }
  return alt.trim();
}

export default function BusinessDetailView({ item, title, description, relatedBusinesses = [] }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedCardText, setCopiedCardText] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimPlanCode, setClaimPlanCode] = useState("verified_annual");
  const [verifiedOverride, setVerifiedOverride] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [liveOpenStatus, setLiveOpenStatus] = useState(null);

  const isPaidMember = item?.membership?.status === "paid" || Boolean(verifiedOverride);
  const isFeaturedListing = Boolean(item?.isFeatured || verifiedOverride?.planCode === "featured_annual");
  const viewsCount =
    Number(item?.metrics?.lifetimeViews || 0) + Number(item?.metrics?.baselineViewsOffset || 0);

  const locationLabel = item?.location?.name || "Nashik";
  const todayKey = getTodayDayKeyIst();

  useEffect(() => {
    if (hasWeeklyHours(item?.openingHours?.weekly)) {
      setLiveOpenStatus(isOpenRightNowIst(item.openingHours.weekly, todayKey));
    }
  }, [item, todayKey]);

  const coverPhoto = item?.coverImage?.url
    ? {
        url: toDomainImageUrl(item.coverImage.url),
        alt: getCleanImageAlt(
          item.coverImage.alt,
          `${title} - Storefront & Premises in ${locationLabel}, Nashik`
        ),
        isCover: true,
      }
    : null;

  const galleryPhotos = [];
  if (Array.isArray(item?.images)) {
    item.images.forEach((img, idx) => {
      if (img?.url && (!item.coverImage?.url || img.url !== item.coverImage.url)) {
        galleryPhotos.push({
          url: toDomainImageUrl(img.url),
          alt: getCleanImageAlt(img.alt, `${title} - Business Photo ${idx + 1} in ${locationLabel}`),
          isCover: false,
          galleryIndex: idx,
        });
      }
    });
  }

  const displayCover = coverPhoto || (galleryPhotos.length > 0 ? galleryPhotos[0] : null);
  const displayGallery = coverPhoto ? galleryPhotos : galleryPhotos.slice(1);

  const logoPhoto = item?.logo?.url
    ? {
        url: toDomainImageUrl(item.logo.url),
        alt: getCleanImageAlt(item.logo.alt, `${title} - Official Verified Logo`),
        isLogo: true,
      }
    : null;

  const allPhotos = [];
  if (displayCover) allPhotos.push(displayCover);
  displayGallery.forEach((p) => allPhotos.push(p));
  if (logoPhoto) allPhotos.push(logoPhoto);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function handleKey(e) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1));
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, allPhotos.length]);

  const formattedAddress =
    item.address?.formatted ||
    [
      item.address?.line1,
      item.address?.line2,
      item.address?.area,
      item.address?.city,
      item.address?.district,
      item.address?.state,
      item.address?.postalCode,
    ]
      .filter(Boolean)
      .join(", ") ||
    `${locationLabel}, Maharashtra`;

  const ownGoogleMapsLink = [
    item.contact?.website,
    ...(item.socialLinks?.other || []).map((o) => o?.url),
  ].find(
    (url) =>
      url &&
      (url.includes("maps.app.goo.gl") ||
        url.includes("google.com/maps") ||
        url.includes("goo.gl/maps"))
  );

  const destinationQuery = [
    title,
    item.address?.line1,
    item.address?.landmark && `Near ${item.address.landmark}`,
    item.address?.area,
    item.address?.city,
    item.address?.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  const googleMapsUrl = ownGoogleMapsLink
    ? ownGoogleMapsLink
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        item.address?.formatted || destinationQuery || formattedAddress || title
      )}`;

  const todayPeriods = item.openingHours?.weekly?.[todayKey] || [];
  const todayHoursSummary =
    todayPeriods.length > 0
      ? todayPeriods.map(formatPeriod).join(", ")
      : hasWeeklyHours(item.openingHours?.weekly)
      ? "Closed Today"
      : null;

  const inquiryPhone =
    item.contact?.whatsapp || item.contact?.phone || item.contact?.alternatePhone || "";
  const inquiryEmail = !inquiryPhone && item.contact?.email ? item.contact.email : "";
  const servicesList = Array.isArray(item.services) ? item.services : [];
  const currentYear = Number(
    new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "Asia/Kolkata" }).format(
      new Date()
    )
  );
  const yearsInBusiness =
    item.establishedYear && item.establishedYear <= currentYear
      ? Math.max(1, currentYear - item.establishedYear)
      : null;

  const profileUrl = `https://www.gaavconnect.in/businesses/${item.slug}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f6f8f6] via-white to-[#f6f8f6] pb-24 lg:pb-14">
      {/* 1. Crisp Breadcrumb Trail */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-slate-200/70 bg-white/80 backdrop-blur-xs"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto whitespace-nowrap px-4 py-2.5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-1 font-medium hover:text-emerald-800">
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-slate-300">/</span>
          <Link href="/businesses" className="font-medium hover:text-emerald-800">
            Businesses
          </Link>
          {item.location?.name && (
            <>
              <span className="text-slate-300">/</span>
              <Link
                href={`/locations/${item.location.slug}`}
                className="font-medium hover:text-emerald-800"
              >
                {item.location.name}
              </Link>
            </>
          )}
          <span className="text-slate-300">/</span>
          <span className="truncate font-bold text-slate-800" aria-current="page">
            {title}
          </span>
        </div>
      </nav>

      {/* 2. Architectural Hero Brand Stage */}
      <header className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        {/* Aceternity-Inspired Ambient Spotlight Glow */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-80 w-[75rem] rounded-full blur-3xl opacity-50",
            isFeaturedListing
              ? "bg-gradient-to-r from-emerald-200/50 via-amber-100/55 to-lime-200/45"
              : "bg-gradient-to-r from-emerald-100/60 via-teal-50/50 to-lime-100/40"
          )}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 items-center gap-5 sm:gap-7 lg:grid-cols-12 lg:gap-10">
            {/* Left Identity & Action Column */}
            <div className="space-y-4 lg:col-span-7">
              {/* Compact Status & Tier Badges Row */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                  <Store className="h-3 w-3 text-emerald-700" />
                  <span>
                    {item.businessType
                      ? item.businessType.replace(/_/g, " ")
                      : "Local Business"}
                  </span>
                </span>

                {isPaidMember ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-emerald-900 shadow-2xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Verified Partner</span>
                  </span>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-emerald-900">
                      <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                      <span>Listed</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setClaimPlanCode("verified_annual");
                        setClaimOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-amber-950 shadow-2xs transition cursor-pointer"
                    >
                      <Award className="h-3 w-3 text-amber-700" />
                      <span>Verify (₹699/yr)</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </>
                )}

                {isFeaturedListing && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#1c3d2e] to-emerald-800 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-[#d8ed91] shadow-xs ring-1 ring-[#d8ed91]/40">
                    <Sparkles className="h-3 w-3" />
                    <span>
                      {item.isSponsored && item.sponsoredBadge && item.sponsoredBadge !== "Sponsored"
                        ? item.sponsoredBadge
                        : "Featured Spotlight"}
                    </span>
                  </span>
                )}

                {!isFeaturedListing && item.isSponsored && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-amber-950">
                    <Sparkles className="h-3 w-3" />
                    <span>{item.sponsoredBadge || "Featured Stay"}</span>
                  </span>
                )}
              </div>

              {/* Seamless Side-by-Side Brand Logo + Monumental Title (Zero Awkward Empty Gap on Mobile) */}
              <div className="flex items-center gap-3.5 sm:gap-5">
                {item.logo?.url && (
                  <button
                    type="button"
                    onClick={() => {
                      const lIdx = allPhotos.findIndex(
                        (p) => p.url === toDomainImageUrl(item.logo.url)
                      );
                      if (lIdx !== -1) setLightboxIndex(lIdx);
                    }}
                    title={`${title} Official Brand Logo`}
                    className="group relative h-14 w-14 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-md ring-2 ring-white transition hover:scale-105 cursor-pointer"
                  >
                    <img
                      src={toDomainImageUrl(item.logo.url)}
                      alt={getCleanImageAlt(item.logo.alt, `${title} - Official Brand Logo`)}
                      className="h-full w-full object-cover"
                      loading="eager"
                      decoding="async"
                      width="80"
                      height="80"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/35 opacity-0 transition group-hover:opacity-100">
                      <Maximize2 className="h-4 w-4 text-white" />
                    </span>
                  </button>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <h1 className="text-xl sm:text-4xl lg:text-[2.55rem] font-black tracking-tight text-slate-950 leading-[1.15]">
                    {title}
                  </h1>
                  {todayHoursSummary && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-600">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          liveOpenStatus === true ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                        )}
                      />
                      <span className={liveOpenStatus === true ? "text-emerald-800" : ""}>
                        {liveOpenStatus === true ? `Open Now · ${todayHoursSummary}` : `Today: ${todayHoursSummary}`}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {item.tagline && (
                <p className="text-xs sm:text-base font-medium text-slate-600 leading-relaxed max-w-2xl">
                  {item.tagline}
                </p>
              )}

              {/* Compact Metadata Chips */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {item.location?.name && (
                  <Link
                    href={`/locations/${item.location.slug}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-emerald-950 transition"
                  >
                    <MapPin className="h-3 w-3 text-emerald-700" />
                    <span>{item.location.name}</span>
                  </Link>
                )}

                {item.category?.name && (
                  <Link
                    href={`/categories/${item.category.slug}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-slate-700 transition"
                  >
                    <FolderOpen className="h-3 w-3 text-slate-500" />
                    <span>{item.category.name}</span>
                  </Link>
                )}

                {item.establishedYear && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-slate-700">
                    <Award className="h-3 w-3 text-emerald-700" />
                    <span>
                      Est. {item.establishedYear}
                      {yearsInBusiness ? ` · ${yearsInBusiness}+ Yrs` : ""}
                    </span>
                  </span>
                )}

                {item.priceRange && item.priceRange !== "not_applicable" && (
                  <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-slate-700">
                    {item.priceRange === "budget"
                      ? "₹ Budget"
                      : item.priceRange === "moderate"
                      ? "₹₹ Moderate"
                      : item.priceRange === "premium"
                      ? "₹₹₹ Premium"
                      : "₹₹₹₹ Luxury"}
                  </span>
                )}
              </div>

              {/* Compact Action Buttons: Strictly 2-Per-Row Equal Height Grid on Mobile, Uniform Height Row on Desktop */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-1">
                {item.contact?.phone && (
                  <a
                    href={`tel:${item.contact.phone.replace(/[^+\d]/g, "")}`}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-transparent bg-[#1c3d2e] hover:bg-[#132c20] px-3.5 text-xs font-extrabold !text-white shadow-xs transition"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#d8ed91] shrink-0" />
                    <span className="truncate">Call Now</span>
                  </a>
                )}

                {item.contact?.whatsapp && (
                  <a
                    href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-transparent bg-emerald-600 hover:bg-emerald-700 px-3.5 text-xs font-extrabold !text-white shadow-xs transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 text-xs font-extrabold text-slate-900 shadow-2xs transition cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#1c3d2e] shrink-0" />
                  <span>QR Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => openBusinessWhatsAppShare(item)}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 px-3.5 text-xs font-extrabold text-emerald-900 transition cursor-pointer"
                  aria-label={`Share ${title} on WhatsApp`}
                >
                  <Share2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Share</span>
                </button>

                {item.contact?.website && !isGoogleMapsUrl(item.contact.website) ? (
                  <a
                    href={item.contact.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 text-xs font-bold text-slate-700 transition whitespace-nowrap"
                  >
                    <Globe className="h-3.5 w-3.5 shrink-0" />
                    <span>Website</span>
                  </a>
                ) : (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 text-xs font-bold text-slate-700 transition whitespace-nowrap"
                  >
                    <Navigation className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                    <span>Directions</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText(window.location.href);
                      setCopiedShare(true);
                      setTimeout(() => setCopiedShare(false), 2200);
                    }
                  }}
                  className="inline-flex h-11 last:odd:col-span-2 sm:last:odd:col-span-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 text-xs font-bold text-slate-700 transition cursor-pointer whitespace-nowrap"
                >
                  {copiedShare ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{copiedShare ? "Copied!" : "Copy Link"}</span>
                </button>
              </div>
            </div>

            {/* Framed Storefront Visual Banner (Shows FIRST on Mobile for Instant Website Look!) */}
            <div className="order-first lg:order-last lg:col-span-5">
              {displayCover ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setLightboxIndex(0)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setLightboxIndex(0);
                  }}
                  className={cn(
                    "group relative aspect-[16/9] sm:aspect-[16/10] w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-900 shadow-lg cursor-pointer transition hover:shadow-2xl",
                    isFeaturedListing
                      ? "ring-2 ring-amber-400/60"
                      : "ring-1 ring-slate-200"
                  )}
                >
                  <img
                    src={displayCover.url}
                    alt={displayCover.alt}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    width="1200"
                    height="750"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md px-3 py-1 text-[10px] sm:text-[11px] font-bold text-white border border-white/15">
                      <Images className="h-3.5 w-3.5 text-[#d8ed91]" />
                      <span>
                        {allPhotos.length > 1
                          ? `${allPhotos.length} Photos`
                          : "Official Storefront"}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold text-slate-900 shadow-sm">
                      <Maximize2 className="h-3 w-3" />
                      <span>Expand</span>
                    </span>
                  </div>
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#132c20] via-[#1c3d2e] to-[#0f241a] p-5 sm:p-6 text-white shadow-lg border border-[#d8ed91]/20 aspect-[16/9] sm:aspect-[16/10] flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#d8ed91]">
                      Official Digital Storefront
                    </span>
                    <ShieldCheck className="h-5 w-5 text-[#d8ed91]" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-black tracking-tight text-white line-clamp-2">
                      {title}
                    </p>
                    <p className="mt-1 text-xs text-emerald-100/80">
                      {locationLabel}, Maharashtra · Direct Customer Connect
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 3. One-Page Website Smooth Section Tabs */}
          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold text-slate-600">
            <a
              href="#about"
              className="shrink-0 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-200 px-3.5 py-1.5 transition"
            >
              Overview
            </a>
            {servicesList.length > 0 && (
              <a
                href="#services"
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-200 px-3.5 py-1.5 transition"
              >
                Services ({servicesList.length})
              </a>
            )}
            {item.address && (
              <a
                href="#location"
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-200 px-3.5 py-1.5 transition"
              >
                Location &amp; Maps
              </a>
            )}
            {(hasWeeklyHours(item.openingHours?.weekly) || item.openingHours?.notes) && (
              <a
                href="#hours"
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-200 px-3.5 py-1.5 transition"
              >
                Hours
              </a>
            )}
            <a
              href="#faq"
              className="shrink-0 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-200 px-3.5 py-1.5 transition"
            >
              FAQs
            </a>
          </div>

          {/* 3.5 Bento Highlights Credibility Strip */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Experience
              </span>
              <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                {item.establishedYear
                  ? `Since ${item.establishedYear} (${yearsInBusiness}+ Yrs)`
                  : "Trusted Local Partner"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Services Catalog
              </span>
              <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                {servicesList.length > 0
                  ? `${servicesList.length} Specialized Offerings`
                  : item.category?.name || "Full Local Support"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Languages
              </span>
              <p className="mt-0.5 truncate text-sm font-extrabold text-slate-900">
                {item.languages?.length > 0 ? item.languages.join(" · ") : "Marathi · Hindi"}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                Direct Connect
              </span>
              <p className="mt-0.5 text-sm font-extrabold text-emerald-950">
                0% Commission · Direct Inquiry
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Sponsored Banner (when active) */}
      {item.isSponsored && item.sponsoredTagline && (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-r from-amber-50 via-yellow-50/70 to-emerald-50 px-5 py-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-800">
                  Special Spotlight Announcement
                </span>
                <p className="text-sm font-bold text-slate-900">{item.sponsoredTagline}</p>
              </div>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-emerald-900 border border-emerald-200">
              Verified Directory Partner
            </span>
          </div>
        </div>
      )}

      {/* 4. Main Bento Content + Sticky Contact Sidebar */}
      <section className="mx-auto mt-7 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Primary Website Sections */}
          <div className="space-y-6 lg:col-span-8">
            {/* About & Highlights */}
            <article
              id="about"
              className="scroll-mt-20 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-2xs space-y-5"
            >
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                  About Us
                </span>
                <h2 className="mt-1 text-xl sm:text-2xl font-black text-slate-950">
                  Welcome to {title}
                </h2>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">
                  {description}
                </p>
              </div>

              {item.amenities?.length > 0 && (
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-extrabold text-slate-900 mb-3">
                    Key Highlights &amp; Amenities
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.amenities.map((amenity, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs font-bold text-slate-800"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>

            {/* Interactive Services Bento Cards (with 1-Tap WhatsApp Quote!) */}
            {servicesList.length > 0 && (
              <article
                id="services"
                className="scroll-mt-20 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      What We Offer
                    </span>
                    <h3 className="mt-1 text-xl sm:text-2xl font-black text-slate-950">
                      Services &amp; Specialties
                    </h3>
                  </div>
                  {(inquiryPhone || inquiryEmail) && (
                    <span className="text-[11px] font-semibold text-slate-500">
                      Tap any service to request a quote directly
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {servicesList.map((s, idx) => {
                    const serviceName = typeof s === "string" ? s : s.name || s.title || "Service";
                    return (
                      <div
                        key={idx}
                        className={cn(
                          "group flex items-center justify-between gap-3 rounded-2xl border p-4 transition",
                          isFeaturedListing
                            ? "border-emerald-200/80 bg-gradient-to-br from-white to-emerald-50/35 hover:border-emerald-400 hover:shadow-md"
                            : "border-slate-200 bg-slate-50/50 hover:border-emerald-300 hover:bg-white hover:shadow-sm"
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1c3d2e] text-[11px] font-black text-[#d8ed91]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                            {serviceName}
                          </span>
                        </div>
                        {inquiryPhone ? (
                          <a
                            href={buildServiceInquiryWhatsAppUrl(inquiryPhone, title, serviceName)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-800 transition"
                            title={`Ask quote for ${serviceName} on WhatsApp`}
                          >
                            <MessageCircle className="h-3 w-3" />
                            <span>Inquire</span>
                          </a>
                        ) : inquiryEmail ? (
                          <a
                            href={`mailto:${inquiryEmail}?subject=${encodeURIComponent(
                              `Inquiry for ${serviceName} — ${title}`
                            )}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 group-hover:bg-[#1c3d2e] group-hover:text-white group-hover:border-[#1c3d2e] px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-800 transition"
                            title={`Inquire about ${serviceName} via email`}
                          >
                            <Mail className="h-3 w-3" />
                            <span>Inquire</span>
                          </a>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </article>
            )}

            {/* Physical Location & Google Maps Spotlight Card */}
            {item.address && (
              <article
                id="location"
                className="scroll-mt-20 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#10261b] via-[#1c3d2e] to-[#0f241a] p-5 sm:p-7 text-white shadow-lg border border-[#d8ed91]/20 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#d8ed91] border border-white/15">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#d8ed91]">
                        Visit Storefront / Office
                      </span>
                      <h3 className="text-lg sm:text-xl font-black text-white">
                        {item.location?.name ? `${item.location.name}, Nashik District` : "Physical Address"}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold text-[#d8ed91]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Verified Address</span>
                  </span>
                </div>

                <p className="text-sm sm:text-base text-emerald-50/95 leading-relaxed">
                  {formattedAddress}
                </p>

                {Number.isFinite(item.coordinates?.latitude) &&
                  Number.isFinite(item.coordinates?.longitude) && (
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-100">
                      <Compass className="h-3.5 w-3.5 text-[#d8ed91]" />
                      <span>
                        GPS: {item.coordinates.latitude.toFixed(4)}° N,{" "}
                        {item.coordinates.longitude.toFixed(4)}° E
                      </span>
                    </div>
                  )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d8ed91] hover:bg-[#cae472] px-4 py-2.5 text-xs sm:text-sm font-black text-[#10261b] shadow-sm transition"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Get Google Maps Directions</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(formattedAddress);
                        setCopiedAddress(true);
                        setTimeout(() => setCopiedAddress(false), 2200);
                      }
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                  >
                    {copiedAddress ? <Check className="h-4 w-4 text-[#d8ed91]" /> : <Copy className="h-4 w-4" />}
                    <span>{copiedAddress ? "Address Copied!" : "Copy Address"}</span>
                  </button>
                </div>
              </article>
            )}

            {/* Operating Hours Timetable */}
            {(hasWeeklyHours(item.openingHours?.weekly) || item.openingHours?.notes) && (
              <article
                id="hours"
                className="scroll-mt-20 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Schedule &amp; Availability
                    </span>
                    <h3 className="mt-1 text-xl font-black text-slate-950">Operating Hours</h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-emerald-700" />
                    <span>{item.openingHours?.timezone || "Asia/Kolkata"}</span>
                  </span>
                </div>

                {hasWeeklyHours(item.openingHours?.weekly) && (
                  <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 overflow-hidden">
                    {WEEK_DAYS.map(([dayKey, dayLabel]) => {
                      const periods = item.openingHours?.weekly?.[dayKey] || [];
                      const isToday = todayKey === dayKey;
                      const hoursText =
                        periods.length > 0 ? periods.map(formatPeriod).join(", ") : "Closed";
                      return (
                        <div
                          key={dayKey}
                          className={cn(
                            "flex items-center justify-between gap-3 px-4 py-3 text-xs sm:text-sm",
                            isToday ? "bg-emerald-50/80 font-extrabold text-emerald-950" : "bg-white text-slate-700"
                          )}
                        >
                          <span className="inline-flex items-center gap-2">
                            {isToday && (
                              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            )}
                            <span>{dayLabel}</span>
                            {isToday && (
                              <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                                Today
                              </span>
                            )}
                          </span>
                          <span
                            className={cn(
                              "tabular-nums",
                              hoursText === "Closed" ? "text-rose-600 font-semibold" : "font-bold"
                            )}
                          >
                            {hoursText}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {item.openingHours?.notes && (
                  <p className="inline-flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600">
                    <Info className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span>{item.openingHours.notes}</span>
                  </p>
                )}
              </article>
            )}

            {/* Modes, Languages, Coverage & Social Links */}
            {(item.paymentMethods?.length > 0 ||
              item.languages?.length > 0 ||
              item.serviceAreas?.length > 0 ||
              hasSocialLinks(item.socialLinks)) && (
              <article className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-2xs space-y-5">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                    Customer Convenience
                  </span>
                  <h3 className="mt-1 text-xl font-black text-slate-950">
                    Payments, Languages &amp; Social Connect
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {item.paymentMethods?.length > 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-2.5">
                      <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        <CreditCard className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Accepted Payments</span>
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {item.paymentMethods.map((pm, i) => (
                          <span
                            key={i}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800"
                          >
                            {pm}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.languages?.length > 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-2.5">
                      <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        <Languages className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Languages Spoken</span>
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {item.languages.map((lang, i) => (
                          <span
                            key={i}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {item.serviceAreas?.length > 0 && (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Service Coverage Areas
                    </h4>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      Serving customers across {item.serviceAreas.join(", ")}.
                    </p>
                  </div>
                )}

                {hasSocialLinks(item.socialLinks) && (
                  <div className="border-t border-slate-100 pt-4 flex flex-wrap gap-2.5">
                    {item.socialLinks?.instagram && (
                      <a
                        href={
                          item.socialLinks.instagram.startsWith("http")
                            ? item.socialLinks.instagram
                            : `https://instagram.com/${item.socialLinks.instagram.replace(/^@/, "")}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-pink-200 bg-pink-50 hover:bg-pink-100 px-3.5 py-2 text-xs font-extrabold text-pink-900 transition"
                      >
                        <Camera className="h-4 w-4" />
                        <span>Instagram</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                    {item.socialLinks?.facebook && (
                      <a
                        href={item.socialLinks.facebook}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 text-xs font-extrabold text-blue-900 transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Facebook</span>
                      </a>
                    )}
                    {item.socialLinks?.youtube && (
                      <a
                        href={item.socialLinks.youtube}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 px-3.5 py-2 text-xs font-extrabold text-red-900 transition"
                      >
                        <Play className="h-4 w-4" />
                        <span>YouTube</span>
                      </a>
                    )}
                    {item.socialLinks?.x && (
                      <a
                        href={item.socialLinks.x}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 text-xs font-extrabold text-slate-900 transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>X / Twitter</span>
                      </a>
                    )}
                    {item.socialLinks?.linkedin && (
                      <a
                        href={item.socialLinks.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 px-3.5 py-2 text-xs font-extrabold text-sky-900 transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                  </div>
                )}
              </article>
            )}

            {/* Interactive FAQ Accordion Card (SEO + Customer Answers) */}
            <article
              id="faq"
              className="scroll-mt-20 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-2xs space-y-4"
            >
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Quick Answers
                </span>
                <h3 className="mt-1 text-xl font-black text-slate-950">
                  Frequently Asked Questions
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Verified contact, timing, and service guidance for customers visiting {title}.
                </p>
              </div>

              <div className="space-y-2.5">
                {getBusinessFaqs(item).map((faq, fIdx) => (
                  <details
                    key={fIdx}
                    className="group rounded-2xl border border-slate-200 bg-slate-50/50 open:bg-white open:border-emerald-200 transition"
                    open={fIdx === 0}
                  >
                    <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-xs sm:text-sm font-extrabold text-slate-900 list-none">
                      <span>{faq.question}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180 group-open:text-emerald-700" />
                    </summary>
                    <div className="border-t border-slate-100 px-4 py-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      <p>{faq.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </article>
          </div>

          {/* Right Sticky Glassmorphic Action Sidebar */}
          <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-20 self-start">
            {/* Direct Connection Card */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Direct Connect · 0% Fee
                </span>
                <h3 className="mt-0.5 text-lg font-black text-slate-950">
                  Contact {title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Reach the owner directly for bookings, availability, and pricing.
                </p>
              </div>

              <div className="space-y-2">
                {item.contact?.phone && (
                  <a
                    href={`tel:${item.contact.phone.replace(/[^+\d]/g, "")}`}
                    className="flex items-center gap-3 rounded-2xl bg-[#1c3d2e] hover:bg-[#132c20] px-4 py-3 !text-white shadow-xs transition"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#d8ed91]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                        Call Now
                      </span>
                      <span className="block truncate text-sm font-extrabold !text-white">{item.contact.phone}</span>
                    </div>
                  </a>
                )}

                {item.contact?.alternatePhone && (
                  <a
                    href={`tel:${item.contact.alternatePhone.replace(/[^+\d]/g, "")}`}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-slate-800 transition"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600">
                      <Phone className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold text-slate-500">Alternate Phone</span>
                      <span className="block truncate text-xs font-bold">{item.contact.alternatePhone}</span>
                    </div>
                  </a>
                )}

                {item.contact?.whatsapp && (
                  <a
                    href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3 !text-white shadow-xs transition"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 !text-white">
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                        WhatsApp Inquiry
                      </span>
                      <span className="block truncate text-sm font-extrabold !text-white">{item.contact.whatsapp}</span>
                    </div>
                  </a>
                )}

                {item.contact?.email && (
                  <a
                    href={`mailto:${item.contact.email}`}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-slate-800 transition"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600">
                      <Mail className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold text-slate-500">Email</span>
                      <span className="block truncate text-xs font-bold">{item.contact.email}</span>
                    </div>
                  </a>
                )}

                {item.contact?.website && (
                  <a
                    href={item.contact.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-slate-800 transition"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-emerald-700">
                      {isGoogleMapsUrl(item.contact.website) ? (
                        <MapPin className="h-3.5 w-3.5" />
                      ) : (
                        <Globe className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold text-slate-500">
                        {isGoogleMapsUrl(item.contact.website) ? "Google Maps" : "Official Website"}
                      </span>
                      <span className="block truncate text-xs font-bold">
                        {isGoogleMapsUrl(item.contact.website)
                          ? "Open Exact Location ↗"
                          : "Visit Website ↗"}
                      </span>
                    </div>
                  </a>
                )}
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 flex items-start gap-2 text-xs text-slate-600">
                <MapPin className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {formattedAddress || `${locationLabel}, Nashik District, Maharashtra`}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-bold text-emerald-800">
                {item.location?.slug && (
                  <Link href={`/locations/${item.location.slug}`} className="hover:underline">
                    More in {item.location.name} →
                  </Link>
                )}
                <Link href="/businesses" className="hover:underline">
                  All Listings →
                </Link>
              </div>
            </div>

            {/* Digital Visiting Card + QR Code Showcase */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
                  <QrCode className="h-3 w-3" /> Digital Card
                </span>
                <span className="text-[11px] font-semibold text-slate-400">WhatsApp &amp; QR Ready</span>
              </div>
              <h4 className="text-base font-black text-slate-900">Share Website &amp; Counter QR</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Open your scannable QR visiting card or share this mini-website directly on WhatsApp status.
              </p>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-extrabold text-white transition cursor-pointer"
                >
                  <QrCode className="h-4 w-4 text-[#d8ed91]" />
                  <span>Open Scannable QR Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => openBusinessWhatsAppShare(item)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 text-xs font-extrabold text-emerald-900 transition cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share to WhatsApp Status</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyBusinessShareText(item);
                    if (ok) {
                      setCopiedCardText(true);
                      setTimeout(() => setCopiedCardText(false), 2200);
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  {copiedCardText ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedCardText ? "Card Info Copied!" : "Copy Full Contact Card"}</span>
                </button>
              </div>
            </div>

            {/* 1-Click Claim & Verify Card (shown cleanly only to unpaid listings) */}
            {!isPaidMember && item?._id && (
              <ClaimVerifyBusinessCard
                businessName={title}
                locationName={locationLabel}
                viewsCount={viewsCount}
                onOpenModal={(plan) => {
                  setClaimPlanCode(plan);
                  setClaimOpen(true);
                }}
              />
            )}

            {verifiedOverride && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-900">
                ✓ Verified Membership Activated ({verifiedOverride.planLabel || "Verified Annual"})!
              </div>
            )}

            {/* Gallery Thumbnails Showcase (when extra photos exist) */}
            {displayGallery.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                    <Images className="h-3 w-3" /> Premises Gallery
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    {displayGallery.length} {displayGallery.length === 1 ? "Photo" : "Photos"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {displayGallery.slice(0, 4).map((photo, gIdx) => {
                    const actualIdx = displayCover ? gIdx + 1 : gIdx;
                    return (
                      <button
                        key={photo.url + gIdx}
                        type="button"
                        onClick={() => setLightboxIndex(actualIdx)}
                        className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 border border-slate-200 cursor-pointer"
                      >
                        <img
                          src={photo.url}
                          alt={photo.alt}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                          width="400"
                          height="300"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                          <Maximize2 className="h-4 w-4 text-white" />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIndex(displayCover ? 1 : 0)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  View Full Gallery ({allPhotos.length} Photos) ↗
                </button>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* 5. Related Verified Local Businesses */}
      {relatedBusinesses && relatedBusinesses.length > 0 && (
        <section
          className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8"
          aria-label="Explore Related Businesses in Nashik District"
        >
          <div className="mb-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
              Explore {item.location?.name || "Nashik District"}
            </span>
            <h3 className="mt-2 text-xl sm:text-2xl font-black text-slate-950">
              More Verified Businesses in {item.location?.name || "Nashik District"}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Discover trusted local shops, resorts, agro suppliers, and services near {item.name}.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedBusinesses.map((rel) => (
              <article
                key={rel._id}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <Link href={`/businesses/${rel.slug}`} className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      {rel.logo?.url ? (
                        <img
                          src={toDomainImageUrl(rel.logo.url)}
                          alt={rel.name}
                          className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1c3d2e] text-sm font-black text-[#d8ed91]">
                          {(rel.name || "G").charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 truncate">
                          {rel.category?.name || "Local Business"}
                        </span>
                        <h4 className="truncate text-sm font-black text-slate-900 group-hover:text-emerald-800">
                          {rel.name}
                        </h4>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {rel.tagline ||
                        (rel.description
                          ? rel.description.slice(0, 90) + "…"
                          : `Verified service in ${rel.location?.name || "Nashik"}.`)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      {rel.location?.name || "Nashik"}
                    </span>
                    <span className="font-extrabold text-emerald-800 group-hover:underline">
                      Visit Storefront →
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 6. Sticky Mobile Action Dock (320px–1023px Thumb Reach) */}
      {(item.contact?.phone || item.contact?.whatsapp || item.address) && (
        <div className="fixed inset-x-0 bottom-0 z-[850] border-t border-slate-200/90 bg-white/95 backdrop-blur-md px-2.5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(15,23,42,0.08)] lg:hidden">
          <div className="mx-auto flex max-w-lg items-center gap-1.5">
            {item.contact?.phone && (
              <a
                href={`tel:${item.contact.phone.replace(/[^+\d]/g, "")}`}
                className="flex-1 inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-transparent bg-[#1c3d2e] px-2 text-[11px] font-extrabold !text-white shadow-xs whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5 text-[#d8ed91] shrink-0" />
                <span>Call</span>
              </a>
            )}
            {item.contact?.whatsapp && (
              <a
                href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-transparent bg-emerald-600 px-2 text-[11px] font-extrabold !text-white shadow-xs whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>
            )}
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-extrabold text-slate-800 whitespace-nowrap"
            >
              <Navigation className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
              <span>Maps</span>
            </a>
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              aria-label="Open QR card"
              className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 text-[11px] font-extrabold text-slate-900 whitespace-nowrap"
            >
              <QrCode className="h-3.5 w-3.5 text-[#1c3d2e] shrink-0" />
              <span>QR</span>
            </button>
          </div>
        </div>
      )}

      {/* 7. Fullscreen Photo Lightbox Modal */}
      {lightboxIndex !== null && allPhotos[lightboxIndex] && (
        <div
          className="biz-lightbox-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery viewer"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="biz-lightbox-topbar" onClick={(e) => e.stopPropagation()}>
            <div className="biz-lightbox-counter">
              <span>
                Photo <strong>{lightboxIndex + 1}</strong> of {allPhotos.length}
              </span>
              {allPhotos[lightboxIndex].alt && (
                <span className="biz-lightbox-caption">— {allPhotos[lightboxIndex].alt}</span>
              )}
            </div>
            <button
              className="biz-lightbox-close-btn"
              type="button"
              aria-label="Close photo viewer"
              onClick={() => setLightboxIndex(null)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="biz-lightbox-main-stage" onClick={(e) => e.stopPropagation()}>
            {allPhotos.length > 1 && (
              <button
                className="biz-lightbox-nav prev"
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1))
                }
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <img
              className="biz-lightbox-active-img"
              src={allPhotos[lightboxIndex].url}
              alt={allPhotos[lightboxIndex].alt || title}
            />

            {allPhotos.length > 1 && (
              <button
                className="biz-lightbox-nav next"
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setLightboxIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0))
                }
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          {allPhotos.length > 1 && (
            <div className="biz-lightbox-filmstrip" onClick={(e) => e.stopPropagation()}>
              {allPhotos.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`biz-filmstrip-thumb ${idx === lightboxIndex ? "active" : ""}`}
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Jump to photo ${idx + 1}`}
                >
                  <img src={p.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Digital Visiting Card + QR Modal */}
      <DigitalVisitingCardModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        item={item}
        title={title}
        profileUrl={profileUrl}
        isPaidMember={isPaidMember}
        isFeaturedListing={isFeaturedListing}
      />

      {/* 1-Click Claim & Verify Checkout Modal */}
      {item?._id && (
        <ClaimVerifyModal
          open={claimOpen}
          onClose={() => setClaimOpen(false)}
          businessId={String(item._id)}
          businessName={title}
          locationName={locationLabel}
          initialPlanCode={claimPlanCode}
          onVerifiedSuccess={(data) => setVerifiedOverride(data)}
        />
      )}
    </div>
  );
}
