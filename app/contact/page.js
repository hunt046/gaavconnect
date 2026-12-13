import Link from "next/link";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import ContactForm from "@/components/contact-form";
import { getStaticPageMetadata } from "@/lib/seo/static-pages";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Store,
  Sparkles,
  FileCheck2,
  HelpCircle,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  MessageSquare,
  Lock,
} from "lucide-react";

export const generateMetadata = () => getStaticPageMetadata("/contact");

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

export default function ContactPage() {
  const founderName = "Om Vilas Shinde";
  const founderEmail = "omshinde0412@gmail.com";
  const founderPersonalInstagram =
    "https://www.instagram.com/_omm.46_?obrf=MWN4Y3RtNXFmcTN5eQ%3D%3D&utm_source=qr";
  const platformInstagram = "https://www.instagram.com/gaavconnect.in/";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": "https://www.gaavconnect.in/contact#page",
        name: "Contact GaavConnect — Verified Support & Founder Desk",
        description:
          "Connect directly with GaavConnect founder Om Vilas Shinde for verified business listings, advertising, and local commerce support in Nashik, Ghoti, and Igatpuri. Email: omshinde0412@gmail.com or Instagram: @gaavconnect.in.",
        url: "https://www.gaavconnect.in/contact",
        mainEntity: {
          "@type": "Organization",
          name: "GaavConnect",
          url: "https://www.gaavconnect.in",
          logo: "https://www.gaavconnect.in/logo-512x512.png",
          contactPoint: [
            {
              "@type": "ContactPoint",
              email: founderEmail,
              contactType: "customer support",
              areaServed: "IN",
              availableLanguage: ["en", "mr", "hi"],
              hoursAvailable: {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                ],
                opens: "09:00",
                closes: "20:00",
              },
            },
          ],
          address: {
            "@type": "PostalAddress",
            streetAddress: "Main Road, Ghoti / Igatpuri",
            addressLocality: "Ghoti",
            addressRegion: "Maharashtra",
            postalCode: "422402",
            addressCountry: "IN",
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.gaavconnect.in" },
          { "@type": "ListItem", position: 2, name: "Contact Helpline", item: "https://www.gaavconnect.in/contact" },
        ],
      },
    ],
  };

  return (
    <div className="contact-page-root">
      <StructuredData data={structuredData} />
      <PublicNavbar />

      <main className="contact-main-wrapper">
        {/* 1. TOP BREADCRUMB */}
        <div className="contact-breadcrumb-wrap">
          <div className="contact-container">
            <nav aria-label="Breadcrumb" className="contact-breadcrumb">
              <Link href="/" className="contact-crumb-link">
                Home
              </Link>
              <span className="contact-crumb-sep">/</span>
              <span className="contact-crumb-current">Contact & Support Helpline</span>
            </nav>
          </div>
        </div>

        {/* 2. HERO SECTION */}
        <section className="contact-hero-section">
          <div className="contact-container">
            <div className="contact-hero-content">
              {/* Live Availability Pill */}
              <div className="contact-live-pill">
                <span className="contact-live-dot" />
                <span>Founder Support Active · Typically Responds in &lt; 15 mins</span>
              </div>

              <h1 className="contact-hero-title">
                We&apos;re Here to Connect, Support &{" "}
                <span className="contact-title-highlight">Empower Your Business.</span>
              </h1>

              <p className="contact-hero-lead">
                Have questions about listing your business, promoting your dhaba or resort on Google, or updating business details? Connect directly with founder <strong>Om Vilas Shinde</strong> — no impersonal bots, no automated call trees.
              </p>

              {/* Fast Action Buttons */}
              <div className="contact-hero-actions">
                <a
                  href={`mailto:${founderEmail}`}
                  className="contact-btn-email-hero"
                  title="Direct founder email correspondence"
                >
                  <Mail className="w-4 h-4 text-emerald-600" />
                  <span>Email: {founderEmail}</span>
                </a>

                <a
                  href={platformInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-btn-insta-hero"
                  title="GaavConnect Official Instagram"
                >
                  <InstagramIcon className="w-4 h-4 text-pink-500" />
                  <span>@gaavconnect.in</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </a>

                <a
                  href={founderPersonalInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-btn-insta-hero"
                  title="Founder Personal Instagram"
                >
                  <InstagramIcon className="w-4 h-4 text-pink-500" />
                  <span>Founder: @_omm.46_</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </div>
            </div>

            {/* Quick Response Commitments */}
            <div className="contact-metrics-grid">
              <div className="contact-metric-item">
                <span className="contact-metric-val">&lt; 2 hrs</span>
                <span className="contact-metric-label">Email &amp; IG Response</span>
                <span className="contact-metric-sub">Direct founder attention</span>
              </div>
              <div className="contact-metric-item">
                <span className="contact-metric-val">0% Comm.</span>
                <span className="contact-metric-label">Verified Listing</span>
                <span className="contact-metric-sub">Direct customer calls</span>
              </div>
              <div className="contact-metric-item">
                <span className="contact-metric-val">24–48 Hrs</span>
                <span className="contact-metric-label">Editorial Corrections</span>
                <span className="contact-metric-sub">Strict verification SLA</span>
              </div>
              <div className="contact-metric-item">
                <span className="contact-metric-val">All India</span>
                <span className="contact-metric-label">Pan-India Directory</span>
                <span className="contact-metric-sub">Cities, towns &amp; highway hubs</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FOUR SPECIALIZED HELP CHANNELS */}
        <section className="contact-channels-section">
          <div className="contact-container">
            <div className="contact-section-header text-center">
              <span className="contact-section-eyebrow">DEDICATED SUPPORT CHANNELS</span>
              <h2 className="contact-section-title">How Can We Help You Today?</h2>
              <p className="contact-section-subtitle">
                Choose the direct channel that fits your immediate requirement for faster turnaround.
              </p>
            </div>

            <div className="contact-channels-grid">
              {/* Channel 1: Verified Listing */}
              <div className="contact-channel-card">
                <div className="contact-channel-icon-box bg-emerald-50 border-emerald-200">
                  <Store className="w-5 h-5 text-emerald-700" />
                </div>
                <h3 className="contact-channel-title">1. List Your Business on GaavConnect</h3>
                <p className="contact-channel-desc">
                  Are you a local shopkeeper, service center, hotel, dhaba owner, or clinic anywhere in India? Get your business indexed on Google with full phone numbers, WhatsApp chat &amp; a printable QR card.
                </p>
                <div className="contact-channel-footer">
                  <Link href="/add-business" className="contact-channel-link">
                    <span>Submit Listing Form</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Channel 2: Sponsored Ads */}
              <div className="contact-channel-card">
                <div className="contact-channel-icon-box bg-amber-50 border-amber-200">
                  <Sparkles className="w-5 h-5 text-amber-700" />
                </div>
                <h3 className="contact-channel-title">2. Sponsored Ads &amp; #1 Top Ranking</h3>
                <p className="contact-channel-desc">
                  Want guaranteed high-visibility placement on top of search results and highway traveler discovery pages? Explore our 7, 14, and 30-day sponsored ad campaigns.
                </p>
                <div className="contact-channel-footer">
                  <Link href="/promote" className="contact-channel-link text-amber-700 hover:text-amber-800">
                    <span>View Promotion Plans</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Channel 3: Editorial Updates (AdSense Safe) */}
              <div className="contact-channel-card">
                <div className="contact-channel-icon-box bg-blue-50 border-blue-200">
                  <FileCheck2 className="w-5 h-5 text-blue-700" />
                </div>
                <h3 className="contact-channel-title">3. Data Updates &amp; Corrections</h3>
                <p className="contact-channel-desc">
                  Changed your phone number, relocated your storefront, or want to update operating hours? We process and publish verified data modifications within 24–48 hours.
                </p>
                <div className="contact-channel-footer">
                  <a
                    href={`mailto:${founderEmail}?subject=Listing%20Correction%20Request`}
                    className="contact-channel-link text-blue-700 hover:text-blue-800"
                  >
                    <span>Email Editorial Desk</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Channel 4: Social & Community */}
              <div className="contact-channel-card">
                <div className="contact-channel-icon-box bg-pink-50 border-pink-200">
                  <InstagramIcon className="w-5 h-5 text-pink-700" />
                </div>
                <h3 className="contact-channel-title">4. Travel &amp; Food Collabs</h3>
                <p className="contact-channel-desc">
                  We regularly feature authentic Maharashtra dhabas, Kasara Ghat viewpoints, and rural stays on Instagram. Connect with our creator team for a spotlight feature.
                </p>
                <div className="contact-channel-footer">
                  <a
                    href={platformInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-channel-link text-pink-700 hover:text-pink-800"
                  >
                    <span>Follow @gaavconnect.in</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. TWO-COLUMN INTERACTIVE HUB: FORM & FOUNDER OFFICE CARD */}
        <section className="contact-hub-section">
          <div className="contact-container">
            <div className="contact-hub-grid">
              {/* Left Column: Interactive Contact Form Client */}
              <div className="contact-hub-form-col">
                <ContactForm />
              </div>

              {/* Right Column: Verified Founder & Physical Office Info */}
              <div className="contact-hub-info-col">
                {/* Founder Studio Profile Card */}
                <div className="contact-founder-profile-card">
                  <div className="contact-founder-photo-row">
                    <div className="contact-founder-avatar-wrap">
                      <img
                        src="/om-shinde-founder.jpg"
                        alt="Om Vilas Shinde — Founder of GaavConnect"
                        className="contact-founder-avatar-img"
                        width={96}
                        height={96}
                      />
                      <span className="contact-founder-badge-dot">
                        <BadgeCheck className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                      </span>
                    </div>

                    <div className="contact-founder-id">
                      <span className="contact-founder-tag">FOUNDER &amp; CEO</span>
                      <h4 className="contact-founder-name">{founderName}</h4>
                      <p className="contact-founder-role">Lead Architect &amp; Publisher</p>
                    </div>
                  </div>

                  <p className="contact-founder-quote">
                    &ldquo;Every local business in Maharashtra deserves a verified, honest digital presence without expensive corporate brokers. You can contact me directly anytime.&rdquo;
                  </p>

                  <div className="contact-founder-direct-links">
                    <a
                      href="tel:+919373545169"
                      className="contact-founder-link contact-flink-email"
                    >
                      <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Helpline: +91 9373545169</span>
                      <ArrowUpRight className="w-3.5 h-3.5 ml-auto text-emerald-500" />
                    </a>

                    <a
                      href="tel:+919850461763"
                      className="contact-founder-link contact-flink-email"
                    >
                      <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Helpline 2: +91 9850461763</span>
                      <ArrowUpRight className="w-3.5 h-3.5 ml-auto text-emerald-500" />
                    </a>

                    <a
                      href={`mailto:${founderEmail}`}
                      className="contact-founder-link contact-flink-email"
                    >
                      <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{founderEmail}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 ml-auto text-emerald-500" />
                    </a>

                    <a
                      href={platformInstagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-founder-link contact-flink-insta"
                    >
                      <InstagramIcon className="w-4 h-4 text-pink-600 shrink-0" />
                      <span>Platform IG: @gaavconnect.in</span>
                      <ArrowUpRight className="w-3.5 h-3.5 ml-auto text-pink-500" />
                    </a>

                    <a
                      href={founderPersonalInstagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-founder-link contact-flink-insta"
                    >
                      <InstagramIcon className="w-4 h-4 text-pink-600 shrink-0" />
                      <span>Personal IG: @_omm.46_</span>
                      <ArrowUpRight className="w-3.5 h-3.5 ml-auto text-pink-500" />
                    </a>
                  </div>
                </div>

                {/* Physical Operating Office & Hours Card */}
                <div className="contact-office-card">
                  <h4 className="contact-office-heading">
                    <Building2 className="w-4 h-4 text-emerald-600 inline mr-2" />
                    Headquarters &amp; Physical Office
                  </h4>

                  <div className="contact-office-details">
                    <div className="contact-detail-row">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Registered Operational Location</strong>
                        <p>
                          Main Road, Ghoti / Igatpuri, Nashik District, Maharashtra 422402, India
                        </p>
                      </div>
                    </div>

                    <div className="contact-detail-row">
                      <Clock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Support Operating Hours</strong>
                        <p>Monday – Saturday: 9:00 AM – 8:00 PM IST</p>
                        <p className="text-slate-500 text-xs mt-0.5">Sunday: 10:00 AM – 4:00 PM IST (WhatsApp Only)</p>
                      </div>
                    </div>

                    <div className="contact-detail-row">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Publisher Privacy Commitment</strong>
                        <p>
                          We never sell your phone number or email to telemarketers. Customer communication is 100% direct and tracker-free.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. FREQUENTLY ASKED QUESTIONS */}
        <section className="contact-faq-section">
          <div className="contact-container">
            <div className="contact-section-header text-center">
              <span className="contact-section-eyebrow">COMMON INQUIRIES</span>
              <h2 className="contact-section-title">Frequently Asked Questions</h2>
              <p className="contact-section-subtitle">
                Quick answers regarding listings, verification timelines, and business promotion.
              </p>
            </div>

            <div className="contact-faq-grid">
              <div className="contact-faq-card">
                <div className="contact-faq-q">
                  <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <h4>How does business listing and verification work on GaavConnect?</h4>
                </div>
                <p className="contact-faq-a">
                  GaavConnect is committed to supporting local merchants with verified profiles, full contact numbers, photos, Google Maps pins, and 0% commission on customer calls or sales. Onboarding carries a small nominal verification &amp; listing fee shared directly upon inquiry.
                </p>
              </div>

              <div className="contact-faq-card">
                <div className="contact-faq-q">
                  <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <h4>How long does it take for my listing to get verified and published?</h4>
                </div>
                <p className="contact-faq-a">
                  Our team typically verifies new submissions within 24 to 48 hours. We confirm active phone numbers and GPS coordinates to prevent spam or ghost listings.
                </p>
              </div>

              <div className="contact-faq-card">
                <div className="contact-faq-q">
                  <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <h4>Can I update my phone number, opening hours, or shop photos later?</h4>
                </div>
                <p className="contact-faq-a">
                  Yes. Simply send us an email at omshinde0412@gmail.com or DM us on Instagram (@gaavconnect.in) with your business link and requested changes. We update verified records within 24 hours.
                </p>
              </div>

              <div className="contact-faq-card">
                <div className="contact-faq-q">
                  <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <h4>How can I promote my business to appear #1 on top of search results?</h4>
                </div>
                <p className="contact-faq-a">
                  We offer flexible sponsored promotion plans for 7, 14, or 30 days. Sponsored listings receive top category ranking, special badges, and prominent visibility to highway travelers. Visit our <Link href="/promote" className="text-emerald-700 underline font-semibold">Promotion Hub</Link> for details.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. PUBLISHER COMPLIANCE & GRIEVANCE BANNER (ADSENSE TRUST SHIELD) */}
        <section className="contact-compliance-section">
          <div className="contact-container">
            <div className="contact-compliance-card">
              <div className="contact-compliance-icon">
                <Lock className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="contact-compliance-copy">
                <h4 className="contact-compliance-title">Editorial Transparency &amp; Grievance Redressal</h4>
                <p className="contact-compliance-desc">
                  GaavConnect operates under strict publisher integrity standards. If you identify any inaccurate listing information, intellectual property issues, or wish to report a concern, our grievance team will acknowledge your report within 2 hours and resolve it within 24–48 hours.
                </p>
                <div className="contact-compliance-links">
                  <Link href="/privacy" className="contact-compliance-link">
                    Privacy Policy
                  </Link>
                  <span>·</span>
                  <Link href="/terms" className="contact-compliance-link">
                    Terms of Service
                  </Link>
                  <span>·</span>
                  <Link href="/safety" className="contact-compliance-link">
                    Trust &amp; Safety Guide
                  </Link>
                  <span>·</span>
                  <Link href="/about" className="contact-compliance-link">
                    About the Platform
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
