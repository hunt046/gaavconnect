"use client";

import Link from "next/link";
import OpenStreetMapPlaceAutocomplete from "@/components/openstreetmap-place-autocomplete";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import EntryIntroSplash from "@/components/entry-intro-splash";
import { formatTime12 } from "@/components/opening-hours-picker";
import { openBusinessWhatsAppShare, getBusinessWhatsAppUrl } from "@/lib/business/whatsapp-share";
import { POPULAR_SEARCH_TAGS, HOMEPAGE_FAQS, isBrandQuery } from "@/lib/seo/keywords";
import { getCleanImageAlt } from "@/components/business-detail-view";
import { toDomainImageUrl } from "@/lib/cloudinary/url";
import { useCallback, useMemo, useState } from "react";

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

const TYPES = [
  { value: "", label: "All categories" },
  { value: "restaurant", label: "Food & dining" },
  { value: "hotel", label: "Hotels & stays" },
  { value: "retail", label: "Shopping" },
  { value: "healthcare", label: "Health & wellness" },
  { value: "professional_service", label: "Professional services" },
  { value: "tourism", label: "Tours & experiences" },
  { value: "attraction", label: "Places to visit" },
];

const GRADIENTS = [
  "linear-gradient(135deg, #1f4231 0%, #11281e 100%)",
  "linear-gradient(135deg, #2b4859 0%, #152631 100%)",
  "linear-gradient(135deg, #5c3e2e 0%, #321f14 100%)",
  "linear-gradient(135deg, #374637 0%, #1b261c 100%)",
  "linear-gradient(135deg, #443754 0%, #22182c 100%)",
  "linear-gradient(135deg, #2a4747 0%, #142828 100%)",
];

function HomeIcon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "eye":
      return (
        <svg {...common}>
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.8 2.4Z" />
        </svg>
      );
    case "star":
      return (
        <svg {...common} fill="currentColor">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "compass":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "store":
      return (
        <svg {...common}>
          <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
          <path d="M2 7h20" />
          <path d="M22 7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2" />
        </svg>
      );
    case "utensils":
      return (
        <svg {...common}>
          <path d="M18 2v20M21 15V2a3 3 0 0 0-3 3v5a3 3 0 0 0 3 5ZM3 2v7c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2V2M6 11v11" />
        </svg>
      );
    case "hotel":
    case "bed":
      return (
        <svg {...common}>
          <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9" />
        </svg>
      );
    case "shopping":
    case "retail":
    case "bag":
      return (
        <svg {...common}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "healthcare":
    case "activity":
      return (
        <svg {...common}>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="m12 8 4 4-4 4M8 12h8" />
        </svg>
      );
  }
}

function resolveCategoryIcon(iconName) {
  if (!iconName) return "compass";
  const lower = String(iconName).toLowerCase().trim();
  if (lower.includes("utensil") || lower.includes("food") || lower.includes("restaurant")) return "utensils";
  if (lower.includes("hotel") || lower.includes("stay") || lower.includes("bed")) return "bed";
  if (lower.includes("shop") || lower.includes("retail") || lower.includes("store")) return "shopping";
  if (lower.includes("health") || lower.includes("care") || lower.includes("medic")) return "healthcare";
  if (lower.includes("star") || lower.includes("feature")) return "star";
  return "compass";
}

function imageOf(item) {
  const raw = item?.coverImage?.url || item?.images?.[0]?.url || "";
  return toDomainImageUrl(raw);
}

function BusinessCard({ item, index }) {
  const image = imageOf(item);
  const location = [item.address?.area, item.address?.city, item.location?.name]
    .filter(Boolean)
    .filter((value, i, all) => all.indexOf(value) === i)
    .join(", ");
  const initial = (item.name || "G").charAt(0).toUpperCase();
  const fallbackGradient = GRADIENTS[index % GRADIENTS.length];

  const todayHours = getTodayHours(item.openingHours);

  const offerText = item.isSponsored && item.sponsoredTagline ? item.sponsoredTagline.trim() : null;
  const tagline = (item.tagline || "").trim();
  const description = (item.description || "").trim();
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

  const isDescDuplicate = offerText && rawDesc && (
    rawDesc.toLowerCase() === offerText.toLowerCase() ||
    rawDesc.toLowerCase().startsWith(offerText.toLowerCase().slice(0, 30)) ||
    offerText.toLowerCase().startsWith(rawDesc.toLowerCase().slice(0, 30))
  );
  const displayDesc = isDescDuplicate ? "" : rawDesc;

  return (
    <article className={`saas-business-card ${item.isSponsored ? "is-sponsored-card" : ""}`}>
      <Link
        href={`/businesses/${item.slug}`}
        className="saas-card-media"
        aria-label={`View details for ${item.name}`}
      >
        {image ? (
          <>
            <div
              className="saas-card-img-backdrop"
              style={{ backgroundImage: `url(${image})` }}
              aria-hidden="true"
            />
            <img
              src={image}
              alt={getCleanImageAlt(item.coverImage?.alt, `${item.name} in ${item.location?.name || "India"}`)}
              loading={index < 3 ? "eager" : "lazy"}
              className="saas-card-img"
            />
          </>
        ) : item.logo?.url ? (
          <div className="saas-card-logo-fallback">
            <div className="saas-card-logo-badge">
              <img
                src={toDomainImageUrl(item.logo.url)}
                alt={getCleanImageAlt(item.logo.alt, `${item.name} logo`)}
                className="saas-card-logo-center"
              />
            </div>
            <span className="art-watermark">
              <HomeIcon name="store" size={13} />
              <span>GAAVCONNECT VERIFIED</span>
            </span>
          </div>
        ) : (
          <div className="saas-card-art-fallback" style={{ background: fallbackGradient }}>
            <div className="art-pattern-grid" aria-hidden="true" />
            <div className="art-monogram-circle">
              <span>{initial}</span>
            </div>
            <span className="art-watermark">
              <HomeIcon name="store" size={13} />
              <span>GAAVCONNECT LOCAL</span>
            </span>
          </div>
        )}

        <div className="saas-card-badges-top">
          <span className="card-badge category-badge">
            {item.category?.name || "Local place"}
          </span>

          <div className="card-badges-right">
            {item.isSponsored ? (
              <span className="card-badge sponsored-badge" title="Promoted Sponsored Ad">
                <span className="sponsored-sparkle">✦</span>
                <span>{item.sponsoredBadge || "Sponsored"}</span>
              </span>
            ) : item.isFeatured ? (
              <span className="card-badge featured-badge" title="Featured local business">
                <HomeIcon name="star" size={12} />
                <span>Featured</span>
              </span>
            ) : item.verificationStatus === "verified" ? (
              <span className="card-badge verified-badge" title="Verified local listing">
                <HomeIcon name="check" size={12} />
                <span>Verified</span>
              </span>
            ) : null}
          </div>
        </div>

        <div className="saas-card-overlay" aria-hidden="true" />
      </Link>

      <div className="saas-card-body">
        {/* Clean Non-Wrapping Meta Chips */}
        <div className="saas-card-meta-chips">
          <span className="meta-chip type-chip">
            {item.businessType?.replace(/_/g, " ") || "business"}
          </span>
          {item.priceRange && item.priceRange !== "not_applicable" && (
            <span className="meta-chip price-chip">
              {item.priceRange === "budget" ? "₹ Budget" : item.priceRange === "moderate" ? "₹₹ Moderate" : item.priceRange === "premium" ? "₹₹₹ Premium" : "₹₹₹ Luxury"}
            </span>
          )}
          {todayHours && (
            <span className="meta-chip hours-chip" title="Today's operating hours">
              ⏰ {todayHours}
            </span>
          )}
        </div>

        <h3 className="saas-card-title">
          <Link href={`/businesses/${item.slug}`}>{item.name}</Link>
          {item.verificationStatus === "verified" && (
            <span className="title-verified-mark" title="Verified Business">
              <HomeIcon name="check" size={12} />
            </span>
          )}
        </h3>

        {offerText ? (
          <div className="sponsored-ad-offer-banner">
            <span className="offer-badge-icon">🏷️ SPECIAL OFFER</span>
            <p className="offer-badge-text">{offerText}</p>
          </div>
        ) : null}

        {displayDesc ? (
          <p className="saas-card-description">{displayDesc}</p>
        ) : (
          <p className="saas-card-description fallback-desc">
            {item.services && item.services.length > 0
              ? `Specialized in ${item.services.slice(0, 2).join(", ")} & more in ${location || "India"}.`
              : `Verified local business serving customers in ${location || "India"}.`}
          </p>
        )}

        {/* Services preview tags */}
        {Array.isArray(item.services) && item.services.length > 0 && (
          <div className="card-services-preview-row">
            {item.services.slice(0, 3).map((svc, i) => (
              <span className="card-service-chip" key={i}>
                {svc}
              </span>
            ))}
            {item.services.length > 3 && (
              <span className="card-service-chip more-chip">
                +{item.services.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Direct quick actions */}
        <div className="card-action-buttons-grid">
          {item.contact?.phone ? (
            <a
              href={`tel:${item.contact.phone}`}
              className="card-cta-btn cta-call"
              title={`Call ${item.name}`}
            >
              <HomeIcon name="phone" size={14} />
              <span>Call</span>
            </a>
          ) : item.contact?.whatsapp ? (
            <Link
              href={`/businesses/${item.slug}`}
              className="card-cta-btn cta-view-full cta-details-paired"
              title={`View details for ${item.name}`}
            >
              <span>Details</span>
              <HomeIcon name="arrow" size={13} />
            </Link>
          ) : null}

          {item.contact?.whatsapp ? (
            <a
              href={getBusinessWhatsAppUrl(item.contact.whatsapp, item.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="card-cta-btn cta-whatsapp"
              title={`WhatsApp ${item.name}`}
            >
              <span>💬 WhatsApp</span>
            </a>
          ) : item.contact?.phone ? (
            <Link
              href={`/businesses/${item.slug}`}
              className="card-cta-btn cta-view-full cta-details-paired"
              title={`View details for ${item.name}`}
            >
              <span>Details</span>
              <HomeIcon name="arrow" size={13} />
            </Link>
          ) : null}

          {!item.contact?.phone && !item.contact?.whatsapp && (
            <Link
              href={`/businesses/${item.slug}`}
              className="card-cta-btn cta-view-full"
              title={`View details for ${item.name}`}
            >
              <span>Explore Details</span>
              <HomeIcon name="arrow" size={13} />
            </Link>
          )}
        </div>

        <div className="saas-card-footer">
          <span className="saas-location-tag" title={location || "Local area"}>
            <HomeIcon name="pin" size={14} />
            <span>{location || "India"}</span>
          </span>

          <div className="card-footer-actions">
            <button
              type="button"
              className="card-wa-share-action"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openBusinessWhatsAppShare(item);
              }}
              title="Share on WhatsApp"
              aria-label={`Share ${item.name} on WhatsApp`}
            >
              <span className="share-icon-mini">💬</span>
              <span>Share</span>
            </button>

            <Link
              href={`/businesses/${item.slug}`}
              className="saas-details-action"
              aria-label={`Explore ${item.name}`}
            >
              <span>Details</span>
              <HomeIcon name="arrow" size={14} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function SectionHeading({ eyebrow, title, description, href, linkLabel = "Explore all" }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link href={href} className="text-link">
          {linkLabel}
          <HomeIcon name="arrow" size={17} />
        </Link>
      )}
    </div>
  );
}

export default function PublicHome({ initialData = null, platformMetrics = null }) {
  const metrics = useMemo(() => {
    return {
      lifetimeViews: platformMetrics?.lifetimeViews ?? 12500,
      lifetimeSearches: platformMetrics?.lifetimeSearches ?? 4200,
      lifetimeInquiries: platformMetrics?.lifetimeInquiries ?? 850,
      publishedBusinesses: platformMetrics?.publishedBusinesses || 150,
      isVisible: platformMetrics?.isVisible !== false,
    };
  }, [platformMetrics]);

  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [businessType, setBusinessType] = useState("");
  const [submitted, setSubmitted] = useState({ q: "", location: "", businessType: "" });
  const [businesses, setBusinesses] = useState(initialData?.businesses || []);
  const [categories, setCategories] = useState(initialData?.categories || []);
  const [pagination, setPagination] = useState(initialData?.pagination || null);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState("");

  const loadData = useCallback(
    async (filters = submitted) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ limit: "24" });
        if (filters.q) params.set("q", filters.q);
        if (filters.location) params.set("locationText", filters.location);
        if (filters.businessType) params.set("businessType", filters.businessType);

        const [businessResponse, categoryResponse] = await Promise.all([
          fetch(`/api/businesses?${params.toString()}`, { cache: "no-store" }),
          fetch("/api/categories?limit=12", { cache: "no-store" }),
        ]);

        const [businessData, categoryData] = await Promise.all([
          businessResponse.json(),
          categoryResponse.json(),
        ]);

        if (!businessResponse.ok || !businessData.success) {
          throw new Error(businessData.message || "We couldn't load listings right now.");
        }

        setBusinesses(businessData.items || []);
        setPagination(businessData.pagination || null);
        setCategories(categoryData.success ? categoryData.items || [] : []);

        if (filters.q && typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("gaavconnect:analytics", {
              detail: {
                eventType: "search",
                metadata: {
                  searchQuery: filters.q.trim(),
                  resultsCount: (businessData.items || []).length,
                  isZeroResult: (businessData.items || []).length === 0,
                  locationFilter: filters.location || "",
                },
              },
            })
          );
        }
      } catch (loadError) {
        setError(loadError.message || "Something went wrong while loading local discoveries.");
        setBusinesses([]);
      } finally {
        setLoading(false);
      }
    },
    [submitted]
  );

  const featuredCategories = useMemo(() => categories.slice(0, 6), [categories]);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  function handleSearch(event) {
    event.preventDefault();
    const rawQ = query.trim();
    // If user searched for the platform or typos ("gaavconnect", "gav connect", "गाव कनेक्ट", "gaaaavconnect"),
    // don't restrict to a strict matching query—show all published listings!
    const effectiveQ = isBrandQuery(rawQ) ? "" : rawQ;
    const next = {
      q: effectiveQ,
      location: selectedPlace?.searchText || location.trim(),
      businessType,
    };
    setSubmitted(next);
    loadData(next);
  }

  function clearFilters() {
    setQuery("");
    setLocation("");
    setSelectedPlace(null);
    setBusinessType("");
    const empty = { q: "", location: "", businessType: "" };
    setSubmitted(empty);
    loadData(empty);
  }

  return (
    <main className="site-shell">
      {/* Sahyadri Mist Entry Animation */}
      <EntryIntroSplash />

      {/* Top Announcement Bar */}
      <div className="announcement-bar">
        <span className="announcement-dot" />
        <span>Your neighbourhood, better discovered</span>
        <span className="announcement-separator">·</span>
        <span>Connecting India · From cities &amp; highways to every town</span>
        <span className="announcement-right">
          गाव कनेक्ट · Made for the places we call home <span aria-hidden="true">✦</span>
        </span>
      </div>

      <PublicNavbar activePath="/" />

      {/* Clean, Decent SaaS Hero Section */}
      <section className="home-hero-clean" id="discover">
        <div className="home-hero-inner">
          <div className="home-hero-badge">
            <span className="badge-glow-dot" />
            <span>GAAVCONNECT · गाव कनेक्ट · GAV CONNECT</span>
            <span className="badge-sep">·</span>
            <span>ALL-INDIA LOCAL DISCOVERY</span>
          </div>

          <h1 className="home-hero-heading">
            Discover Local Businesses Across India.
            <br />
            <em>Every City, Town &amp; Beyond.</em>
          </h1>

          <p className="home-hero-subtext">
            Explore verified local shops, highway dhabas, hotels, farmstays, electronics stores, healthcare, real estate, and essential everyday services across every city, town, and village in India on GaavConnect (गाव कनेक्ट / Gav Connect).
          </p>

          {/* Integrated Clean SaaS Search Bar */}
          <form className={`home-clean-search-bar ${loading ? "is-loading" : ""}`} onSubmit={handleSearch} role="search">
            {loading && <div className="saas-search-widget-loader" aria-hidden="true" />}
            <div className="clean-search-field field-what">
              <span className={`clean-field-icon ${loading ? "is-searching" : ""}`} aria-hidden="true">
                {loading ? <span className="saas-search-spinner" /> : <HomeIcon name="search" size={18} />}
              </span>
              <div className="clean-field-input-wrap">
                <label htmlFor="home-clean-query">WHAT ARE YOU LOOKING FOR?</label>
                <input
                  id="home-clean-query"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Coffee, stays, a great mechanic…"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="clean-search-divider" aria-hidden="true" />

            <div className="clean-search-field field-where">
              <span className="clean-field-icon" aria-hidden="true">
                <HomeIcon name="pin" size={18} />
              </span>
              <div className="clean-field-input-wrap">
                <OpenStreetMapPlaceAutocomplete
                  inputId="home-clean-location"
                  label="AROUND WHERE?"
                  value={location}
                  onChange={(value) => {
                    setLocation(value);
                    setSelectedPlace(null);
                  }}
                  onSelect={(place) =>
                    setSelectedPlace(
                      place
                        ? {
                            ...place,
                            searchText:
                              place.searchText ||
                              place.name ||
                              place.address?.city ||
                              place.address?.area ||
                              place.address?.district ||
                              place.description,
                          }
                        : null
                    )
                  }
                  placeholder="Search any city, town or village across India (e.g. Delhi, Pune, Nashik)"
                />
              </div>
            </div>

            <div className="clean-search-divider" aria-hidden="true" />

            <div className="clean-search-field field-cat">
              <span className="clean-field-icon" aria-hidden="true">
                <HomeIcon name="compass" size={18} />
              </span>
              <div className="clean-field-input-wrap">
                <label htmlFor="home-clean-category">CATEGORY</label>
                <select
                  id="home-clean-category"
                  value={businessType}
                  onChange={(event) => setBusinessType(event.target.value)}
                >
                  {TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button className="clean-search-submit" type="submit" aria-label="Search local places" disabled={loading}>
              {loading ? (
                <>
                  <span className="saas-btn-spinner" />
                  <span className="clean-submit-desktop">Searching…</span>
                  <span className="clean-submit-mobile">Searching…</span>
                </>
              ) : (
                <>
                  <HomeIcon name="search" size={17} />
                  <span className="clean-submit-desktop">Find places</span>
                  <span className="clean-submit-mobile">Search Places ↗</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Filter Pill Tags - Mobile Scrollable Carousel */}
          <div className="home-quick-tags-container" aria-label="Popular search suggestions">
            <span className="quick-tags-label">TRENDING:</span>
            <div className="home-quick-tags-scroll">
              <Link
                href="/categories/real-estate-property"
                className="quick-tag-chip chip-highlight"
                style={{
                  textDecoration: "none",
                  background: "#1c3d2e",
                  color: "#d8ed91",
                  fontWeight: 700,
                  border: "1px solid #d8ed91",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                <span>🏡 Land &amp; Plots (Igatpuri)</span>
                <span
                  style={{
                    fontSize: "9px",
                    background: "#d8ed91",
                    color: "#1c3d2e",
                    padding: "1px 5px",
                    borderRadius: "3px",
                    fontWeight: 800,
                  }}
                >
                  HOT
                </span>
              </Link>
              <button
                type="button"
                className="quick-tag-chip chip-highlight"
                onClick={() => {
                  setQuery("ro service");
                  const next = {
                    q: "ro service",
                    location: selectedPlace?.searchText || location.trim(),
                    businessType: "",
                  };
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                💧 RO & Water Services
              </button>
              <button
                type="button"
                className="quick-tag-chip"
                onClick={() => {
                  setBusinessType("restaurant");
                  const next = {
                    q: query,
                    location: selectedPlace?.searchText || location.trim(),
                    businessType: "restaurant",
                  };
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                🍽️ Highway Dhabas & Food
              </button>
              <button
                type="button"
                className="quick-tag-chip"
                onClick={() => {
                  setBusinessType("hotel");
                  const next = {
                    q: query,
                    location: selectedPlace?.searchText || location.trim(),
                    businessType: "hotel",
                  };
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                🏨 Farmstays & Stays
              </button>
              <button
                type="button"
                className="quick-tag-chip"
                onClick={() => {
                  setQuery("electronics");
                  const next = {
                    q: "electronics",
                    location: selectedPlace?.searchText || location.trim(),
                    businessType: "",
                  };
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                ⚡ Electronics & Mobile
              </button>
              <button
                type="button"
                className="quick-tag-chip"
                onClick={() => {
                  setBusinessType("healthcare");
                  const next = {
                    q: query,
                    location: selectedPlace?.searchText || location.trim(),
                    businessType: "healthcare",
                  };
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                ⚕️ Doctors & Healthcare
              </button>
              <button
                type="button"
                className="quick-tag-chip"
                onClick={() => {
                  setQuery("coffee");
                  const next = {
                    q: "coffee",
                    location: selectedPlace?.searchText || location.trim(),
                    businessType: "",
                  };
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                ☕ Chai & Cafes
              </button>
              <button
                type="button"
                className="quick-tag-chip"
                onClick={() => {
                  setQuery("agro");
                  const next = {
                    q: "agro",
                    location: selectedPlace?.searchText || location.trim(),
                    businessType: "",
                  };
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                🌾 Krushi & Agro Centers
              </button>
            </div>
          </div>

          {/* Hero Lifetime Social Proof Pill */}
          {metrics.isVisible && (
            <div className="home-hero-metrics-pill" title="Verified lifetime reach across India">
              <span className="live-pulse-dot" aria-hidden="true" />
              <span className="metrics-pill-highlight">
                {Number(metrics.lifetimeViews).toLocaleString()}+
              </span>
              <span className="metrics-pill-text">Lifetime Views</span>
              <span className="proof-dot">·</span>
              <span className="metrics-pill-highlight">
                {Number(metrics.lifetimeSearches).toLocaleString()}+
              </span>
              <span className="metrics-pill-text">Searches Handled</span>
              <span className="proof-dot">·</span>
              <span className="metrics-pill-highlight">
                {Number(metrics.publishedBusinesses).toLocaleString()}+
              </span>
              <span className="metrics-pill-text">Verified Businesses</span>
            </div>
          )}

          {/* Clean Subtle Proof Strip */}
          <div className="home-hero-proof-strip">
            <span>✓ Verified contact details</span>
            <span className="proof-dot">·</span>
            <span>✓ Direct WhatsApp & phone</span>
            <span className="proof-dot">·</span>
            <span>✓ Trusted local business discovery</span>
          </div>
        </div>
      </section>

      {/* Categories Section with Clean SVG Icon Badges (Immediately after Hero) */}
      <section className="content-section category-section" id="categories">
        <SectionHeading
          eyebrow="A GOOD PLACE TO START"
          title={
            <>
              What are you <em>in the mood for?</em>
            </>
          }
          description="From everyday essentials to the places that make a day feel special."
          href="/categories"
          linkLabel="All categories"
        />

        <div className="category-grid">
          {featuredCategories.length
            ? featuredCategories.map((category) => {
                const iconType = resolveCategoryIcon(category.icon);
                return (
                  <Link
                    className="saas-category-tile"
                    href={`/categories/${category.slug}`}
                    key={category._id}
                  >
                    <div className="saas-category-icon-wrap">
                      <HomeIcon name={iconType} size={24} />
                    </div>
                    <div className="saas-category-tile-copy">
                      <strong>{category.name}</strong>
                      <small>{category.description || "Explore local businesses and services."}</small>
                    </div>
                    <span className="saas-category-arrow" aria-hidden="true">
                      <HomeIcon name="arrow" size={16} />
                    </span>
                  </Link>
                );
              })
            : [
                { name: "Food & drink", icon: "utensils" },
                { name: "Places to stay", icon: "bed" },
                { name: "Health & care", icon: "healthcare" },
                { name: "Shopping", icon: "shopping" },
                { name: "Things to do", icon: "compass" },
                { name: "Everyday services", icon: "store" },
              ].map((item) => (
                <div className="saas-category-tile placeholder-tile" key={item.name}>
                  <div className="saas-category-icon-wrap">
                    <HomeIcon name={item.icon} size={24} />
                  </div>
                  <div className="saas-category-tile-copy">
                    <strong>{item.name}</strong>
                    <small>{loading ? "Finding local listings…" : "More local finds coming soon"}</small>
                  </div>
                </div>
              ))}
        </div>
      </section>

      {/* Featured Real Estate & Land Spotlight Section */}
      <section className="content-section" style={{ padding: "40px 0 20px 0" }}>
        <div
          style={{
            background: "linear-gradient(135deg, #1c3d2e 0%, #224b37 50%, #1c3d2e 100%)",
            borderRadius: "24px",
            padding: "clamp(24px, 4vw, 44px)",
            color: "#ffffff",
            boxShadow: "0 10px 30px rgba(28, 61, 46, 0.15)",
            border: "1.5px solid rgba(216, 237, 145, 0.3)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ maxWidth: "820px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(216, 237, 145, 0.15)",
                border: "1px solid rgba(216, 237, 145, 0.3)",
                borderRadius: "999px",
                padding: "4px 12px",
                fontSize: "12px",
                fontWeight: 800,
                color: "#d8ed91",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginBottom: "16px",
              }}
            >
              <span>🏡 GAAVCONNECT LAND &amp; REAL ESTATE DESK</span>
            </div>

            <h2
              style={{
                fontSize: "clamp(24px, 3.5vw, 36px)",
                fontWeight: 900,
                color: "#ffffff",
                lineHeight: 1.25,
                margin: "0 0 12px 0",
                letterSpacing: "-0.02em",
              }}
            >
              Buy &amp; Sell Verified Land in Igatpuri, Vaitarna &amp; Bhavali
            </h2>

            <p
              style={{
                fontSize: "clamp(14px, 1.6vw, 16px)",
                color: "rgba(255, 255, 255, 0.88)",
                lineHeight: 1.6,
                margin: "0 0 24px 0",
              }}
            >
              Looking for lake-touch plots, highway land, or farmhouse parcels? Or do you have land to sell? Just like GaavConnect lists local businesses, we feature genuine property parcels on our verified portal to connect buyers and sellers directly.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                alignItems: "center",
              }}
            >
              <Link
                href="/categories/real-estate-property"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "#d8ed91",
                  color: "#1c3d2e",
                  fontWeight: 800,
                  fontSize: "14px",
                  padding: "12px 22px",
                  borderRadius: "12px",
                  textDecoration: "none",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
                }}
              >
                <span>Explore Land Parcels</span>
                <span>→</span>
              </Link>

              <Link
                href="/categories/real-estate-property#feature-property"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "rgba(255, 255, 255, 0.12)",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "14px",
                  padding: "12px 22px",
                  borderRadius: "12px",
                  textDecoration: "none",
                  border: "1.5px solid rgba(255, 255, 255, 0.25)",
                }}
              >
                <span>Display &amp; Sell Your Property</span>
                <span>↗</span>
              </Link>

              <a
                href="tel:9373545169"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "#d8ed91",
                  fontSize: "13px",
                  fontWeight: 700,
                  textDecoration: "none",
                  marginLeft: "8px",
                }}
              >
                <span>Direct Desk: +91 9373545169</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Online Tools Showcase (High-Intent SEO & Direct Discovery) */}
      <section className="content-section home-tools-section" id="online-tools">
        <div className="home-tools-header">
          <div>
            <span style={{ color: "#059669", fontWeight: 700, fontSize: "11px", letterSpacing: "0.06em", display: "block", marginBottom: "4px" }}>
              १००% खाजगी व सुरक्षित (ZERO SERVER UPLOADS)
            </span>
            <h2 className="home-tools-title">
              Popular Online Tools — Fast, Private &amp; Secure
            </h2>
            <p className="home-tools-desc">
              Format Aadhaar &amp; ID cards, merge PDFs, resize photos for MPSC/Police Bharti, compress files, and test 5G speeds without cyber café fees.
            </p>
          </div>
          <Link href="/tools" className="home-tools-view-all">
            <span>Explore All Tools (6+)</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="home-tools-grid">
          <Link href="/tools/id-card-combiner" className="home-tool-card group">
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#f5f3ff", color: "#7c3aed" }}>
                🪪
              </span>
              <span className="home-tool-badge" style={{ background: "#f5f3ff", color: "#7c3aed" }}>
                VIRAL
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-emerald-700">Aadhaar Front &amp; Back Combiner</strong>
            <p className="home-tool-tagline">Merge ID cards onto a single A4 page for ₹5 Xerox prints &amp; portal KYC.</p>
            <span className="home-tool-link-action">Use Tool →</span>
          </Link>

          <Link href="/tools/merge-pdf" className="home-tool-card group">
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#ecfdf5", color: "#059669" }}>
                📑
              </span>
              <span className="home-tool-badge" style={{ background: "#ecfdf5", color: "#059669" }}>
                TOP
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-emerald-700">Merge PDF Files Online</strong>
            <p className="home-tool-tagline">Combine multiple marksheets, certificates, and documents into 1 clean PDF.</p>
            <span className="home-tool-link-action">Use Tool →</span>
          </Link>

          <Link href="/tools/photo-resizer" className="home-tool-card group">
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#ecfdf5", color: "#047857" }}>
                📸
              </span>
              <span className="home-tool-badge" style={{ background: "#ecfdf5", color: "#047857" }}>
                POPULAR
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-emerald-700">Govt Exam Photo &amp; Sign Resizer</strong>
            <p className="home-tool-tagline">MPSC, Police Bharti, SSC &amp; UPSC candidate photo (&lt;50KB) and sign (&lt;20KB).</p>
            <span className="home-tool-link-action">Use Tool →</span>
          </Link>

          <Link href="/tools/compress-pdf" className="home-tool-card group">
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#eff6ff", color: "#2563eb" }}>
                🗜️
              </span>
              <span className="home-tool-badge" style={{ background: "#eff6ff", color: "#2563eb" }}>
                FAST
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-emerald-700">Compress PDF Online</strong>
            <p className="home-tool-tagline">Reduce PDF size under 2MB or 500KB for government recruitments &amp; portals.</p>
            <span className="home-tool-link-action">Use Tool →</span>
          </Link>

          <Link href="/tools/passport-photo" className="home-tool-card group">
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#fffbeb", color: "#d97706" }}>
                🖨️
              </span>
              <span className="home-tool-badge" style={{ background: "#fffbeb", color: "#d97706" }}>
                NEW
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-emerald-700">Passport Photo Sheet Maker</strong>
            <p className="home-tool-tagline">Generate 4x6 (8 photos) &amp; A4 (16 photos) print-ready sheets with scissor lines.</p>
            <span className="home-tool-link-action">Use Tool →</span>
          </Link>

          <Link href="/tools/speed-test" className="home-tool-card group">
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#f0f9ff", color: "#0284c7" }}>
                📶
              </span>
              <span className="home-tool-badge" style={{ background: "#f0f9ff", color: "#0284c7" }}>
                LIVE
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-emerald-700">5G Internet Speed Test</strong>
            <p className="home-tool-tagline">Test real-time Download, Upload, Ping &amp; Jitter on Jio 5G, Airtel &amp; Fiber Wi-Fi.</p>
            <span className="home-tool-link-action">Use Tool →</span>
          </Link>

          <a
            href="https://www.zapiya.com"
            target="_blank"
            rel="noopener noreferrer"
            className="home-tool-card group"
            style={{ borderColor: "#c7d2fe" }}
          >
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#eef2ff", color: "#4f46e5" }}>
                📄
              </span>
              <span className="home-tool-badge" style={{ background: "#eef2ff", color: "#4f46e5" }}>
                ATS READY
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-indigo-600">Zapiya ATS Resume Builder</strong>
            <p className="home-tool-tagline">Build Harvard &amp; tech standard resumes. Zero watermark &amp; instant vector PDF.</p>
            <span className="home-tool-link-action" style={{ color: "#4f46e5", fontWeight: 700 }}>Build Resume ↗</span>
          </a>

          <a
            href="https://fitledger.gaavconnect.in/"
            target="_blank"
            rel="noopener noreferrer"
            data-fitledger-placement="home_tools_card"
            className="home-tool-card group"
            style={{ borderColor: "#bfdbfe" }}
          >
            <div className="home-tool-card-top">
              <span className="home-tool-icon-wrap" style={{ background: "#eff6ff", color: "#2563eb" }}>
                🏋️
              </span>
              <span className="home-tool-badge" style={{ background: "#eff6ff", color: "#2563eb" }}>
                GYM OS
              </span>
            </div>
            <strong className="home-tool-name group-hover:text-blue-600">FitLedger Gym Billing OS</strong>
            <p className="home-tool-tagline">White-label gym billing, PT 50/50 split, 1-day pass &amp; Excel reporting.</p>
            <span className="home-tool-link-action" style={{ color: "#2563eb", fontWeight: 700 }}>Open FitLedger ↗</span>
          </a>
        </div>
      </section>

      {/* Listings Section (Using the Premium SaaS Cards - Right at the top for instant discovery) */}
      <section className="content-section listings-section" id="places">
        <SectionHeading
          eyebrow="GOOD PEOPLE. GOOD PLACES."
          title={
            submitted.q || submitted.location || submitted.businessType ? (
              "Your local finds"
            ) : (
              <>
                A few places worth <em>knowing.</em>
              </>
            )
          }
          description={
            submitted.q || submitted.location || submitted.businessType
              ? "Results matching your search from our local directory."
              : "Meet the local businesses that make our corner of the world feel like ours."
          }
          href="/businesses"
          linkLabel="Browse all places"
        />

        {(submitted.q || submitted.location || submitted.businessType) && (
          <div className="active-filters">
            <span>Showing filtered results</span>
            {submitted.q && (
              <button
                type="button"
                onClick={() => {
                  const next = { ...submitted, q: "" };
                  setQuery("");
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                &ldquo;{submitted.q}&rdquo; ×
              </button>
            )}
            {submitted.location && (
              <button
                type="button"
                onClick={() => {
                  const next = { ...submitted, location: "" };
                  setLocation("");
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                Location ×
              </button>
            )}
            {submitted.businessType && (
              <button
                type="button"
                onClick={() => {
                  const next = { ...submitted, businessType: "" };
                  setBusinessType("");
                  setSubmitted(next);
                  loadData(next);
                }}
              >
                Category ×
              </button>
            )}
            <button className="clear-filters" type="button" onClick={clearFilters}>
              Clear all
            </button>
          </div>
        )}

        <div className="listing-discovery-note">
          <span className="discovery-note-icon">
            <HomeIcon name="spark" size={16} />
          </span>
          <span>
            <strong>There’s more behind every listing.</strong>
            <small>Open a place to see its photos, verified services, contact details, and directions.</small>
          </span>
          <span className="discovery-note-end">Explore local · Shop local</span>
        </div>

        {error && (
          <div className="load-message load-error">
            <strong>We hit a small bump.</strong>
            <span>{error}</span>
            <button type="button" onClick={() => loadData()}>
              Try again
            </button>
          </div>
        )}

        {loading && !businesses.length ? (
          <div className="saas-cards-grid">
            {[1, 2, 3, 4].map((item) => (
              <div className="saas-card-skeleton" key={item}>
                <div className="skeleton-image" />
                <div className="skeleton-body">
                  <div className="skeleton-line line-sm" />
                  <div className="skeleton-line line-title" />
                  <div className="skeleton-line line-text" />
                </div>
              </div>
            ))}
          </div>
        ) : businesses.length ? (
          <div className="saas-cards-grid">
            {businesses.slice(0, 24).map((item, index) => (
              <BusinessCard key={item._id} item={item} index={index} />
            ))}
          </div>
        ) : !error ? (
          <div className="empty-state">
            <span className="empty-state-icon">
              <HomeIcon name="compass" size={28} />
            </span>
            <h3>
              {submitted.q || submitted.location || submitted.businessType
                ? "No exact matches just yet."
                : "The local story is just getting started."}
            </h3>
            <p>
              {submitted.q || submitted.location || submitted.businessType
                ? "Try a different search or remove a filter to see more of what’s nearby."
                : "We're getting the first local favourites ready. Check back soon, or help us grow the directory."}
            </p>
            <div>
              <button className="button-primary" onClick={clearFilters} type="button">
                Explore all listings <HomeIcon name="arrow" size={16} />
              </button>
              <Link className="button-secondary" href="/add-business">
                Add a business
              </Link>
            </div>
          </div>
        ) : null}

        {!loading && (pagination?.total > businesses.length || businesses.length >= 24) && (
          <div className="section-bottom-note">
            <span>Showing {businesses.length} of {pagination.total || businesses.length} local places</span>
            <Link className="button-secondary" href="/businesses">
              See every result <HomeIcon name="arrow" size={16} />
            </Link>
          </div>
        )}

        {/* Sponsored Promotion Banner */}
        <div className="home-promote-banner">
          <div className="promote-banner-content">
            <span className="promote-banner-badge">✦ PROMOTE YOUR BUSINESS</span>
            <h3>Want your business featured as a Top Sponsored Ad?</h3>
            <p>
              Get prominent social-style placement on GaavConnect, custom promotional offer headlines, and direct Call & WhatsApp customer leads.
            </p>
          </div>
          <Link href="/promote" className="promote-banner-btn">
            Promote Your Business ↗
          </Link>
        </div>
      </section>

      {/* Platform Lifetime Social Proof & Trust Counter (Credibility after listings) */}
      {metrics.isVisible && (
        <section className="platform-impact-showcase" aria-label="Platform Impact and Community Trust">
          <div className="impact-showcase-container">
            <div className="impact-showcase-header">
              <div className="impact-live-pill">
                <span className="live-pulse-dot" aria-hidden="true" />
                <span>LIVE COMMUNITY REACH · ALL INDIA</span>
              </div>
              <h2 className="impact-showcase-title">
                Trusted by <em>Thousands</em> Across India &amp; Highway Corridors
              </h2>
              <p className="impact-showcase-sub">
                Real-time platform activity connecting locals, travelers, and commuters with verified neighborhood businesses and everyday services.
              </p>
            </div>

            <div className="impact-stats-grid">
              <div className="impact-stat-card impact-card-highlight">
                <div className="impact-stat-icon-wrap icon-views">
                  <HomeIcon name="eye" size={22} />
                </div>
                <div className="impact-stat-number">
                  {Number(metrics.lifetimeViews).toLocaleString()}+
                </div>
                <div className="impact-stat-label">Lifetime Platform Views</div>
                <p className="impact-stat-desc">
                  Verified visits across local shop listings, highway dhabas &amp; guides
                </p>
              </div>

              <div className="impact-stat-card">
                <div className="impact-stat-icon-wrap icon-searches">
                  <HomeIcon name="search" size={22} />
                </div>
                <div className="impact-stat-number">
                  {Number(metrics.lifetimeSearches).toLocaleString()}+
                </div>
                <div className="impact-stat-label">Local Searches Conducted</div>
                <p className="impact-stat-desc">
                  Direct discovery queries across Indian cities, highways, towns &amp; villages
                </p>
              </div>

              <div className="impact-stat-card">
                <div className="impact-stat-icon-wrap icon-businesses">
                  <HomeIcon name="store" size={22} />
                </div>
                <div className="impact-stat-number">
                  {Number(metrics.publishedBusinesses).toLocaleString()}+
                </div>
                <div className="impact-stat-label">Verified Local Businesses</div>
                <p className="impact-stat-desc">
                  Active registered businesses, service specialists &amp; stays
                </p>
              </div>

              <div className="impact-stat-card">
                <div className="impact-stat-icon-wrap icon-inquiries">
                  <HomeIcon name="phone" size={22} />
                </div>
                <div className="impact-stat-number">
                  {Number(metrics.lifetimeInquiries).toLocaleString()}+
                </div>
                <div className="impact-stat-label">Customer Inquiries</div>
                <p className="impact-stat-desc">
                  Direct phone calls &amp; WhatsApp inquiries connected with owners
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Trust Strip */}
      <section className="trust-strip" aria-label="Our values">
        <div>
          <span className="trust-icon">
            <HomeIcon name="shield" size={19} />
          </span>
          <span>
            <strong>Thoughtfully discovered</strong>
            <small>Useful verified places, not endless noise</small>
          </span>
        </div>
        <div>
          <span className="trust-icon">
            <HomeIcon name="heart" size={19} />
          </span>
          <span>
            <strong>Rooted in community</strong>
            <small>Local stories deserve the spotlight</small>
          </span>
        </div>
        <div>
          <span className="trust-icon">
            <HomeIcon name="spark" size={19} />
          </span>
          <span>
            <strong>Made for real life</strong>
            <small>Find your next everyday favourite</small>
          </span>
        </div>
        <div className="trust-note">
          Small places. <em>Big part of life.</em>
        </div>
      </section>

      {/* Local Story Feature Banner */}
      <section className="local-story" id="about">
        <div className="story-decoration" aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
            <line x1="50" y1="8" x2="50" y2="92" />
            <line x1="8" y1="50" x2="92" y2="50" />
            <line x1="20" y1="20" x2="80" y2="80" />
            <line x1="20" y1="80" x2="80" y2="20" />
          </svg>
        </div>
        <div className="story-copy">
          <span className="eyebrow">A LITTLE MORE LOCAL</span>
          <h2>
            There&apos;s more to a place than <em>its pin on a map.</em>
          </h2>
          <p>
            It&apos;s the chai spot that remembers your order. The shop that has exactly what you need. The hidden viewpoint you can&apos;t stop telling people about.
          </p>
          <p>
            We&apos;re here to help you find those places — and help the hardworking people behind them get discovered online.
          </p>
          <Link href="/add-business" className="story-link">
            Know a place we should know? <HomeIcon name="arrow" size={17} />
          </Link>
        </div>

        <div className="story-showcase-card">
          <div className="story-showcase-inner">
            <span className="story-showcase-badge">
              <HomeIcon name="heart" size={16} /> Made with local care
            </span>
            <h3>Empowering Local &amp; National Commerce</h3>
            <p>
              Direct contact, verified hours, and zero commissions. Helping local business owners across every city, town, and rural hub in India connect directly with customers.
            </p>
            <div className="story-perks-list">
              <div>✓ SEO & Google crawlable profiles</div>
              <div>✓ Direct WhatsApp & phone inquiries</div>
              <div>✓ Zero platform cut or hidden fees</div>
            </div>
          </div>
        </div>
      </section>

      {/* Official Instagram Community Section */}
      <section className="home-instagram-section" aria-label="Official Instagram Community">
        <div className="home-instagram-card">
          <div className="home-instagram-left">
            <span className="insta-badge-pill">📸 OFFICIAL INSTAGRAM · @gaavconnect.in</span>
            <h2>Discover Real Local India on Instagram</h2>
            <p>
              Follow <strong>@gaavconnect.in</strong> for daily reels of hidden travel spots, authentic highway dhabas, boutique stays, and featured local entrepreneurs across India.
            </p>
            <div className="home-instagram-meta">
              <span>Founded by <strong>Om Vilas Shinde</strong></span>
              <span className="meta-dot">·</span>
              <span>Contact: <a href="mailto:omshinde0412@gmail.com" className="text-white hover:underline"><strong>omshinde0412@gmail.com</strong></a></span>
              <span className="meta-dot">·</span>
              <a href="https://www.instagram.com/gaavconnect.in/" target="_blank" rel="noopener noreferrer" className="text-pink-300 hover:underline">
                @gaavconnect.in
              </a>
            </div>
          </div>
          <div className="home-instagram-right">
            <a
              href="https://www.instagram.com/gaavconnect.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="home-instagram-follow-btn"
            >
              <span>Follow @gaavconnect.in</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* Popular Local Searches & Keyword Hub */}
      <section className="home-keyword-hub" aria-label="Popular Local Searches across India">
        <div className="keyword-hub-header">
          <span className="keyword-hub-badge">
            <HomeIcon name="spark" size={13} />
            <span>TRENDING SEARCHES · लोकप्रिय स्थानिक शोध</span>
          </span>
          <h2 className="keyword-hub-title">
            Popular Searches across India &amp; Highway Corridors
          </h2>
          <p className="keyword-hub-sub">
            Instant 1-click discovery for verified local businesses, dhabas, farmstays, and essential services on GaavConnect (गाव कनेक्ट).
          </p>
        </div>

        <div className="keyword-chips-grid">
          {POPULAR_SEARCH_TAGS.map((tag, idx) => (
            <button
              key={idx}
              type="button"
              className="keyword-chip-btn"
              onClick={() => {
                const nextQ = tag.businessType ? "" : tag.query;
                const nextType = tag.businessType || "";
                setQuery(nextQ);
                setBusinessType(nextType);
                const next = {
                  q: nextQ,
                  location: selectedPlace?.searchText || location.trim(),
                  businessType: nextType,
                };
                setSubmitted(next);
                loadData(next);
                const placesEl = document.getElementById("places");
                if (placesEl) {
                  placesEl.scrollIntoView({ behavior: "smooth" });
                }
              }}
            >
              <span className="chip-mr">{tag.labelMr}</span>
              <span className="chip-en">({tag.labelEn})</span>
            </button>
          ))}
        </div>
      </section>

      {/* SafeDocs PDF Toolkit Feature Callout (Internal SEO Link Equity) */}
      <section className="home-safedocs-callout" aria-label="SafeDocs PDF Toolkit">
        <div className="home-safedocs-card">
          <div className="home-safedocs-badge">
            <span className="badge-glow-dot" />
            <span>100% PRIVATE &amp; SECURE · सुरक्षित डॉक्युमेंट टूल्स</span>
          </div>
          <h2 className="home-safedocs-title">
            Need to Merge Marksheets or Compress PDFs for <em>Govt Exams &amp; Admissions?</em>
          </h2>
          <p className="home-safedocs-sub">
            Use GaavConnect SafeDocs to merge multiple certificates, convert camera photos into clean A4 PDFs, and compress file size under 2MB for Maharashtra Police Bharti, MPSC, and Majhi Ladki Bahin Yojana. Runs 100% in your browser without server uploads.
          </p>
          <div className="home-safedocs-actions">
            <Link href="/tools/pdf" className="home-safedocs-btn-primary">
              <span>Open SafeDocs PDF Toolkit →</span>
            </Link>
            <div className="home-safedocs-highlights">
              <span>✓ 100% Private</span>
              <span>✓ Zero Server Uploads</span>
              <span>✓ Police Bharti &amp; MPSC Ready</span>
            </div>
          </div>
        </div>
      </section>

      {/* Zapiya ATS Resume Builder Feature Callout (Ecosystem Link Equity) */}
      <section className="home-zapiya-callout" aria-label="Zapiya ATS Resume Builder">
        <div className="home-zapiya-card">
          <div className="home-zapiya-badge">
            <span className="home-zapiya-pulse-dot" />
            <span>ATS RESUME BUILDER · हाय-स्कोरिंग रेझ्युमे टूल</span>
          </div>
          <h2 className="home-zapiya-title">
            Preparing for <em>IT Jobs, Placements, or MNC Interviews?</em>
          </h2>
          <p className="home-zapiya-sub">
            Build recruiter-approved Harvard single-column resumes with universal Times New Roman typography on <strong>Zapiya</strong>. Engineered by <strong>Om Vilas Shinde</strong> to pass automated Workday, Greenhouse, and Taleo filters with a 99%+ score and instant 1-click PDF download.
          </p>
          <div className="home-zapiya-actions">
            <a
              href="https://www.zapiya.com"
              target="_blank"
              rel="noopener noreferrer"
              className="home-zapiya-btn-primary"
            >
              <span>Build ATS Resume on Zapiya.com →</span>
            </a>
            <div className="home-zapiya-highlights">
              <span>✓ 99%+ ATS Score</span>
              <span>✓ No Watermark</span>
              <span>✓ Harvard ATS Standard</span>
              <span>✓ Instant 1-Click PDF</span>
            </div>
          </div>
          <div className="home-zapiya-attribution">
            <span>✦ A Career Initiative by <strong>Om Vilas Shinde</strong> · Founder of GaavConnect &amp; Zapiya</span>
          </div>
        </div>
      </section>

      {/* About GaavConnect & Rural Discovery Guide */}
      <section className="home-seo-editorial" aria-label="About GaavConnect and Rural Discovery Network">
        <div className="editorial-header">
          <span className="editorial-badge">
            <span>ABOUT GAAVCONNECT · गाव कनेक्ट परिचय</span>
          </span>
          <h2 className="editorial-title">
            Connecting Local Enterprises Across <em>India &amp; Highway Travelers</em>
          </h2>
          <p className="editorial-lead">
            GaavConnect (also searched as <strong>गाव कनेक्ट</strong>, <strong>Gav Connect</strong>, or <strong>Gaav Connect</strong>) is India&apos;s verified local business directory and discovery platform. Built by <strong>Om Vilas Shinde</strong>, the platform empowers shops, highway dhabas, hotels, and essential service providers across every city, town, and village in India to be discovered easily on Google and our direct network.
          </p>
        </div>

        <div className="editorial-grid">
          <article className="editorial-card">
            <span className="editorial-card-icon" aria-hidden="true">📍</span>
            <h3>Local Markets &amp; Highway Hubs</h3>
            <p>
              Direct discovery for neighborhood stores, wholesale markets, city centers, and busy national highway eateries and dhabas across India.
            </p>
            <span className="editorial-mr-tag">शहरे, गावे व महामार्ग बाजारपेठ</span>
          </article>

          <article className="editorial-card">
            <span className="editorial-card-icon" aria-hidden="true">🌿</span>
            <h3>Farmstays, Stays &amp; Tourism</h3>
            <p>
              Find scenic lake-view farmstays, hillside villas, heritage stays, and relaxing weekend retreats across destinations throughout India.
            </p>
            <span className="editorial-mr-tag">फार्मस्टे, रिसॉर्ट्स व पर्यटन</span>
          </article>

          <article className="editorial-card">
            <span className="editorial-card-icon" aria-hidden="true">🛠️</span>
            <h3>Everyday Services &amp; Healthcare</h3>
            <p>
              Direct contact details for trusted electronics repair, diagnostic labs, 24/7 highway mechanics, agro centers, and essential local supplies.
            </p>
            <span className="editorial-mr-tag">दवाखाने, इलेक्ट्रॉनिक्स व कृषी सेवा</span>
          </article>
        </div>
      </section>

      {/* Frequently Asked Questions Accordion */}
      <section className="home-faq-section" id="faq" aria-label="Frequently Asked Questions">
        <div className="faq-header">
          <span className="faq-badge">
            <HomeIcon name="spark" size={13} />
            <span>KNOWLEDGE BASE · वारंवार विचारले जाणारे प्रश्न</span>
          </span>
          <h2 className="faq-title">
            Frequently Asked Questions about <em>GaavConnect</em>
          </h2>
          <p className="faq-sub">
            Learn more about searching, registering businesses, and connecting with local business owners across India.
          </p>
        </div>

        <div className="faq-accordion-list">
          {HOMEPAGE_FAQS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className={`faq-accordion-item ${isOpen ? "is-open" : ""}`}
              >
                <button
                  type="button"
                  className="faq-accordion-trigger"
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                >
                  <div className="faq-trigger-content">
                    <span>{faq.question}</span>
                    <span className="faq-trigger-mr">{faq.questionMr}</span>
                  </div>
                  <span className="faq-accordion-chevron" aria-hidden="true">
                    ▼
                  </span>
                </button>
                {isOpen && (
                  <div className="faq-accordion-body">
                    <p className="faq-answer-en">{faq.answer}</p>
                    <p className="faq-answer-mr">{faq.answerMr}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="add-cta">
        <div className="cta-icon">
          <HomeIcon name="spark" size={25} />
        </div>
        <div>
          <span className="eyebrow">FOR THE PEOPLE WHO MAKE A PLACE</span>
          <h2>
            Your business belongs <em>in the picture.</em>
          </h2>
          <p>
            Help your neighbours find you. Share what you do, where you are, and what makes you special.
          </p>
        </div>
        <Link href="/add-business" className="cta-button">
          Get your business discovered <HomeIcon name="arrow" size={18} />
        </Link>
        <span className="cta-doodle">↗</span>
      </section>

      {/* Site Footer */}
      <PublicFooter />
    </main>
  );
}
