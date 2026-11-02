import Link from "next/link";
import { connectDB } from "@/lib/db";
import Location from "@/models/Location";
import Business from "@/models/Business";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata } from "@/lib/seo/static-pages";
import {
  BadgeCheck,
  MapPin,
  Sparkles,
  Phone,
  Mail,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Building2,
  Compass,
  Store,
  Users,
  Heart,
  ChevronRight,
  Globe,
  FileCheck2,
  Lock,
} from "lucide-react";

export const generateMetadata = () => getStaticPageMetadata("/about");

function InstagramIcon({ className = "w-4 h-4", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function WhatsAppIcon({ className = "w-4 h-4", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

export default async function AboutPage() {
  let locations = [];
  let totalBusinesses = 0;
  let totalLocations = 0;

  try {
    await connectDB();
    const [fetchedLocations, bizCount, locCount] = await Promise.all([
      Location.find({ status: "active" })
        .select("name slug type marathiName tagline description coverImage featuredOnAbout sortOrder")
        .sort({ featuredOnAbout: -1, sortOrder: 1, name: 1 })
        .lean()
        .exec(),
      Business.countDocuments({ status: "published" }),
      Location.countDocuments({ status: "active" }),
    ]);
    locations = fetchedLocations || [];
    totalBusinesses = bizCount || 0;
    totalLocations = locCount || 0;
  } catch (error) {
    console.error("[ABOUT] Failed to load dynamic database locations:", error?.message);
  }

  const fallbackRegions = [
    {
      name: "Ghoti",
      slug: "ghoti",
      marathiName: "घोटी",
      tagline: "🌾 Highway & Mandi Hub",
      description:
        "NH-160 highway junction, weekly agricultural mandi, heavy vehicle repair, hardware stores, and highway family dhabas.",
    },
    {
      name: "Igatpuri",
      slug: "igatpuri",
      marathiName: "इगतपुरी",
      tagline: "⛰️ Hill Station & Tourism",
      description:
        "Western Ghats retreat, monsoon waterfalls, Vipassana meditation center, luxury valley villas, lake camping & resorts.",
    },
    {
      name: "Nashik City",
      slug: "nashik-city",
      marathiName: "नाशिक शहर",
      tagline: "🏙️ District Capital & Metro",
      description:
        "District capital, multispecialty hospitals, commercial retail avenues, wineries, fine dining & industrial belts.",
    },
    {
      name: "Trimbakeshwar",
      slug: "trimbakeshwar",
      marathiName: "त्र्यंबकेश्वर",
      tagline: "🛕 Holy Jyotirlinga",
      description:
        "Sacred Jyotirlinga temple, Brahmagiri foothills, pilgrim dharmashalas, religious bookshops & traditional dining.",
    },
    {
      name: "Sinnar",
      slug: "sinnar",
      marathiName: "सिन्नर",
      tagline: "🏛️ MIDC & Heritage",
      description:
        "11th-century Gondeshwar Temple, bustling MIDC industrial manufacturing belt, auto spares & local retail bazaars.",
    },
  ];

  const featuredLocations = locations.filter((loc) => loc.featuredOnAbout);
  const displayLocations =
    featuredLocations.length > 0
      ? featuredLocations
      : locations.length > 0
      ? locations.slice(0, 5)
      : fallbackRegions;

  const founderPersonalInstagram = "https://www.instagram.com/_omm.46_?obrf=MWN4Y3RtNXFmcTN5eQ%3D%3D&utm_source=qr";
  const platformInstagram = "https://www.instagram.com/gaavconnect.in/";
  const founderEmail = "omshinde0412@gmail.com";
  const founderPhone = "+919373545169";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": "https://www.gaavconnect.in/about#page",
        name: "About GaavConnect — Founded by Om Vilas Shinde",
        description:
          "GaavConnect is Maharashtra's premier local discovery platform and digital utility suite, founded by Om Vilas Shinde to empower local businesses, dhabas, farmstays, and essential services across Nashik, Pune, Mumbai, Thane, and rural towns.",
        url: "https://www.gaavconnect.in/about",
        mainEntity: {
          "@type": "Person",
          "@id": "https://www.gaavconnect.in/about#founder",
          name: "Om Vilas Shinde",
          alternateName: "ओम विलास शिंदे",
          jobTitle: "Founder & Chief Executive Officer",
          image: "https://www.gaavconnect.in/om-shinde-founder.jpg",
          email: `mailto:${founderEmail}`,
          telephone: founderPhone,
          address: {
            "@type": "PostalAddress",
            addressLocality: "Ghoti / Igatpuri",
            addressRegion: "Maharashtra",
            addressCountry: "IN",
          },
          worksFor: {
            "@type": "Organization",
            name: "GaavConnect",
            url: "https://www.gaavconnect.in",
            logo: "https://www.gaavconnect.in/logo-512x512.png",
          },
          sameAs: [
            founderPersonalInstagram,
            platformInstagram,
          ],
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.gaavconnect.in" },
          { "@type": "ListItem", position: 2, name: "About", item: "https://www.gaavconnect.in/about" },
        ],
      },
    ],
  };

  return (
    <div className="about-page-root">
      <StructuredData data={structuredData} />
      <PublicNavbar activePath="/about" />

      <main className="about-main-wrapper">
        {/* 1. BREADCRUMB */}
        <div className="about-container">
          <nav className="about-breadcrumb" aria-label="Breadcrumb">
            <Link href="/" className="about-crumb-link">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="about-crumb-current">About GaavConnect</span>
          </nav>
        </div>

        {/* 2. HERO SECTION */}
        <section className="about-hero-section">
          <div className="about-container">
            <div className="about-hero-content">
              <div className="about-badge-wrap">
                <span className="about-hero-pill">
                  <span className="about-pulse-dot" />
                  OUR STORY & REGIONAL MISSION · GAAVCONNECT.IN
                </span>
                <span className="about-geo-pill">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Maharashtra · Nashik District & Beyond
                </span>
              </div>

              <h1 className="about-hero-title">
                Good Local Businesses in Maharashtra Deserve to Be{" "}
                <span className="about-title-highlight">Discovered.</span>
              </h1>

              <p className="about-hero-lead">
                Founded by <strong>Om Vilas Shinde</strong>, GaavConnect (गाव कनेक्ट) is the dedicated regional search and discovery directory built to connect grassroots rural enterprises, highway family dhabas, essential clinics, tourist farmstays, and local businesses across <strong>Nashik</strong>, <strong>Pune</strong>, <strong>Mumbai</strong>, <strong>Thane</strong>, and across Maharashtra directly with customers — with <strong>0% commission</strong> and <strong>100% direct access</strong>.
              </p>

              {/* Action Buttons */}
              <div className="about-hero-actions">
                <a
                  href={`https://wa.me/919373545169`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-btn-primary"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Chat with Founder (+91 9373545169)</span>
                </a>

                <a
                  href={`mailto:${founderEmail}`}
                  className="about-btn-secondary"
                  title="Direct founder email correspondence"
                >
                  <Mail className="w-4 h-4 text-emerald-600" />
                  <span>{founderEmail}</span>
                </a>

                <a
                  href={founderPersonalInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-btn-insta-personal"
                >
                  <InstagramIcon className="w-4 h-4 text-pink-500" />
                  <span>@_omm.46_ (Founder)</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </a>

                <Link href="/businesses" className="about-btn-tertiary">
                  <Store className="w-4 h-4 text-emerald-700" />
                  <span>Explore {totalBusinesses > 0 ? `${totalBusinesses}+` : "Local"} Businesses</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. IMPACT STATS RIBBON */}
        <section className="about-stats-section">
          <div className="about-container">
            <div className="about-stats-grid">
              <div className="about-stat-card">
                <span className="about-stat-num">50+</span>
                <span className="about-stat-label">Towns & Villages Covered</span>
                <span className="about-stat-sub">Ghoti, Igatpuri, Trimbakeshwar, Sinnar & rural belts</span>
              </div>
              <div className="about-stat-card">
                <span className="about-stat-num">0%</span>
                <span className="about-stat-label">Listing Commission</span>
                <span className="about-stat-sub">100% direct customer phone calls & WhatsApp chats</span>
              </div>
              <div className="about-stat-card">
                <span className="about-stat-num">NH-160</span>
                <span className="about-stat-label">Highway Corridor Reach</span>
                <span className="about-stat-sub">Daily discovery for Mumbai-Nashik highway travelers</span>
              </div>
              <div className="about-stat-card">
                <span className="about-stat-num">100%</span>
                <span className="about-stat-label">Human-Verified Quality</span>
                <span className="about-stat-sub">Direct access to founder Om Vilas Shinde</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. FOUNDER SPOTLIGHT FEATURE (EXECUTIVE PORTRAIT CARD) */}
        <section className="about-founder-section" id="founder">
          <div className="about-container">
            <div className="about-founder-card">
              <div className="about-founder-grid">
                {/* Left Profile Avatar & Contact */}
                <div className="about-founder-profile-col">
                  <div className="about-founder-portrait-container">
                    <img
                      src="/om-shinde-founder.jpg"
                      alt="Om Vilas Shinde — Founder & CEO of GaavConnect"
                      className="about-founder-portrait-img"
                      width={320}
                      height={460}
                      loading="eager"
                      decoding="async"
                    />
                    <div className="about-founder-verified-chip">
                      <BadgeCheck className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                      <span>Verified Founder</span>
                    </div>
                  </div>

                  <h2 className="about-founder-name">Om Vilas Shinde</h2>
                  <p className="about-founder-role">Founder & Chief Executive Officer</p>
                  <span className="about-founder-loc">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 inline mr-1" />
                    Igatpuri / Ghoti · Nashik District, MH
                  </span>

                  {/* Direct Contact Touchpoints */}
                  <div className="about-founder-touchpoints">
                    <a
                      href={`mailto:${founderEmail}`}
                      className="about-founder-link about-link-email"
                      title="Direct Email to Founder"
                    >
                      <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{founderEmail}</span>
                    </a>

                    <a
                      href={founderPersonalInstagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="about-founder-link about-link-insta-personal"
                      title="Follow Om Shinde on Instagram"
                    >
                      <InstagramIcon className="w-4 h-4 text-pink-600 shrink-0" />
                      <span>Instagram: @_omm.46_</span>
                      <ArrowUpRight className="w-3 h-3 text-pink-400 ml-auto" />
                    </a>

                    <a
                      href={platformInstagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="about-founder-link about-link-insta"
                      title="Official GaavConnect Instagram Community"
                    >
                      <InstagramIcon className="w-4 h-4 text-pink-600 shrink-0" />
                      <span>Community: @gaavconnect.in</span>
                      <ArrowUpRight className="w-3 h-3 text-pink-400 ml-auto" />
                    </a>

                    <a
                      href={`https://wa.me/919373545169`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="about-founder-link about-link-wa"
                      title="Direct Founder WhatsApp Line"
                    >
                      <WhatsAppIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>WhatsApp: +91 9373545169</span>
                    </a>

                    <a href="tel:+919373545169" className="about-founder-link about-link-phone">
                      <Phone className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Phone: +91 9373545169</span>
                    </a>
                  </div>
                </div>

                {/* Right Vision Narrative */}
                <div className="about-founder-narrative-col">
                  <div className="about-founder-eyebrow-row">
                    <span className="about-section-eyebrow">FOUNDER&apos;S MISSION & VISION</span>
                    <span className="about-founder-origin-badge">Proudly Built in Maharashtra</span>
                  </div>

                  <h3 className="about-founder-heading">
                    &ldquo;Rural & Highway Businesses Deserve World-Class Tech Without Predatory Middlemen.&rdquo;
                  </h3>

                  <div className="about-founder-body">
                    <p>
                      Growing up in Nashik District, I witnessed corporate aggregator platforms take 20% to 30% cuts from hardworking family-run restaurants, pharmacies, and hardware merchants, while completely ignoring our vibrant local markets in <strong>Ghoti</strong>, <strong>Igatpuri</strong>, and surrounding villages.
                    </p>
                    <p>
                      The most authentic family dhaba on the Mumbai-Nashik highway, an essential 24/7 medical store, a reliable mechanic in Kasara Ghat, or a quality paver block manufacturer shouldn&apos;t remain invisible on Google simply because they operate outside corporate metro boundaries.
                    </p>
                    <p>
                      I built <strong>GaavConnect (गाव कनेक्ट)</strong> with an uncompromising standard: give every genuine business owner a verified, beautifully engineered digital identity with <strong>zero commissions</strong>, <strong>zero middleman fees</strong>, and <strong>100% direct customer phone and WhatsApp access</strong>.
                    </p>
                  </div>

                  {/* Founder Highlights Box */}
                  <div className="about-founder-pillars-mini">
                    <div className="about-founder-mini-item">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>No Hidden Cuts</strong>
                        <span>Business owners keep 100% of customer payments.</span>
                      </div>
                    </div>
                    <div className="about-founder-mini-item">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Real Human Verification</strong>
                        <span>Direct phone and physical checks before listing.</span>
                      </div>
                    </div>
                    <div className="about-founder-mini-item">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Highway & Rural First</strong>
                        <span>Empowering locations neglected by metro-only apps.</span>
                      </div>
                    </div>
                  </div>

                  <div className="about-founder-signature-box">
                    <div>
                      <span className="about-sig-name">Om Vilas Shinde</span>
                      <span className="about-sig-title">Founder & CEO, GaavConnect · gaavconnect.in</span>
                      <span className="about-sig-contact">omshinde0412@gmail.com · +91 9373545169</span>
                    </div>
                    <span className="about-sig-tag">Nashik District, Maharashtra ♥</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. EDITORIAL STANDARDS & PUBLISHER ETHICS (ADSENSE & TRUST SHIELD) */}
        <section className="about-ethics-section">
          <div className="about-container">
            <div className="about-section-header text-center">
              <span className="about-section-eyebrow">PUBLISHER TRANSPARENCY & INTEGRITY</span>
              <h2 className="about-section-title">Our Editorial Standards & Verification Policy</h2>
              <p className="about-section-subtitle">
                GaavConnect is built on strict content verification, original local research, and publisher transparency.
              </p>
            </div>

            <div className="about-ethics-grid">
              <div className="about-ethics-card">
                <div className="about-ethics-icon-box">
                  <FileCheck2 className="w-5 h-5 text-emerald-700" />
                </div>
                <h3 className="about-ethics-title">1. Ground-Truth Verification</h3>
                <p className="about-ethics-desc">
                  Every business listing undergoes manual verification. We confirm active phone numbers, physical storefront GPS coordinates, and owner consent before publishing. We do not scrape random data or host ghost listings.
                </p>
              </div>

              <div className="about-ethics-card">
                <div className="about-ethics-icon-box">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                </div>
                <h3 className="about-ethics-title">2. Zero-Plagiarism & Original Content</h3>
                <p className="about-ethics-desc">
                  Our town overviews, place guides, and business descriptions are written originally in-house with localized knowledge in English and Marathi (मराठी). We preserve authentic regional trade names, landmarks, and route directions.
                </p>
              </div>

              <div className="about-ethics-card">
                <div className="about-ethics-icon-box">
                  <Lock className="w-5 h-5 text-emerald-700" />
                </div>
                <h3 className="about-ethics-title">3. Privacy & User Data Protection</h3>
                <p className="about-ethics-desc">
                  We never sell merchant or user data to third-party telemarketers. Customer-to-business contact happens directly through standard phone calls and WhatsApp without intermediate call recordings or intrusive tracker walls.
                </p>
              </div>

              <div className="about-ethics-card">
                <div className="about-ethics-icon-box">
                  <Mail className="w-5 h-5 text-emerald-700" />
                </div>
                <h3 className="about-ethics-title">4. Corrections & Grievance Mechanism</h3>
                <p className="about-ethics-desc">
                  If any business information changes, or if an owner wishes to update or remove details, we process requests within 24–48 hours. Direct editorial inquiries can be emailed to <strong>omshinde0412@gmail.com</strong>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. COMPARISON: THE AGGREGATOR TRAP VS GAAVCONNECT */}
        <section className="about-comparison-section">
          <div className="about-container">
            <div className="about-section-header text-center">
              <span className="about-section-eyebrow">THE LOCAL COMMERCE GAP</span>
              <h2 className="about-section-title">Why Traditional Aggregator Apps Fail Rural Towns</h2>
              <p className="about-section-subtitle">
                How GaavConnect provides a fair, direct, and sustainable alternative for businesses in Nashik District.
              </p>
            </div>

            <div className="about-comparison-grid">
              {/* Card 1: Aggregator Model */}
              <div className="about-comparison-card about-card-aggregator">
                <div className="about-comp-header">
                  <div className="about-comp-icon-wrap text-rose-600 bg-rose-50 border border-rose-200">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="about-comp-title">Corporate Aggregator Apps</h3>
                    <span className="about-comp-badge text-rose-700 bg-rose-100">The Middleman Trap</span>
                  </div>
                </div>

                <ul className="about-comp-list">
                  <li>
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span><strong>20% to 30% commission</strong> sliced from thin business profits.</span>
                  </li>
                  <li>
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span><strong>Customer phone numbers masked</strong> — businesses cannot build long-term relationships.</span>
                  </li>
                  <li>
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span><strong>Ghoti & Igatpuri neglected</strong> as &ldquo;out of service area&rdquo; or unviable.</span>
                  </li>
                  <li>
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span><strong>High recurring lock-in fees</strong> with zero personalized regional support.</span>
                  </li>
                </ul>
              </div>

              {/* Card 2: GaavConnect Model */}
              <div className="about-comparison-card about-card-gaavconnect">
                <div className="about-comp-header">
                  <div className="about-comp-icon-wrap text-emerald-600 bg-emerald-50 border border-emerald-200">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="about-comp-title">The GaavConnect Regional Model</h3>
                    <span className="about-comp-badge text-emerald-700 bg-emerald-100">Zero Commission · 100% Direct</span>
                  </div>
                </div>

                <ul className="about-comp-list">
                  <li>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>0% Commission</strong> — business owners keep every rupee customers pay.</span>
                  </li>
                  <li>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Direct phone calls & WhatsApp</strong> with one tap from any smartphone.</span>
                  </li>
                  <li>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Hyper-targeted</strong> to Ghoti, Igatpuri, NH-160 highway commuters & Nashik.</span>
                  </li>
                  <li>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Daily social features</strong> on official Instagram <strong>@gaavconnect.in</strong>.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 7. OUR FOUR CORE PILLARS */}
        <section className="about-pillars-section">
          <div className="about-container">
            <div className="about-section-header text-center">
              <span className="about-section-eyebrow">WHAT WE STAND FOR</span>
              <h2 className="about-section-title">The Four Pillars of GaavConnect</h2>
              <p className="about-section-subtitle">
                Everything we build is designed to protect local pride and drive direct business revenue.
              </p>
            </div>

            <div className="about-pillars-grid">
              <div className="about-pillar-card">
                <div className="about-pillar-icon-box">
                  <Phone className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="about-pillar-title">Direct Contact First</h3>
                <p className="about-pillar-desc">
                  No forms, no intermediary call centres. Customers tap once to call the owner or start a WhatsApp chat to check menu prices, hotel room availability, or store timings.
                </p>
              </div>

              <div className="about-pillar-card">
                <div className="about-pillar-icon-box">
                  <Compass className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="about-pillar-title">NH-160 Highway Corridor</h3>
                <p className="about-pillar-desc">
                  Thousands of travelers commute between Mumbai and Nashik daily. We guide them directly to authentic highway family dhabas, 24/7 puncture and mechanical services, and farmstays in Ghoti & Igatpuri.
                </p>
              </div>

              <div className="about-pillar-card">
                <div className="about-pillar-icon-box">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="about-pillar-title">Zero-Commission Policy</h3>
                <p className="about-pillar-desc">
                  We believe charging 25% from a local family business is unsustainable. Free business submissions are free forever. Only optional top sponsored ads are paid.
                </p>
              </div>

              <div className="about-pillar-card">
                <div className="about-pillar-icon-box">
                  <InstagramIcon className="w-5 h-5 text-pink-600" />
                </div>
                <h3 className="about-pillar-title">Community & Social Reach</h3>
                <p className="about-pillar-desc">
                  Through our official Instagram community <strong>@gaavconnect.in</strong>, we spotlight regional hidden gems, local jatra festivals, and authentic culinary spots.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 8. REGIONS WE COVER */}
        <section className="about-regions-section">
          <div className="about-container">
            <div className="about-section-header">
              <span className="about-section-eyebrow">REGIONAL REACH</span>
              <h2 className="about-section-title">Towns & Corridors Covered in Nashik District</h2>
              <p className="about-section-subtitle">
                We are actively listing and promoting local establishments across these vibrant regional hubs:
              </p>
            </div>

            <div className="about-regions-grid">
              {displayLocations.map((loc) => (
                <div key={loc.slug || loc.name} className="about-region-card">
                  <div className="about-region-top">
                    <span className="about-region-name">{loc.name}</span>
                    {loc.marathiName ? (
                      <span className="about-region-marathi">{loc.marathiName}</span>
                    ) : null}
                  </div>
                  {loc.tagline ? (
                    <span className="about-region-tag">{loc.tagline}</span>
                  ) : (
                    <span className="about-region-tag">📍 {loc.type || "Regional Hub"}</span>
                  )}
                  <p className="about-region-desc">
                    {loc.description ||
                      `Discover authentic local businesses, stores, and service providers across ${loc.name}.`}
                  </p>
                  <Link href={`/locations/${loc.slug}`} className="about-region-link">
                    <span>Explore {loc.name} Listings</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}

              <div className="about-region-card">
                <div className="about-region-top">
                  <span className="about-region-name">Rural Highway Belts</span>
                  <span className="about-region-marathi">ग्रामीण पट्टा</span>
                </div>
                <span className="about-region-tag">🚗 NH-160 Corridor</span>
                <p className="about-region-desc">
                  Bhavali Dam, Bhagur, Kavathe, Vaitarna backwaters, agricultural clinics, roadside coconut vendors & camping farms.
                </p>
                <Link href="/locations" className="about-region-link">
                  <span>Explore All Locations {totalLocations > 0 ? `(${totalLocations}+)` : ""}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 9. INSTAGRAM COMMUNITY SPOTLIGHT CARD */}
        <section className="about-instagram-section">
          <div className="about-container">
            <div className="about-instagram-card">
              <div className="about-insta-glow" aria-hidden="true" />
              <div className="about-insta-inner">
                <div className="about-insta-copy">
                  <span className="about-insta-badge">
                    <InstagramIcon className="w-3.5 h-3.5 text-pink-400" />
                    OFFICIAL COMMUNITY · @GAAVCONNECT.IN
                  </span>
                  <h3 className="about-insta-title">
                    Follow Our Journey Across Nashik District on Instagram
                  </h3>
                  <p className="about-insta-desc">
                    We regularly feature authentic highway dhabas, misty viewpoints in Igatpuri, hidden rural campsites, and hardworking entrepreneurs. Join our local explorers and help us champion local Maharashtra businesses.
                  </p>
                </div>
                <div className="about-insta-cta-wrap">
                  <a
                    href={platformInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-insta-btn group"
                  >
                    <InstagramIcon className="w-4 h-4 text-pink-300 group-hover:scale-110 transition-transform" />
                    <span>Follow @gaavconnect.in</span>
                    <ArrowUpRight className="w-4 h-4 text-white/60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. BOTTOM CONVERSION CTA CARD */}
        <section className="about-cta-section">
          <div className="about-container">
            <div className="about-cta-card">
              <div className="about-cta-header">
                <span className="about-cta-badge">GET LISTED TODAY</span>
                <h2 className="about-cta-title">
                  Ready to Put Your Business on the Nashik District Map?
                </h2>
                <p className="about-cta-desc">
                  List your shop, dhaba, clinic, or service in under 2 minutes. Free forever, or feature your business at the very top with a Sponsored Ad.
                </p>
              </div>

              <div className="about-cta-actions">
                <Link href="/add-business" className="about-cta-btn-primary">
                  <span>+ List Your Business Free</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                <Link href="/promote" className="about-cta-btn-secondary">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Promote with Sponsored Ads</span>
                </Link>

                <a
                  href={`https://wa.me/919373545169`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-cta-btn-wa"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>WhatsApp Om (+91 9373545169)</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
