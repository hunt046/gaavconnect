"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Mail, Sparkles, ChevronDown } from "lucide-react";
import ToolsDropdownMenu from "@/components/tools-dropdown";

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

const NAV_LINKS = [
  { href: "/businesses", label: "Explore" },
  { href: "/categories", label: "Categories" },
  { href: "/categories/real-estate-property", label: "Real Estate", isHot: true },
  { href: "/locations", label: "Locations" },
  { href: "/places", label: "Places" },
  { href: "/guides", label: "Guides" },
  { href: "/events", label: "Events" },
  { href: "/promote", label: "Promote", isPromote: true },
  { href: "/about", label: "About" },
];

export default function PublicNavbar({ activePath = "" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [mobileToolsExpanded, setMobileToolsExpanded] = useState(false);
  const toolsDropdownRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setToolsDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    // 300ms grace window prevents accidental closing when moving cursor across the gap
    hoverTimeoutRef.current = setTimeout(() => {
      setToolsDropdownOpen(false);
    }, 300);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  // Close mobile drawer on route change or Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setToolsDropdownOpen(false);
      }
    }
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // Close tools dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        toolsDropdownRef.current &&
        !toolsDropdownRef.current.contains(event.target)
      ) {
        if (hoverTimeoutRef.current) {
          clearTimeout(hoverTimeoutRef.current);
          hoverTimeoutRef.current = null;
        }
        setToolsDropdownOpen(false);
      }
    }

    if (toolsDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [toolsDropdownOpen]);

  return (
    <>
      <header className="public-navbar">
        <div className="navbar-container">
          {/* Brand Logo */}
          <Link href="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
            <picture>
              <source type="image/svg+xml" srcSet="/gaavconnect-logo.svg" />
              <img
                src="/logo-512x512.png"
                alt="GaavConnect — Local Business Discovery across Maharashtra"
                className="navbar-brand-img"
                width="210"
                height="58"
                loading="eager"
                decoding="async"
              />
            </picture>
          </Link>

          {/* Desktop Navigation */}
          <nav className="navbar-desktop-nav" aria-label="Main navigation">
            {NAV_LINKS.slice(0, 7).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`navbar-link ${activePath === link.href ? "active" : ""}`}
              >
                {link.label}
                {link.isHot && (
                  <span
                    style={{
                      marginLeft: "4px",
                      fontSize: "9px",
                      fontWeight: 800,
                      background: "#d8ed91",
                      color: "#1c3d2e",
                      padding: "1px 5px",
                      borderRadius: "4px",
                      verticalAlign: "middle",
                      display: "inline-block",
                    }}
                  >
                    HOT
                  </span>
                )}
              </Link>
            ))}

            {/* Free Web Tools Dropdown Trigger (iLovePDF Style) */}
            <div
              className="navbar-tools-dropdown-wrapper"
              ref={toolsDropdownRef}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => {
                  if (hoverTimeoutRef.current) {
                    clearTimeout(hoverTimeoutRef.current);
                    hoverTimeoutRef.current = null;
                  }
                  setToolsDropdownOpen((prev) => !prev);
                }}
                className={`navbar-tools-trigger-btn ${toolsDropdownOpen ? "active" : ""}`}
                aria-expanded={toolsDropdownOpen}
                aria-haspopup="true"
                title="Free Online Web Tools"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tools</span>
                <span className="navbar-tools-pill">6+ FREE</span>
                <ChevronDown
                  className={`navbar-tools-chevron ${toolsDropdownOpen ? "open" : ""}`}
                />
              </button>

              {/* Compact Floating Dropdown Popover */}
              {toolsDropdownOpen && (
                <ToolsDropdownMenu
                  onClose={() => {
                    if (hoverTimeoutRef.current) {
                      clearTimeout(hoverTimeoutRef.current);
                      hoverTimeoutRef.current = null;
                    }
                    setToolsDropdownOpen(false);
                  }}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                />
              )}
            </div>

            {NAV_LINKS.slice(7).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`navbar-link ${activePath === link.href ? "active" : ""} ${link.isPromote ? "navbar-link-promote" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions: CTA & Hamburger */}
          <div className="navbar-actions">
            <Link
              href="/tools"
              className="navbar-mobile-tools-pill sm:hidden"
              title="Free Online Tools"
            >
              <span className="pill-bolt">⚡</span>
              <span>Tools</span>
              <span className="pill-free-tag">FREE</span>
            </Link>

            <Link
              href="/add-business"
              className="navbar-cta-btn"
              title="List your business free on GaavConnect"
            >
              <span className="navbar-cta-full">List your business</span>
              <span className="navbar-cta-short">List business</span>
              <span className="navbar-cta-compact">+ List</span>
              <span className="navbar-arrow" aria-hidden="true">↗</span>
            </Link>

            <button
              type="button"
              className={`navbar-hamburger ${menuOpen ? "open" : ""}`}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {menuOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Panel */}
      <aside
        id="mobile-nav-drawer"
        className={`mobile-drawer ${menuOpen ? "open" : ""}`}
        aria-hidden={!menuOpen}
        role="dialog"
        aria-label="Mobile Navigation"
      >
        <div className="mobile-drawer-header">
          <Link href="/" onClick={() => setMenuOpen(false)} className="mobile-drawer-logo">
            <picture>
              <source type="image/svg+xml" srcSet="/gaavconnect-logo.svg" />
              <img
                src="/logo-512x512.png"
                alt="GaavConnect — Local Business Discovery across Maharashtra"
                width="180"
                height="50"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </Link>
          <button
            type="button"
            className="mobile-drawer-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        <div className="mobile-drawer-body">
          <div className="mobile-drawer-badge">
            <span className="badge-dot" /> Maharashtra • Nashik • Pune • Mumbai
          </div>

          <nav className="mobile-drawer-links" aria-label="Mobile navigation links">
            <Link
              href="/businesses"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/businesses" ? "active" : ""}`}
            >
              <span className="item-icon">⌕</span>
              <span className="item-text">
                <strong>Explore Businesses</strong>
                <small>Shops, food, stays & services</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/promote"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item mobile-nav-promote ${activePath === "/promote" ? "active" : ""}`}
            >
              <span className="item-icon">✦</span>
              <span className="item-text">
                <strong>Promote Your Business</strong>
                <small>Sponsored Ads & Top Placements</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/categories/real-estate-property"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/categories/real-estate-property" ? "active" : ""}`}
              style={{
                background: "linear-gradient(90deg, rgba(216, 237, 145, 0.22) 0%, rgba(216, 237, 145, 0.05) 100%)",
                borderLeft: "3px solid #1c3d2e",
              }}
            >
              <span className="item-icon">🏡</span>
              <span className="item-text">
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <strong>Real Estate &amp; Land</strong>
                  <span
                    style={{
                      fontSize: "9px",
                      fontWeight: 800,
                      background: "#1c3d2e",
                      color: "#d8ed91",
                      padding: "1px 5px",
                      borderRadius: "4px",
                    }}
                  >
                    HOT
                  </span>
                </span>
                <small>Buy &amp; Sell Land in Igatpuri &amp; Vaitarna</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/categories"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/categories" ? "active" : ""}`}
            >
              <span className="item-icon">◈</span>
              <span className="item-text">
                <strong>Categories</strong>
                <small>Food, healthcare, retail, stays</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/locations"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/locations" ? "active" : ""}`}
            >
              <span className="item-icon">⌖</span>
              <span className="item-text">
                <strong>Locations</strong>
                <small>Nashik, Pune, Mumbai, Thane &amp; towns</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/places"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/places" ? "active" : ""}`}
            >
              <span className="item-icon">🏞️</span>
              <span className="item-text">
                <strong>Places & Attractions</strong>
                <small>Viewpoints, forts, dams & waterfalls</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/guides"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/guides" ? "active" : ""}`}
            >
              <span className="item-icon">📖</span>
              <span className="item-text">
                <strong>Local Guides</strong>
                <small>Practical tips before you visit</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/events"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/events" ? "active" : ""}`}
            >
              <span className="item-icon">📅</span>
              <span className="item-text">
                <strong>Events & Gatherings</strong>
                <small>Bazaars, festivals & local happenings</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <div className="mobile-tools-accordion-wrapper">
              <button
                type="button"
                onClick={() => setMobileToolsExpanded((prev) => !prev)}
                className={`mobile-nav-item mobile-nav-tools ${mobileToolsExpanded ? "expanded" : ""}`}
                aria-expanded={mobileToolsExpanded}
              >
                <span className="item-icon">⚡</span>
                <span className="item-text">
                  <strong>Free Online Web Tools</strong>
                  <small>Aadhaar, Merge PDF, Photo Resizer & Speed</small>
                </span>
                <span className="mobile-tools-badge">6+ FREE</span>
                <ChevronDown
                  className={`mobile-tools-chevron ${mobileToolsExpanded ? "open" : ""}`}
                />
              </button>

              {mobileToolsExpanded && (
                <div className="mobile-tools-sublist">
                  <Link
                    href="/tools/id-card-combiner"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">🪪</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>Aadhaar Front & Back Combiner</strong>
                      <small>Merge ID cards on single A4 sheet (Viral)</small>
                    </div>
                  </Link>
                  <Link
                    href="/tools/merge-pdf"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">📑</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>Merge PDF Files Online</strong>
                      <small>Combine marksheets & certificates (100% Free)</small>
                    </div>
                  </Link>
                  <Link
                    href="/tools/photo-resizer"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">📸</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>Photo & Signature Resizer</strong>
                      <small>MPSC, Police Bharti, SSC (&lt;50KB / &lt;20KB)</small>
                    </div>
                  </Link>
                  <Link
                    href="/tools/compress-pdf"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">🗜️</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>Compress PDF Online</strong>
                      <small>Under 2MB / 500KB for portal forms</small>
                    </div>
                  </Link>
                  <Link
                    href="/tools/jpg-to-pdf"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">📄</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>JPG to PDF Converter</strong>
                      <small>Photos to clean A4 PDF documents</small>
                    </div>
                  </Link>
                  <Link
                    href="/tools/image-compressor"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">🖼️</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>Target KB Image Compressor</strong>
                      <small>Exact 20KB, 50KB, 100KB, or slider</small>
                    </div>
                  </Link>
                  <Link
                    href="/tools/passport-photo"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">🖨️</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>Passport Photo Sheet Maker</strong>
                      <small>4x6 & A4 Print Sheet (8 & 16 Photos)</small>
                    </div>
                  </Link>
                  <Link
                    href="/tools/speed-test"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                  >
                    <span className="mobile-tools-subitem-icon">📶</span>
                    <div className="mobile-tools-subitem-text">
                      <strong>5G Internet Speed Test</strong>
                      <small>Real-time Mbps, Ping & Jitter</small>
                    </div>
                  </Link>
                  <a
                    href="https://www.zapiya.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem"
                    style={{ borderLeft: "3px solid #6366f1" }}
                  >
                    <span className="mobile-tools-subitem-icon">📄</span>
                    <div className="mobile-tools-subitem-text">
                      <strong style={{ color: "#4f46e5" }}>Zapiya Free ATS Resume Builder ↗</strong>
                      <small>Harvard format · 100% Free · 1-Click PDF</small>
                    </div>
                  </a>
                  <Link
                    href="/tools"
                    onClick={() => setMenuOpen(false)}
                    className="mobile-tools-subitem mobile-tools-hub-link"
                  >
                    <span className="mobile-tools-subitem-icon">⚡</span>
                    <div className="mobile-tools-subitem-text">
                      <strong className="text-emerald-700">Explore All Tools Hub (6+) →</strong>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/about"
              onClick={() => setMenuOpen(false)}
              className={`mobile-nav-item ${activePath === "/about" ? "active" : ""}`}
            >
              <span className="item-icon">✦</span>
              <span className="item-text">
                <strong>About GaavConnect</strong>
                <small>Rural-first discovery mission</small>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/how-it-works"
              onClick={() => setMenuOpen(false)}
              className="mobile-nav-item secondary"
            >
              <span className="item-icon">⚙</span>
              <span className="item-text">
                <strong>How It Works</strong>
              </span>
              <span className="item-arrow">→</span>
            </Link>

            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="mobile-nav-item secondary"
            >
              <span className="item-icon">✉</span>
              <span className="item-text">
                <strong>Contact & Support</strong>
              </span>
              <span className="item-arrow">→</span>
            </Link>
          </nav>

          <div className="mobile-drawer-cta">
            <Link
              href="/promote"
              onClick={() => setMenuOpen(false)}
              className="mobile-promote-btn"
            >
              <Sparkles className="w-4 h-4 inline mr-1 text-emerald-600" />
              Promote with Sponsored Ads ↗
            </Link>
            <Link
              href="/add-business"
              onClick={() => setMenuOpen(false)}
              className="mobile-add-btn"
            >
              + List your business for free ↗
            </Link>
            <div className="mobile-drawer-founder-contact">
              <span className="mobile-founder-label">Founder: Om Vilas Shinde · Contact:</span>
              <div className="mobile-founder-actions">
                <a
                  href="mailto:omshinde0412@gmail.com"
                  className="mobile-founder-call"
                >
                  <Mail className="w-3.5 h-3.5 inline mr-1 text-emerald-600" /> Email
                </a>
                <a
                  href="https://www.instagram.com/gaavconnect.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-founder-insta"
                >
                  <InstagramIcon className="w-3.5 h-3.5 inline mr-1 text-pink-300" /> Instagram
                </a>
              </div>
            </div>
            <p className="mobile-cta-note">Empowering local businesses across Nashik, Pune, Mumbai &amp; Maharashtra.</p>
          </div>
        </div>

        <div className="mobile-drawer-footer">
          <span>Every business. Every location. Connected.</span>
        </div>
      </aside>
    </>
  );
}
