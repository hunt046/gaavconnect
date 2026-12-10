"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { formatTime12 } from "@/components/opening-hours-picker";
import { openBusinessWhatsAppShare, copyBusinessShareText, getBusinessWhatsAppUrl } from "@/lib/business/whatsapp-share";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import { getBusinessFaqs } from "@/lib/seo/business-faqs";
import { ClaimVerifyBusinessCard, ClaimVerifyModal } from "@/components/claim-verify-modal";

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

function getTodayDayKey() {
  const map = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  return map[new Date().getDay()];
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
    /^whatsapp[\s_-]?image|^img[\s_-]?\d|^\d+[\s_-]\d+|^screenshot|^untitled|^image[\s_-]?\d|^post$|^logo$|^footwear-cropped$/i.test(alt.trim())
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

  const isPaidMember = item?.membership?.status === "paid" || Boolean(verifiedOverride);
  const isFeaturedListing = Boolean(item?.isFeatured || verifiedOverride?.planCode === "featured_annual");
  const viewsCount =
    Number(item?.metrics?.lifetimeViews || 0) + Number(item?.metrics?.baselineViewsOffset || 0);

  const locationLabel = item?.location?.name || "Nashik";

  // Consolidate all photos: cover image + gallery images
  // Separate Cover Photo and Gallery Photos
  const coverPhoto = item?.coverImage?.url
    ? {
        url: toDomainImageUrl(item.coverImage.url),
        alt: getCleanImageAlt(item.coverImage.alt, `${title} - Storefront & Premises in ${locationLabel}, Nashik`),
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

  // Cover image displayed on top banner:
  const displayCover = coverPhoto || (galleryPhotos.length > 0 ? galleryPhotos[0] : null);
  // Gallery images displayed in sidebar (next to Operating Hours):
  const displayGallery = coverPhoto ? galleryPhotos : galleryPhotos.slice(1);

  const logoPhoto = item?.logo?.url
    ? {
        url: toDomainImageUrl(item.logo.url),
        alt: getCleanImageAlt(item.logo.alt, `${title} - Official Verified Logo`),
        isLogo: true,
      }
    : null;

  // All photos for lightbox viewing (cover, gallery, and logo)
  const allPhotos = [];
  if (displayCover) allPhotos.push(displayCover);
  displayGallery.forEach((p) => allPhotos.push(p));
  if (logoPhoto && !allPhotos.some((p) => p.url === logoPhoto.url)) {
    allPhotos.push(logoPhoto);
  }

  // Keyboard navigation for photo lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1));
      }
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, allPhotos.length]);

  // Track photo gallery open analytics
  useEffect(() => {
    if (lightboxIndex !== null && typeof window !== "undefined") {
      const bizSlug = item?.slug || (window.location.pathname.startsWith("/businesses/") ? window.location.pathname.split("/")[2] : "");
      window.dispatchEvent(
        new CustomEvent("gaavconnect:analytics", {
          detail: {
            eventType: "gallery_open",
            entitySlug: bizSlug,
            metadata: {
              photoIndex: lightboxIndex,
              actionLabel: "Photo Lightbox View",
            },
          },
        })
      );
    }
  }, [lightboxIndex, item?.slug]);

  const formattedAddress = [
    item.address?.line1,
    item.address?.line2,
    item.address?.area,
    item.address?.city,
    item.address?.state,
    item.address?.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  // Prefer the business's own Google Maps link if present (opens exact place)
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

  const todayKey = getTodayDayKey();
  const todayPeriods = item.openingHours?.weekly?.[todayKey] || [];
  const todayHoursSummary =
    todayPeriods.length > 0
      ? todayPeriods.map(formatPeriod).join(", ")
      : (hasWeeklyHours(item.openingHours?.weekly) ? "Closed Today" : null);

  return (
    <div className="biz-detail-container">
      {/* 1. Breadcrumbs Bar */}
      <nav className="biz-breadcrumb-wrapper" aria-label="Breadcrumb">
        <div className="biz-breadcrumb-inner">
          <Link href="/" className="crumb-link">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Home</span>
          </Link>
          <span className="crumb-sep" aria-hidden="true">/</span>
          <Link href="/businesses" className="crumb-link">
            Businesses
          </Link>
          {item.location?.name && (
            <>
              <span className="crumb-sep" aria-hidden="true">/</span>
              <Link href={`/locations/${item.location.slug}`} className="crumb-link">
                {item.location.name}
              </Link>
            </>
          )}
          <span className="crumb-sep" aria-hidden="true">/</span>
          <span className="crumb-current" aria-current="page">{title}</span>
        </div>
      </nav>

      {/* 2. Business Header & Highlights */}
      <header className="biz-header-wrapper">
        <div className="biz-header-inner">
          <div className="biz-header-eyebrow-row">
            <span className="biz-pill-badge biz-type-badge">
              <span className="pill-dot" />
              <span>{item.businessType ? item.businessType.replace(/_/g, " ").toUpperCase() : "LOCAL BUSINESS"}</span>
            </span>
            {isPaidMember ? (
              <span className="biz-pill-badge biz-verified-badge" title={`${title} is a Verified Paid Partner on GaavConnect`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Verified Partner · GaavConnect</span>
              </span>
            ) : (
              <>
                <span className="biz-pill-badge biz-verified-badge" title={`${title} is listed on GaavConnect`}>
                  <span>Listed on GaavConnect</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setClaimPlanCode("verified_annual");
                    setClaimOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-950 transition cursor-pointer shadow-2xs"
                >
                  <span>🏢 Business Owner? Verify (₹699/yr) ↗</span>
                </button>
              </>
            )}
            {isFeaturedListing && (
              <span className="biz-pill-badge biz-sponsored-badge">
                <span className="sponsored-sparkle">✦</span>
                <span>{item.sponsoredBadge || "Featured Spotlight"}</span>
              </span>
            )}
            {!isFeaturedListing && item.isSponsored && (
              <span className="biz-pill-badge biz-sponsored-badge">
                <span className="sponsored-sparkle">✦</span>
                <span>{item.sponsoredBadge || "Featured Stay"}</span>
              </span>
            )}
          </div>

          <div className="biz-title-row">
            {item.logo?.url && (
              <div
                className="biz-brand-logo-frame"
                title={`${title} - Official Brand Logo (Click to view full size)`}
                onClick={() => {
                  const lIdx = allPhotos.findIndex((p) => p.url === toDomainImageUrl(item.logo.url));
                  if (lIdx !== -1) setLightboxIndex(lIdx);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    const lIdx = allPhotos.findIndex((p) => p.url === toDomainImageUrl(item.logo.url));
                    if (lIdx !== -1) setLightboxIndex(lIdx);
                  }
                }}
              >
                <img
                  src={toDomainImageUrl(item.logo.url)}
                  alt={getCleanImageAlt(item.logo.alt, `${title} - Official Verified Logo`)}
                  className="biz-brand-logo-img"
                  loading="eager"
                  decoding="async"
                  width="96"
                  height="96"
                />
                <span className="biz-logo-zoom-hint" aria-hidden="true" title="View Full Logo">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    <line x1="11" y1="8" x2="11" y2="14" />
                    <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
                </span>
              </div>
            )}
            <div className="biz-title-text-group">
              <h1 className="biz-main-title">{title}</h1>
              {item.tagline && <p className="biz-main-tagline">{item.tagline}</p>}
            </div>
          </div>

          {/* Prominent Emerald Location Chip + Meta Badges */}
          <div className="biz-meta-chips-row">
            {item.location?.name && (
              <Link href={`/locations/${item.location.slug}`} className="biz-hero-location-chip" title={`Browse all places in ${item.location.name}`}>
                <span className="biz-loc-pin-icon" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <span className="biz-loc-name">{item.location.name}</span>
                <span className="biz-loc-district">· Nashik District</span>
              </Link>
            )}

            {item.category?.name && (
              <Link href={`/categories/${item.category.slug}`} className="biz-meta-chip link-chip" title={`Explore category: ${item.category.name}`}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                </svg>
                <span>{item.category.name}</span>
              </Link>
            )}

            {item.priceRange && item.priceRange !== "not_applicable" && (
              <span className="biz-meta-chip price-chip">
                <span>
                  {item.priceRange === "budget" ? "₹ Budget Friendly" : item.priceRange === "moderate" ? "₹₹ Moderate" : item.priceRange === "premium" ? "₹₹₹ Premium" : "₹₹₹₹ Luxury"}
                </span>
              </span>
            )}

            {item.establishedYear && (
              <span className="biz-meta-chip">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Est. {item.establishedYear}</span>
              </span>
            )}

            {todayHoursSummary && (
              <span className="biz-meta-chip" title="Today's operating hours">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Today: {todayHoursSummary}</span>
              </span>
            )}

            <span className="biz-meta-chip active-chip">
              <span className="status-live-dot" />
              <span>Directory Active</span>
            </span>
          </div>

          {/* Quick Action Buttons Toolbar */}
          <div className="biz-actions-toolbar">
            {item.contact?.phone && (
              <a
                className="biz-action-btn call"
                href={`tel:${item.contact.phone.replace(/[^+\d]/g, "")}`}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>Call: {item.contact.phone}</span>
              </a>
            )}

            {item.contact?.whatsapp && (
              <a
                className="biz-action-btn whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
                aria-label={`Chat with ${title} on WhatsApp`}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>WhatsApp</span>
              </a>
            )}

            {item.contact?.website && !isGoogleMapsUrl(item.contact.website) && (
              <a
                className="biz-action-btn secondary"
                target="_blank"
                rel="noreferrer"
                href={item.contact.website}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" x2="22" y1="12" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>Website ↗</span>
              </a>
            )}

            {/* 1-Tap WhatsApp Share Button */}
            <button
              type="button"
              className="biz-action-btn share-wa"
              onClick={() => openBusinessWhatsAppShare(item)}
              title="Share verified card on WhatsApp Status or Chats"
              aria-label={`Share ${title} on WhatsApp`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>Share to WhatsApp</span>
            </button>

            <button
              type="button"
              className="biz-action-btn secondary share"
              onClick={() => {
                if (typeof window !== "undefined") {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                    setCopiedShare(true);
                    setTimeout(() => setCopiedShare(false), 2200);
                  } else if (navigator.share) {
                    navigator.share({ title, url: window.location.href }).catch(() => {});
                  }
                }
              }}
              title="Copy Profile URL"
              aria-label="Copy Profile URL"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
                <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
              </svg>
              <span>{copiedShare ? "Link Copied!" : "Copy Link"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Single Cover Image Banner (Full Width on Top) */}
      {displayCover && (
        <section className="biz-photo-gallery-section" aria-label="Cover Photo">
          <div className="biz-photo-gallery-inner">
            <div
              className="biz-photo-single"
              onClick={() => setLightboxIndex(0)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setLightboxIndex(0);
              }}
              title="Click to view full cover photo"
            >
              <div
                className="biz-photo-single-backdrop"
                style={{ backgroundImage: `url(${displayCover.url})` }}
                aria-hidden="true"
              />
              <img
                src={displayCover.url}
                alt={displayCover.alt}
                className="biz-photo-single-img"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                width="1200"
                height="675"
              />
              <div className="biz-photo-expand-badge">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
                <span>View Full Photo</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Sponsored Offer Card (if applicable) */}
      {item.isSponsored && item.sponsoredTagline && (
        <section className="biz-sponsored-offer-card">
          <div className="biz-sponsored-inner">
            <div className="biz-sponsored-badge-row">
              <span className="biz-sponsored-pill">
                <span className="biz-sparkle-icon">✨</span>
                <span>SPECIAL SPONSORED PROMOTION</span>
              </span>
              <span className="biz-verified-promo-pill">Verified Directory Partner</span>
            </div>
            <p className="biz-sponsored-message">{item.sponsoredTagline}</p>
          </div>
        </section>
      )}

      {/* 5. Main Content Grid (Two Columns: Left Details + Right Sticky Sidebar) */}
      <section className="biz-content-layout">
        <div className="biz-main-panel">
          {/* About / Good to know */}
          <article className="biz-card-box">
            <span className="biz-section-eyebrow">A LITTLE MORE ABOUT THEM</span>
            <h2 className="biz-section-title">About {title}</h2>
            <p className="biz-desc-body">{description}</p>

            {/* Amenities & Facilities */}
            {item.amenities?.length > 0 && (
              <div className="biz-sub-section">
                <h3 className="biz-sub-heading">Amenities & Facilities</h3>
                <div className="biz-amenities-wrap">
                  {item.amenities.map((amenity, i) => (
                    <span key={i} className="biz-amenity-pill">
                      <span className="biz-check-icon">✓</span>
                      <span>{amenity}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Services & Specialties */}
            {item.services?.length > 0 && (
              <div className="biz-sub-section">
                <h3 className="biz-sub-heading">Services & Specialties</h3>
                <div className="biz-services-tags">
                  {item.services.map((s, i) => (
                    <span key={i} className="biz-service-tag">
                      {typeof s === "string" ? s : s.name || s.title || "Service"}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* PHYSICAL LOCATION & DIRECTIONS (THE PROMINENT EMERALD GREEN SHOWCASE CARD) */}
          {item.address && (
            <article className="biz-emerald-location-card">
              <div className="biz-emerald-loc-header">
                <div className="biz-emerald-loc-title-wrap">
                  <div className="biz-emerald-loc-icon-bubble">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div>
                    <span className="biz-emerald-loc-eyebrow">PHYSICAL LOCATION & DIRECTIONS</span>
                    <h3 className="biz-emerald-loc-heading">
                      {item.location?.name ? `${item.location.name}, Nashik District` : "Physical Address"}
                    </h3>
                  </div>
                </div>
                <span className="biz-emerald-verified-chip">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Verified Location</span>
                </span>
              </div>

              <div className="biz-emerald-loc-body">
                <p className="biz-emerald-address-text">{formattedAddress}</p>

                {Number.isFinite(item.coordinates?.latitude) && Number.isFinite(item.coordinates?.longitude) && (
                  <div className="biz-emerald-coords-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <path d="m4.93 4.93 4.24 4.24" />
                      <path d="m14.83 9.17 4.24-4.24" />
                      <path d="m14.83 14.83 4.24 4.24" />
                      <path d="m9.17 14.83-4.24 4.24" />
                    </svg>
                    <span>GPS Coordinates: {item.coordinates.latitude.toFixed(4)}° N, {item.coordinates.longitude.toFixed(4)}° E</span>
                  </div>
                )}
              </div>

              <div className="biz-emerald-loc-actions">
                <a
                  className="biz-emerald-directions-btn"
                  target="_blank"
                  rel="noreferrer"
                  href={googleMapsUrl}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polygon points="3 11 22 2 13 21 11 13 3 11" />
                  </svg>
                  <span>Get Driving Directions on Google Maps ↗</span>
                </a>

                <button
                  type="button"
                  className="biz-emerald-copy-btn"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(formattedAddress);
                      setCopiedAddress(true);
                      setTimeout(() => setCopiedAddress(false), 2200);
                    }
                  }}
                >
                  {copiedAddress ? (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Address Copied!</span>
                    </>
                  ) : (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                      </svg>
                      <span>Copy Full Address</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          )}

          {/* Operating Hours Timetable */}
          {(hasWeeklyHours(item.openingHours?.weekly) || item.openingHours?.notes) && (
            <article className="biz-card-box">
              <div className="biz-hours-header">
                <div>
                  <span className="biz-section-eyebrow">SCHEDULE & AVAILABILITY</span>
                  <h3 className="biz-section-title" style={{ marginBottom: "4px" }}>Operating Hours</h3>
                </div>
                <span className="biz-hours-tz-badge">{item.openingHours?.timezone || "Asia/Kolkata"}</span>
              </div>

              {hasWeeklyHours(item.openingHours?.weekly) && (
                <div className="biz-hours-timetable">
                  {WEEK_DAYS.map(([dayKey, dayLabel]) => {
                    const periods = item.openingHours?.weekly?.[dayKey] || [];
                    const isToday = todayKey === dayKey;
                    const hoursText =
                      periods.length > 0
                        ? periods.map(formatPeriod).join(", ")
                        : "Closed";
                    return (
                      <div
                        key={dayKey}
                        className={`biz-hours-row ${isToday ? "today-row" : ""}`}
                      >
                        <span className="biz-hours-day">
                          {isToday && <span className="biz-hours-live-dot" />}
                          <span>{dayLabel}</span>
                          {isToday && <span className="today-badge">(Today)</span>}
                        </span>
                        <span className={`biz-hours-time ${hoursText === "Closed" ? "closed" : ""}`}>
                          {hoursText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {item.openingHours?.notes && (
                <p className="biz-hours-notes">
                  ℹ️ {item.openingHours.notes}
                </p>
              )}
            </article>
          )}

          {/* Payment Modes, Languages, Service Areas */}
          {(item.paymentMethods?.length > 0 || item.languages?.length > 0 || item.serviceAreas?.length > 0) && (
            <article className="biz-card-box">
              <span className="biz-section-eyebrow">ADDITIONAL DETAILS</span>
              <h3 className="biz-section-title">Modes & Languages</h3>

              <div className="biz-extra-details-grid">
                {item.paymentMethods?.length > 0 && (
                  <div>
                    <h4 className="biz-extra-label">Accepted Payments</h4>
                    <div className="biz-extra-chips">
                      {item.paymentMethods.map((pm, i) => (
                        <span key={i} className="biz-extra-chip">
                          💳 {pm}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {item.languages?.length > 0 && (
                  <div>
                    <h4 className="biz-extra-label">Languages Spoken</h4>
                    <div className="biz-extra-chips">
                      {item.languages.map((l, i) => (
                        <span key={i} className="biz-extra-chip">
                          🗣️ {l}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {item.serviceAreas?.length > 0 && (
                <div style={{ marginTop: "20px", borderTop: "1px solid #f3f4f6", paddingTop: "16px" }}>
                  <h4 className="biz-extra-label">Service Coverage Areas</h4>
                  <p style={{ color: "#4b5563", fontSize: "14px", margin: "4px 0 0" }}>
                    Serving customers across {item.serviceAreas.join(", ")}.
                  </p>
                </div>
              )}
            </article>
          )}

          {/* Social Profiles */}
          {hasSocialLinks(item.socialLinks) && (
            <article className="biz-card-box">
              <span className="biz-section-eyebrow">STAY IN TOUCH</span>
              <h3 className="biz-section-title">Follow & Connect</h3>
              <div className="biz-social-links-wrap">
                {item.socialLinks?.instagram && (
                  <a
                    href={item.socialLinks.instagram.startsWith("http") ? item.socialLinks.instagram : `https://instagram.com/${item.socialLinks.instagram.replace(/^@/, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="biz-social-btn instagram"
                  >
                    <span>📸 Instagram</span>
                  </a>
                )}
                {item.socialLinks?.facebook && (
                  <a
                    href={item.socialLinks.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="biz-social-btn facebook"
                  >
                    <span>📘 Facebook</span>
                  </a>
                )}
                {item.socialLinks?.youtube && (
                  <a
                    href={item.socialLinks.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="biz-social-btn youtube"
                  >
                    <span>▶️ YouTube</span>
                  </a>
                )}
                {item.socialLinks?.x && (
                  <a
                    href={item.socialLinks.x}
                    target="_blank"
                    rel="noreferrer"
                    className="biz-social-btn twitter"
                  >
                    <span>𝕏 Twitter</span>
                  </a>
                )}
                {item.socialLinks?.linkedin && (
                  <a
                    href={item.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="biz-social-btn linkedin"
                  >
                    <span>💼 LinkedIn</span>
                  </a>
                )}
              </div>
            </article>
          )}

          {/* Frequently Asked Questions (SEO & Rich Results Q&A) */}
          <article className="biz-card-box biz-faq-box">
            <span className="biz-section-eyebrow">FREQUENTLY ASKED QUESTIONS</span>
            <h3 className="biz-section-title">FAQs about {title}</h3>

            <div className="biz-faq-list">
              {getBusinessFaqs(item).map((faq, fIdx) => (
                <details key={fIdx} className="biz-faq-item" open={fIdx === 0}>
                  <summary className="biz-faq-question">
                    <span>{faq.question}</span>
                    <span className="biz-faq-arrow" aria-hidden="true">▼</span>
                  </summary>
                  <div className="biz-faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </article>
        </div>

        {/* Right Sticky Sidebar: Quick Actions & Contact */}
        <aside className="biz-sidebar-sticky">
          <div className="biz-contact-card">
            <span className="biz-section-eyebrow">MAKE A CONNECTION</span>
            <h3 className="biz-contact-heading">Ready to reach out?</h3>
            <p className="biz-contact-desc">
              Contact the business directly to confirm services, reservations, and timings.
            </p>

            <div className="biz-contact-links-list">
              {item.contact?.phone && (
                <a
                  href={`tel:${item.contact.phone.replace(/[^+\d]/g, "")}`}
                  className="biz-contact-row primary-phone"
                >
                  <span className="biz-contact-icon">📞</span>
                  <div className="biz-contact-info">
                    <span className="biz-contact-label">Call Business</span>
                    <span className="biz-contact-val">{item.contact.phone}</span>
                  </div>
                </a>
              )}

              {item.contact?.alternatePhone && (
                <a
                  href={`tel:${item.contact.alternatePhone.replace(/[^+\d]/g, "")}`}
                  className="biz-contact-row"
                >
                  <span className="biz-contact-icon">📱</span>
                  <div className="biz-contact-info">
                    <span className="biz-contact-label">Alternate Phone</span>
                    <span className="biz-contact-val">{item.contact.alternatePhone}</span>
                  </div>
                </a>
              )}

              {item.contact?.whatsapp && (
                <a
                  href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="biz-contact-row whatsapp"
                >
                  <span className="biz-contact-icon">💬</span>
                  <div className="biz-contact-info">
                    <span className="biz-contact-label">Chat on WhatsApp</span>
                    <span className="biz-contact-val">{item.contact.whatsapp}</span>
                  </div>
                </a>
              )}

              {item.contact?.email && (
                <a
                  href={`mailto:${item.contact.email}`}
                  className="biz-contact-row"
                >
                  <span className="biz-contact-icon">✉️</span>
                  <div className="biz-contact-info">
                    <span className="biz-contact-label">Email</span>
                    <span className="biz-contact-val">{item.contact.email}</span>
                  </div>
                </a>
              )}

              {item.contact?.website && (
                <a
                  href={item.contact.website}
                  target="_blank"
                  rel="noreferrer"
                  className={`biz-contact-row ${isGoogleMapsUrl(item.contact.website) ? "maps" : ""}`}
                >
                  <span className="biz-contact-icon">
                    {isGoogleMapsUrl(item.contact.website) ? "📍" : "🌐"}
                  </span>
                  <div className="biz-contact-info">
                    <span className="biz-contact-label">
                      {isGoogleMapsUrl(item.contact.website) ? "Google Maps Location" : "Official Website"}
                    </span>
                    <span className="biz-contact-val">
                      {isGoogleMapsUrl(item.contact.website) ? "Open in Google Maps ↗" : "Visit Website ↗"}
                    </span>
                  </div>
                </a>
              )}
            </div>

            {/* Address snippet */}
            {item.address?.city && (
              <div className="biz-sidebar-address-box">
                <span className="biz-sidebar-loc-pin">📍</span>
                <p className="biz-sidebar-loc-text">
                  {[item.address.line1, item.address.area, item.address.city, item.address.postalCode].filter(Boolean).join(", ")}
                </p>
              </div>
            )}

            <div className="biz-sidebar-footer-links">
              {item.location?.name && (
                <Link className="biz-sidebar-more-link" href={`/locations/${item.location.slug}`}>
                  Explore more in {item.location.name} →
                </Link>
              )}
              <Link className="biz-sidebar-more-link" href="/businesses">
                Browse all directory listings →
              </Link>
            </div>
          </div>

          {/* Digital Visiting Card / WhatsApp Share Box */}
          <div className="biz-sidebar-share-card">
            <div className="share-card-badge-row">
              <span className="share-card-tag">📱 DIGITAL BUSINESS CARD</span>
              <span className="share-card-subtag">WhatsApp Ready</span>
            </div>
            <h4 className="share-card-heading">Share on WhatsApp Status</h4>
            <p className="share-card-sub">
              Help friends and locals find {title} with verified phone, timings & directions.
            </p>

            <div className="share-card-actions">
              <button
                type="button"
                className="btn-wa-status-share"
                onClick={() => openBusinessWhatsAppShare(item)}
              >
                <span>💬 Share to WhatsApp / Status</span>
              </button>

              <button
                type="button"
                className="btn-copy-card-info"
                onClick={async () => {
                  const ok = await copyBusinessShareText(item);
                  if (ok) {
                    setCopiedCardText(true);
                    setTimeout(() => setCopiedCardText(false), 2200);
                  }
                }}
              >
                <span>{copiedCardText ? "✓ Card Summary Copied!" : "📋 Copy Full Card Info"}</span>
              </button>
            </div>
          </div>

          {/* Business Owner 1-Click Claim & Verify Conversion Card */}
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

          {/* Photo Gallery Showcase in Sidebar (next to Operating Hours) */}
          {displayGallery.length > 0 && (
            <div className="biz-sidebar-gallery-card">
              <div className="share-card-badge-row">
                <span className="share-card-tag">📸 STOREFRONT & GALLERY</span>
                <span className="share-card-subtag">
                  {displayGallery.length} {displayGallery.length === 1 ? "Photo" : "Photos"}
                </span>
              </div>
              <h4 className="share-card-heading">Photos & Premises</h4>
              <p className="share-card-sub">
                Shopfront, clinic boards, interior & setup. Tap any photo to view full size.
              </p>

              <div className={`biz-sidebar-gallery-grid count-${Math.min(displayGallery.length, 4)}`}>
                {displayGallery.map((photo, gIdx) => {
                  const actualIdx = displayCover ? gIdx + 1 : gIdx;
                  return (
                    <div
                      key={photo.url + gIdx}
                      className="biz-sidebar-gallery-thumb"
                      onClick={() => setLightboxIndex(actualIdx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") setLightboxIndex(actualIdx);
                      }}
                      title="Tap to view full photo"
                    >
                      <div
                        className="biz-sidebar-thumb-backdrop"
                        style={{ backgroundImage: `url(${photo.url})` }}
                        aria-hidden="true"
                      />
                      <img
                        src={photo.url}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        width="400"
                        height="300"
                      />
                      <div className="biz-sidebar-thumb-overlay">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                        </svg>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="btn-view-all-gallery"
                onClick={() => setLightboxIndex(displayCover ? 1 : 0)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
                <span>View Full Gallery ({displayGallery.length} Photos) ↗</span>
              </button>
            </div>
          )}
        </aside>
      </section>

      {/* 5.5 SEO Inter-Linking: Related Local Businesses */}
      {relatedBusinesses && relatedBusinesses.length > 0 && (
        <section className="biz-related-places-section" aria-label="Explore Related Businesses in Nashik District">
          <div className="biz-related-header">
            <div className="biz-related-badge">
              <span className="live-pulse-dot" aria-hidden="true" />
              <span>EXPLORE {item.location?.name?.toUpperCase() || "NASHIK DISTRICT"}</span>
            </div>
            <h3 className="biz-related-title">
              More Verified Businesses in {item.location?.name || "Nashik District"}
            </h3>
            <p className="biz-related-sub">
              Discover other verified local shops, agro suppliers, dhabas, and services around {item.name}.
            </p>
          </div>

          <div className="biz-related-cards-grid">
            {relatedBusinesses.map((rel) => (
              <article key={rel._id} className="biz-related-card">
                <Link href={`/businesses/${rel.slug}`} className="biz-related-card-link">
                  <div className="biz-related-card-top">
                    {rel.logo?.url ? (
                      <img src={toDomainImageUrl(rel.logo.url)} alt={rel.name} className="biz-related-card-logo" />
                    ) : (
                      <div className="biz-related-card-logo-fallback">
                        {(rel.name || "G").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="biz-related-card-meta">
                      <span className="biz-related-cat">{rel.category?.name || "Local Business"}</span>
                      <h4 className="biz-related-name">{rel.name}</h4>
                    </div>
                  </div>
                  <p className="biz-related-desc">
                    {rel.tagline || (rel.description ? rel.description.slice(0, 85) + "…" : `Verified service in ${rel.location?.name || "Nashik"}.`)}
                  </p>
                  <div className="biz-related-card-footer">
                    <span className="biz-related-loc">📍 {rel.location?.name || "Nashik"}</span>
                    <span className="biz-related-view-btn">View Details ↗</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 6. Fullscreen Lightbox Modal */}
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
              <span>Photo <strong>{lightboxIndex + 1}</strong> of {allPhotos.length}</span>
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
              ×
            </button>
          </div>

          <div className="biz-lightbox-main-stage" onClick={(e) => e.stopPropagation()}>
            {allPhotos.length > 1 && (
              <button
                className="biz-lightbox-nav prev"
                type="button"
                aria-label="Previous photo"
                onClick={() => setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1))}
              >
                ‹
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
                onClick={() => setLightboxIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0))}
              >
                ›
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
