"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  FolderOpen,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { formatTime12 } from "@/components/opening-hours-picker";
import { getCleanImageAlt } from "@/components/business-detail-view";
import { getBusinessWhatsAppUrl, openBusinessWhatsAppShare } from "@/lib/business/whatsapp-share";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import LocationAreaGuideCard from "@/components/location-area-guide";

const FALLBACK_GRADIENTS = [
  "linear-gradient(135deg, #edf5eb 0%, #dceadc 100%)",
  "linear-gradient(135deg, #edf3f7 0%, #d8e5ef 100%)",
  "linear-gradient(135deg, #f7f1e9 0%, #ece0d2 100%)",
  "linear-gradient(135deg, #f2f7ef 0%, #e1ece0 100%)",
];

function getTodayHours(openingHours) {
  if (!openingHours) return null;
  const weekly = openingHours.weekly;
  if (weekly && typeof weekly === "object") {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const today = days[new Date().getDay()];
    const periods = weekly[today];
    if (Array.isArray(periods) && periods.length > 0) {
      const p = periods[0];
      if (p.open && p.close) {
        if (p.open === "00:00" && (p.close === "23:59" || p.close === "24:00")) {
          return "Open 24 Hours";
        }
        return `${formatTime12(p.open)} – ${formatTime12(p.close)}`;
      }
    }
  }
  if (openingHours.notes && openingHours.notes.length <= 35) {
    return openingHours.notes;
  }
  return null;
}

function getCardImage(item) {
  const raw = item?.coverImage?.url || item?.images?.[0]?.url || "";
  return toDomainImageUrl(raw);
}

function buildPlaceLabel(item) {
  return [item?.address?.area, item?.address?.city, item?.location?.name]
    .filter(Boolean)
    .filter((value, idx, all) => all.indexOf(value) === idx)
    .join(", ");
}

function buildDisplayDescription(item, place) {
  const offerText = item?.isSponsored && item?.sponsoredTagline ? item.sponsoredTagline.trim() : "";
  const tagline = (item?.tagline || "").trim();
  const description = (item?.description || "").trim();
  let rawDesc = "";

  if (tagline && description) {
    if (
      description.toLowerCase().startsWith(tagline.toLowerCase()) ||
      tagline.toLowerCase().startsWith(description.toLowerCase())
    ) {
      rawDesc = description.length >= tagline.length ? description : tagline;
    } else if (tagline.length >= 85) {
      rawDesc = tagline;
    } else {
      rawDesc = `${tagline} — ${description}`;
    }
  } else {
    rawDesc = description || tagline;
  }

  const isDuplicate =
    offerText &&
    rawDesc &&
    (rawDesc.toLowerCase() === offerText.toLowerCase() ||
      rawDesc.toLowerCase().startsWith(offerText.toLowerCase().slice(0, 30)) ||
      offerText.toLowerCase().startsWith(rawDesc.toLowerCase().slice(0, 30)));

  if (!isDuplicate && rawDesc) {
    return { offerText, text: rawDesc, isFallback: false };
  }
  const fallback =
    Array.isArray(item?.services) && item.services.length > 0
      ? `Specialized in ${item.services.slice(0, 2).join(", ")} & more in ${place || "India"}.`
      : `Verified local business serving customers in ${place || "India"}.`;

  return { offerText, text: offerText ? "" : fallback, isFallback: true };
}

function formatPriceRange(priceRange) {
  if (!priceRange || priceRange === "not_applicable") return null;
  if (priceRange === "budget") return "₹ Budget";
  if (priceRange === "moderate") return "₹₹ Moderate";
  if (priceRange === "premium") return "₹₹₹ Premium";
  return "₹₹₹₹ Luxury";
}

function cleanPhoneHref(phone) {
  return `tel:${String(phone || "").replace(/[^+\d]/g, "")}`;
}

function CardMediaFrame({ item, image, isSpotlight = false }) {
  const initial = (item?.name || "G").charAt(0).toUpperCase();
  const fallbackGradient =
    FALLBACK_GRADIENTS[Math.abs(item?.name?.charCodeAt(0) || 0) % FALLBACK_GRADIENTS.length];

  return (
    <Link
      href={`/businesses/${item.slug}`}
      tabIndex={-1}
      className={`group relative block w-full overflow-hidden bg-slate-950 ${
        isSpotlight ? "h-56 sm:h-64 md:h-full md:min-h-[300px]" : "h-48 sm:h-52"
      }`}
    >
      {image ? (
        <>
          <div
            className="pointer-events-none absolute -inset-4 scale-110 bg-cover bg-center opacity-85 blur-xl brightness-50 saturate-125"
            style={{ backgroundImage: `url(${image})` }}
            aria-hidden="true"
          />
          <img
            src={image}
            alt={getCleanImageAlt(
              item.coverImage?.alt,
              `${item.name} in ${item.location?.name || "India"}`
            )}
            loading="lazy"
            decoding="async"
            className="relative z-10 h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </>
      ) : item?.logo?.url ? (
        <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2.5 shadow-md">
            <img
              src={toDomainImageUrl(item.logo.url)}
              alt={getCleanImageAlt(item.logo.alt, `${item.name} logo`)}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800/80">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>GaavConnect Verified</span>
          </span>
        </div>
      ) : (
        <div
          className="relative flex h-full w-full flex-col items-center justify-center"
          style={{ background: fallbackGradient }}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#10261b] text-2xl font-black text-[#d8ed91] shadow-md">
            {initial}
          </div>
          <span className="mt-2.5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-950/60">
            GaavConnect Directory
          </span>
        </div>
      )}

      {/* Top overlay badges */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
        <span className="truncate rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
          {item.category?.name || "Verified Service"}
        </span>

        {item.isSponsored ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold text-amber-950 shadow-sm">
            <Sparkles className="h-3 w-3" />
            <span>{item.sponsoredBadge || "Sponsored"}</span>
          </span>
        ) : item.isFeatured ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#d8ed91] px-2.5 py-1 text-[10px] font-extrabold text-[#10261b] shadow-sm">
            <Sparkles className="h-3 w-3" />
            <span>Featured</span>
          </span>
        ) : item.verificationStatus === "verified" ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-sm">
            <Check className="h-3 w-3" />
            <span>Verified</span>
          </span>
        ) : null}
      </div>
    </Link>
  );
}

function CardActionButtons({ item, isSpotlight = false }) {
  const hasPhone = Boolean(item?.contact?.phone);
  const hasWhatsapp = Boolean(item?.contact?.whatsapp);

  if (hasPhone && hasWhatsapp) {
    return (
      <div className={`grid gap-2 ${isSpotlight ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"}`}>
        <a
          href={cleanPhoneHref(item.contact.phone)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#10261b] px-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#193b2a]"
          title={`Call ${item.name}`}
        >
          <Phone className="h-3.5 w-3.5 text-[#d8ed91]" />
          <span>Call Now</span>
        </a>
        <a
          href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#15803d] px-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#166534]"
          title={`WhatsApp ${item.name}`}
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>WhatsApp</span>
        </a>
        {isSpotlight && (
          <Link
            href={`/businesses/${item.slug}`}
            className="col-span-2 sm:col-span-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-extrabold text-slate-900 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-950"
          >
            <span>Storefront</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    );
  }

  if (hasPhone || hasWhatsapp) {
    return (
      <div className="grid grid-cols-2 gap-2">
        {hasPhone ? (
          <a
            href={cleanPhoneHref(item.contact.phone)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#10261b] px-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#193b2a]"
          >
            <Phone className="h-3.5 w-3.5 text-[#d8ed91]" />
            <span>Call Now</span>
          </a>
        ) : (
          <a
            href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#15803d] px-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#166534]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        )}
        <Link
          href={`/businesses/${item.slug}`}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-extrabold text-slate-900 transition hover:border-emerald-300 hover:bg-emerald-50"
        >
          <span>Details</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <Link
      href={`/businesses/${item.slug}`}
      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-extrabold text-slate-900 transition hover:border-emerald-300 hover:bg-emerald-50"
    >
      <span>Explore Storefront</span>
      <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
}

function BusinessDirectoryCard({ item, isSpotlight = false }) {
  const image = getCardImage(item);
  const place = buildPlaceLabel(item);
  const todayHours = getTodayHours(item.openingHours);
  const priceText = formatPriceRange(item.priceRange);
  const { offerText, text } = buildDisplayDescription(item, place);
  const serviceLimit = isSpotlight ? 4 : 3;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        item.isSponsored
          ? "border-amber-300 ring-1 ring-amber-200/70"
          : "border-slate-200/90 hover:border-emerald-300"
      } ${isSpotlight ? "md:grid md:grid-cols-12" : "h-full"}`}
    >
      <div className={isSpotlight ? "md:col-span-5" : ""}>
        <CardMediaFrame item={item} image={image} isSpotlight={isSpotlight} />
      </div>

      <div
        className={`flex flex-1 flex-col justify-between gap-3.5 p-4 sm:p-5 ${
          isSpotlight ? "md:col-span-7 sm:p-6" : ""
        }`}
      >
        <div className="space-y-3">
          {/* Meta chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {item.businessType && (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                {item.businessType.replace(/_/g, " ")}
              </span>
            )}
            {priceText && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                {priceText}
              </span>
            )}
            {todayHours && (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                <Clock className="h-3 w-3 text-emerald-700" />
                <span>{todayHours}</span>
              </span>
            )}
          </div>

          {/* Business Title */}
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`font-black tracking-tight text-slate-950 leading-snug ${
                isSpotlight ? "text-xl sm:text-2xl" : "text-lg"
              }`}
            >
              <Link
                href={`/businesses/${item.slug}`}
                className="transition hover:text-emerald-800"
              >
                {item.name}
              </Link>
            </h3>
            {item.verificationStatus === "verified" && (
              <span
                className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
                title="Verified Business"
              >
                <Check className="h-3 w-3" />
              </span>
            )}
          </div>

          {/* Sponsored offer or Description */}
          {offerText ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs font-semibold text-amber-950">
              <span className="mr-1.5 font-black uppercase text-amber-800">Offer:</span>
              {offerText}
            </div>
          ) : null}

          {text ? (
            <p
              className={`text-sm leading-relaxed text-slate-600 ${
                isSpotlight ? "line-clamp-3" : "line-clamp-2"
              }`}
            >
              {text}
            </p>
          ) : null}

          {/* Services chips */}
          {Array.isArray(item.services) && item.services.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {item.services.slice(0, serviceLimit).map((svc, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                >
                  {svc}
                </span>
              ))}
              {item.services.length > serviceLimit && (
                <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
                  +{item.services.length - serviceLimit} more
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3 pt-1">
          <CardActionButtons item={item} isSpotlight={isSpotlight} />

          {/* Bottom meta row */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
            <span
              className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-slate-500"
              title={place || "India"}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span className="truncate">{place || "India"}</span>
            </span>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openBusinessWhatsAppShare(item);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900 transition hover:bg-emerald-100"
                aria-label={`Share ${item.name} on WhatsApp`}
              >
                <Share2 className="h-3 w-3" />
                <span>Share</span>
              </button>
              <Link
                href={`/businesses/${item.slug}`}
                className="inline-flex items-center gap-1 font-extrabold text-emerald-900 hover:underline"
              >
                <span>Details</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function CategoryLocationView({
  kind,
  slug,
  item,
  parent,
  childrenList = [],
  businesses = [],
  places = [],
  totalBusinesses = 0,
  pagination = null,
  page = 1,
  onPageChange = null,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const isCategory = kind === "categories";
  const isLocation = kind === "locations";
  const title = item?.name || (isCategory ? "Category" : "Location");

  const regionLabel = isLocation
    ? item?.address?.district &&
      item.address.district.toLowerCase() !== item?.name?.toLowerCase()
      ? `${item.address.district} District${item?.address?.state ? `, ${item.address.state}` : ""}`
      : item?.address?.state || "India"
    : "All India";

  const heroDescription =
    item?.description?.trim() ||
    (isLocation
      ? `Explore verified local businesses, trusted shops, commercial services, and popular places in ${title}, ${regionLabel} with direct Call and WhatsApp access.`
      : `Discover verified ${title} businesses, authorized dealers, repairs, specialists, and local service providers across India with direct contact and zero middleman fees.`);

  const filteredBusinesses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return businesses;
    return businesses.filter((b) => {
      const haystack = [
        b.name,
        b.tagline,
        b.description,
        b.location?.name,
        b.address?.area,
        b.address?.city,
        ...(Array.isArray(b.services) ? b.services : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [businesses, searchQuery]);

  const placeNoun = totalBusinesses === 1 ? "Verified Business" : "Verified Businesses";
  const isSingleSpotlight = !searchQuery.trim() && filteredBusinesses.length === 1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f6f8f5] via-white to-[#f6f8f5]">
      {/* Breadcrumb Bar */}
      <nav
        className="border-b border-slate-200/80 bg-white/85 backdrop-blur-sm"
        aria-label="Breadcrumb"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-xs text-slate-500 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 transition hover:text-emerald-800"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            href={isCategory ? "/categories" : "/locations"}
            className="font-semibold text-slate-600 transition hover:text-emerald-800"
          >
            {isCategory ? "Categories" : "Locations"}
          </Link>
          {parent && isCategory && (
            <>
              <span className="text-slate-300">/</span>
              <Link
                href={`/categories/${parent.slug}`}
                className="font-semibold text-slate-600 transition hover:text-emerald-800"
              >
                {parent.name}
              </Link>
            </>
          )}
          <span className="text-slate-300">/</span>
          <span className="font-bold text-slate-900">{title}</span>
        </div>
      </nav>

      {/* Unified Compact Hero */}
      <header className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[68rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-200/45 via-amber-100/45 to-lime-200/40 blur-3xl opacity-60"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3.5">
              {/* Eyebrow pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  <span>{isCategory ? "Directory Category" : item?.type || "Local Hub"}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700">
                  <MapPin className="h-3 w-3 text-emerald-700" />
                  <span>{regionLabel}</span>
                </span>
                {parent && isCategory && (
                  <Link
                    href={`/categories/${parent.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-900"
                  >
                    <span>Part of {parent.name}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                )}
              </div>

              {/* H1 */}
              <div className="flex items-center gap-3.5">
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#10261b] text-[#d8ed91] shadow-sm sm:flex">
                  {isCategory ? <FolderOpen className="h-6 w-6" /> : <Store className="h-6 w-6" />}
                </div>
                <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                  {title}
                </h1>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {heroDescription}
              </p>

              {/* Compact Trust & Stat Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-xs font-extrabold text-emerald-950">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  <span>
                    {totalBusinesses} {placeNoun}
                  </span>
                </span>
                {childrenList.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                    <span>
                      {childrenList.length}{" "}
                      {childrenList.length === 1 ? "Subcategory" : "Subcategories"}
                    </span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Direct Call &amp; WhatsApp · 0% Commission</span>
                </span>
              </div>
            </div>

            {/* Clean Equal-Height Hero Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center lg:shrink-0">
              <Link
                href={
                  isCategory
                    ? `/add-business?category=${encodeURIComponent(slug)}`
                    : `/add-business?location=${encodeURIComponent(slug)}`
                }
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#10261b] px-4 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#193b2a] sm:text-sm"
              >
                <Plus className="h-4 w-4 text-[#d8ed91]" />
                <span>List Your Business</span>
              </Link>
              <Link
                href={isCategory ? "/categories" : "/locations"}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 sm:text-sm"
              >
                <span>{isCategory ? "All Categories" : "All Locations"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {/* Subcategories Section (when present) */}
        {childrenList.length > 0 && (
          <section aria-label="Subcategories">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                  Keep Exploring
                </span>
                <h2 className="mt-1 text-xl font-black text-slate-950 sm:text-2xl">
                  {isCategory ? `${title} Subcategories` : "Nearby Areas"}
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {childrenList.map((child) => (
                <Link
                  key={child._id}
                  href={`/${kind}/${child.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                      <FolderOpen className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-black text-slate-900 group-hover:text-emerald-800">
                        {child.name}
                      </strong>
                      <p className="truncate text-xs text-slate-500">
                        {child.description || `Explore ${child.name.toLowerCase()} listings`}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-emerald-700" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Regional Area Guide Card (Locations only) */}
        {isLocation && (
          <LocationAreaGuideCard
            slug={slug}
            title={title}
            customGuide={item?.guide}
            places={places}
          />
        )}

        {/* Directory Listings Section */}
        <section id="places-section" className="scroll-mt-20 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                The Local Directory
              </span>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                {isCategory ? `Verified Businesses in ${title}` : `Businesses in ${title}`}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {isLocation
                  ? `Direct phone, WhatsApp, and storefront profiles for verified businesses in ${title}.`
                  : `Reach verified ${title} businesses directly by phone, WhatsApp, or store visit across India.`}
              </p>
            </div>

            {/* Quick filter when 2+ items */}
            <div className="flex flex-wrap items-center gap-2.5">
              {businesses.length >= 2 && (
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Filter ${title}...`}
                    aria-label={`Filter listings in ${title}`}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-xs font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear filter"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
              {totalBusinesses > 0 && (
                <span className="inline-flex h-10 items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-extrabold text-emerald-950">
                  Showing {filteredBusinesses.length} of {totalBusinesses}{" "}
                  {totalBusinesses === 1 ? "listing" : "listings"}
                </span>
              )}
            </div>
          </div>

          {businesses.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                <Store className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-xl font-black text-slate-950">
                No listings in &ldquo;{title}&rdquo; yet
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
                Be the first local provider in {title} to get listed on GaavConnect and connect directly with customers searching on Google.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={
                    isCategory
                      ? `/add-business?category=${encodeURIComponent(slug)}`
                      : `/add-business?location=${encodeURIComponent(slug)}`
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#10261b] px-5 text-xs font-extrabold text-white shadow-sm hover:bg-[#193b2a]"
                >
                  <Plus className="h-4 w-4 text-[#d8ed91]" />
                  <span>Add Your Business in {title}</span>
                </Link>
                <Link
                  href="/businesses"
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  <span>Browse All Businesses</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : filteredBusinesses.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-bold text-slate-800">
                No businesses matched &ldquo;{searchQuery}&rdquo; in {title}.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-3 inline-flex h-9 items-center rounded-lg bg-[#10261b] px-4 text-xs font-bold text-white"
              >
                Show all listings
              </button>
            </div>
          ) : isSingleSpotlight ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-8">
                <BusinessDirectoryCard item={filteredBusinesses[0]} isSpotlight />
              </div>

              {/* Clean Partner Card fills the 4 remaining columns cleanly */}
              <aside className="lg:col-span-4 flex flex-col justify-between rounded-3xl border border-[#d8ed91]/25 bg-gradient-to-br from-[#10261b] via-[#1c3d2e] to-[#0f241a] p-6 text-white shadow-lg">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#d8ed91]">
                    <Sparkles className="h-3 w-3" />
                    <span>Grow in {title}</span>
                  </span>
                  <h3 className="text-xl font-black tracking-tight text-white">
                    Offer {title} in Your City?
                  </h3>
                  <p className="text-xs leading-relaxed text-emerald-100/85">
                    Feature your shop or service company here and get direct phone &amp; WhatsApp leads with zero commission.
                  </p>
                  <ul className="space-y-2 pt-1 text-xs font-medium text-emerald-50/90">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91]" />
                      <span>Google-indexed business storefront &amp; QR card</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91]" />
                      <span>Direct Call &amp; WhatsApp inquiry buttons</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91]" />
                      <span>Plans starting at ₹699 / year</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <Link
                    href={
                      isCategory
                        ? `/add-business?category=${encodeURIComponent(slug)}`
                        : `/add-business?location=${encodeURIComponent(slug)}`
                    }
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#d8ed91] px-4 text-xs font-black text-[#10261b] shadow-sm transition hover:bg-[#e5f5ad]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>List Your Business Here</span>
                  </Link>
                </div>
              </aside>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                filteredBusinesses.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {filteredBusinesses.map((b) => (
                <BusinessDirectoryCard key={b._id} item={b} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && onPageChange && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-45"
              >
                ← Previous
              </button>
              <span className="text-xs font-bold text-slate-600">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => onPageChange(page + 1)}
                className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-45"
              >
                Next →
              </button>
            </div>
          )}
        </section>

        {/* Quick Related Discovery Strip */}
        <section
          aria-label="Popular Directory Categories"
          className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">
                Explore More Verified Categories
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Discover local businesses, stays, services, and verified properties across India.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Tours & Travels", href: "/categories/tours-travels" },
                { label: "Restaurants & Dhabas", href: "/categories/restaurants-dhabas" },
                { label: "Land & Real Estate", href: "/categories/real-estate-property" },
                { label: "All Categories", href: "/categories" },
                { label: "All Businesses", href: "/businesses" },
              ]
                .filter((entry) => entry.href !== `/categories/${slug}`)
                .map((entry) => (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-950"
                  >
                    <span>{entry.label}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
