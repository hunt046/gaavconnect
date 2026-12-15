"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Phone,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Layers,
  Smartphone,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  Send,
  BadgeCheck,
  Terminal,
  Database,
  Gauge,
  HelpCircle,
  ChevronDown,
  Lock,
} from "lucide-react";

const PHONE_1 = "+919373545169";
const PHONE_1_DISPLAY = "+91 93735 45169";
const PHONE_2 = "+919850461763";
const PHONE_2_DISPLAY = "+91 98504 61763";
const WHATSAPP_NUMBER = "919373545169";

const TECH_STACK = [
  "Next.js 16 (App Router)",
  "React 19",
  "Node.js & REST APIs",
  "MongoDB Atlas",
  "Razorpay Webhooks",
  "Android / PWA",
  "Schema.org & /llms.txt",
  "Vercel Edge CDN",
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Architecture & Scope",
    desc: "15-minute discovery call to lock features, domain, SEO keywords, and fixed delivery date.",
  },
  {
    step: "02",
    title: "UI/UX & Live Staging",
    desc: "We deploy a live staging URL within 72 hours so you test every screen on your own phone.",
  },
  {
    step: "03",
    title: "Production & SEO",
    desc: "Full Next.js SSR, Schema.org JSON-LD, XML sitemaps, Razorpay, and Core Web Vitals tuning.",
  },
  {
    step: "04",
    title: "100% Code Handover",
    desc: "Domain, Git repository, analytics, and customer leads stay 100% in your name. Zero lock-in.",
  },
];

const LIVE_PROOFS = [
  {
    badge: "CASE STUDY 01 · REAL ESTATE",
    title: "Real Estate & Land Portal",
    desc: "Full-stack property showcase with interactive Guntha/Sq.Ft calculator, YouTube embeds, Maps pins, and WhatsApp lead funnels.",
    href: "/categories/real-estate-property",
    metric: "99/100 SEO · Live Buyer Calls",
    stack: "Next.js · MongoDB · JSON-LD",
  },
  {
    badge: "CASE STUDY 02 · MERCHANT SAAS",
    title: "1-Page Storefront & QR System",
    desc: "High-converting business page with 1-tap Call/WhatsApp, dynamic QR standee generator, and verified Google rich snippets.",
    href: "/businesses/shree-swami-samartha-tours-travels",
    metric: "<0.8s Load · 0% Commission",
    stack: "SSR · Canvas QR · Schema.org",
  },
  {
    badge: "CASE STUDY 03 · BROWSER APP",
    title: "SafeDocs PDF & Image Engine",
    desc: "Client-side WebAssembly document & image processing suite with Razorpay Pro Pass and server-side quota enforcement.",
    href: "/tools/pdf",
    metric: "100% In-Browser · Razorpay Pro",
    stack: "WebAssembly · Razorpay · Edge",
  },
];

const PACKAGES = [
  {
    id: "launch_site",
    name: "Launch Business Website",
    price: "₹14,999",
    timeline: "5–7 Days Delivery",
    bestFor: "Clinics, Consultants, CA Firms, Architects & Local Brands",
    features: [
      "Custom Next.js Website on Your Own Domain (.in / .com)",
      "Google Schema.org JSON-LD + Technical SEO Setup",
      "1-Tap Call, WhatsApp & Inquiry Lead Capture",
      "Mobile-First Core Web Vitals (<1s Load)",
      "100% Source Code & Domain Ownership",
    ],
    highlighted: false,
  },
  {
    id: "growth_booking",
    name: "Booking & Razorpay Store",
    price: "₹24,999",
    timeline: "7–10 Days Delivery",
    bestFor: "Hotels, Resorts, Clinics, Coaching & E-Commerce Brands",
    features: [
      "Everything in Launch + Razorpay Payment Checkout",
      "Custom Admin Dashboard to Manage Orders & Leads",
      "Automated WhatsApp & Email Booking Confirmations",
      "AI Search (/llms.txt) + Dynamic XML Sitemap",
      "0% Commission Per Order — Direct Merchant Payout",
    ],
    highlighted: true,
  },
  {
    id: "real_estate_portal",
    name: "Real Estate / Plot Showcase",
    price: "₹29,999",
    timeline: "10 Days Delivery",
    bestFor: "Builders, NA Plotting Layouts, Land Brokers & Agencies",
    features: [
      "Dedicated Property Pages + YouTube Walkthrough Embeds",
      "Interactive Guntha / Sq.Ft / EMI Budget Calculator",
      "Google Maps Pins + Downloadable Brochure",
      "Micro-Market & Village SEO Optimization",
      "Buyer & Seller Inquiry Forms Linked to WhatsApp",
    ],
    highlighted: false,
  },
  {
    id: "custom_saas_app",
    name: "Custom App / SaaS Platform",
    price: "₹55,000+",
    timeline: "2–5 Weeks Delivery",
    bestFor: "Startups, Android/Web Apps, Multi-Vendor Portals & CRMs",
    features: [
      "Full-Stack Web App + Mobile Companion App (Android/Web)",
      "Custom Role-Based Admin Panel & Database Architecture",
      "Automated Payments, Webhooks & Live Analytics",
      "Dedicated Code Ownership & Production Deployment",
      "Optional Ongoing Scaling & Feature Retainer",
    ],
    highlighted: false,
  },
];

const COST_COMPARISON = [
  {
    category: "Business / Corporate Next.js Website",
    agencyRange: "₹40,000 – ₹1,80,000",
    gaavConnect: "₹14,999 fixed",
    timeline: "5–7 Days",
    note: "Includes domain setup, Google Schema.org & /llms.txt AI SEO",
  },
  {
    category: "E-Commerce / Razorpay Booking Website",
    agencyRange: "₹40,000 – ₹3,50,000+",
    gaavConnect: "₹24,999 fixed",
    timeline: "7–10 Days",
    note: "0% order commission, admin dashboard & WhatsApp alerts",
  },
  {
    category: "Real Estate & NA Plotting Portal",
    agencyRange: "₹75,000 – ₹2,50,000+",
    gaavConnect: "₹29,999 fixed",
    timeline: "10 Days",
    note: "Property pages, Guntha/Sq.Ft calculator, video & Maps",
  },
  {
    category: "Custom SaaS / Web & Mobile App (Android)",
    agencyRange: "₹75,000 – ₹5,00,000+",
    gaavConnect: "₹55,000+",
    timeline: "2–5 Weeks",
    note: "Full-stack database, role-based admin & weekly live builds",
  },
  {
    category: "Annual Maintenance (AMC) & Hosting",
    agencyRange: "12%–15% / yr + ₹15,000",
    gaavConnect: "₹0 Mandatory AMC",
    timeline: "You Own 100%",
    note: "Source code, domain & Razorpay account stay in your name",
  },
];

const ESTIMATOR_ADDONS = [
  { id: "seo", label: "Google + AI (/llms.txt) SEO", price: 0, included: true },
  { id: "razorpay", label: "Razorpay Checkout", price: 6000 },
  { id: "admin", label: "Custom Admin Dashboard", price: 5000 },
  { id: "android", label: "Android Companion App", price: 25000 },
];

const SERVICE_CITIES = [
  "Nashik",
  "Pune",
  "Mumbai",
  "Thane",
  "Bengaluru",
  "Delhi NCR",
  "Surat",
  "Nagpur",
];

const FAQS = [
  {
    q: "What is the website development cost in India in 2026?",
    a: "In India, typical agencies charge ₹40,000 to ₹1,80,000+ for custom Next.js business websites plus 12%–15% annual maintenance. GaavConnect Studio builds high-speed, server-rendered Next.js websites at transparent fixed rates: ₹14,999 for a Launch Business Website, ₹24,999 for a Razorpay Booking/Storefront portal, ₹29,999 for a Real Estate & Plotting Portal, and ₹55,000+ for custom SaaS or Mobile Apps.",
  },
  {
    q: "How much does an e-commerce or Razorpay booking website cost?",
    a: "While standard Indian agencies quote ₹40,000 to ₹3,50,000+ for custom e-commerce, GaavConnect Studio delivers a complete Razorpay-integrated booking or e-commerce website with admin dashboard, order tracking, and Google + AI SEO for ₹24,999 fixed in 7–10 days — with 0% commission per order.",
  },
  {
    q: "How much does mobile app development cost in Pune, Nashik or Mumbai?",
    a: "Hybrid mobile apps in Pune, Nashik, and Mumbai typically cost ₹75,000–₹1,50,000 at agencies and ₹2,00,000–₹5,00,000+ for custom native builds. GaavConnect Studio starts custom web + Android companion apps at ₹55,000+ with direct database backend, push/WhatsApp alerts, and weekly live staging builds.",
  },
  {
    q: "What is the difference between WordPress templates and custom Next.js websites?",
    a: "Generic WordPress templates rely on heavy plugins that slow down mobile Core Web Vitals, get hacked easily, and struggle in modern AI search. Custom Next.js App Router websites load in under 1 second, output clean Schema.org JSON-LD + /llms.txt feeds, and rank higher on Google and ChatGPT/Perplexity without bloated plugin fees.",
  },
  {
    q: "How fast can you launch my website or portal?",
    a: "Standard business websites go live in 5–7 days, Razorpay booking & real estate portals take 7–10 days, and custom full-stack apps ship with weekly live staging previews from week 1.",
  },
  {
    q: "Will my website actually rank on Google and AI tools like ChatGPT?",
    a: "Yes. Every site is engineered with server-rendered Next.js, Schema.org structured data, semantic keywords, dynamic XML & image sitemaps, and clean /llms.txt AI feeds — the exact stack powering GaavConnect.in's own live Google & local rankings.",
  },
  {
    q: "Can I see real live examples of your work before paying?",
    a: "Yes — explore https://www.gaavconnect.in/categories/real-estate-property (custom Real Estate portal + Land Calculator), https://www.gaavconnect.in/businesses/shree-swami-samartha-tours-travels (Storefront + QR Standee), and https://www.gaavconnect.in/tools/pdf live on your phone.",
  },
  {
    q: "Do I own my domain, source code, and customer leads with zero AMC lock-in?",
    a: "100%. Your domain, source code repository, Google Analytics, Razorpay merchant account, and every customer lead stay directly in your control with zero middleman cut and zero mandatory annual AMC lock-in.",
  },
];

export default function WebDevelopmentView() {
  const [selectedAddons, setSelectedAddons] = useState(["seo"]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    businessName: "",
    packageChoice: "Booking & Razorpay Store (₹24,999)",
    projectType: "Website + SEO",
    timeline: "Within 7–10 Days",
    notes: "",
  });

  const estimatedTotal = useMemo(() => {
    const base = 14999;
    const extras = ESTIMATOR_ADDONS.reduce(
      (sum, item) => (selectedAddons.includes(item.id) ? sum + item.price : sum),
      0
    );
    return base + extras;
  }, [selectedAddons]);

  const toggleAddon = (id) => {
    if (id === "seo") return;
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectPackage = (pkg) => {
    setForm((prev) => ({
      ...prev,
      packageChoice: `${pkg.name} (${pkg.price})`,
    }));
    const el = document.getElementById("project-quote");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.phone.trim()) {
      alert("Please enter your phone or WhatsApp number so we can call you back.");
      return;
    }
    const addonLabels = ESTIMATOR_ADDONS.filter((a) => selectedAddons.includes(a.id))
      .map((a) => a.label)
      .join(", ");
    const text = [
      "*New Software / Website Inquiry — GaavConnect Studio*",
      `Name: ${form.name || "Not provided"}`,
      `Phone: ${form.phone}`,
      `Business: ${form.businessName || "Not provided"}`,
      `Package: ${form.packageChoice}`,
      `Selected Modules: ${addonLabels} (Est. ₹${estimatedTotal.toLocaleString("en-IN")})`,
      `Timeline: ${form.timeline}`,
      form.notes ? `Details: ${form.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="bg-[#f8fafc] text-slate-900">
      {/* 1. ENTERPRISE SOFTWARE STUDIO HERO (DARK OBSIDIAN) */}
      <header className="relative overflow-hidden bg-[#090d16] text-white border-b border-slate-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/3 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-300"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>GAAVCONNECT DIGITAL STUDIO</span>
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-[11px] font-medium text-slate-300"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Nashik · Pune · Mumbai · All India</span>
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.08]">
                Custom Next.js Websites, Mobile Apps &amp;{" "}
                <span className="text-emerald-400">Google #1 SEO Systems</span>.
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                We engineer production-grade software—not bloated WordPress templates. Get{" "}
                <strong className="text-white">sub-second load speeds</strong>,{" "}
                <strong className="text-white">Razorpay payment gateways</strong>,{" "}
                <strong className="text-white">Real Estate portals</strong>, and{" "}
                <strong className="text-white">Google + AI Search SEO</strong> with 100% source code ownership.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`tel:${PHONE_1}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
                  style={{ textDecoration: "none" }}
                >
                  <Phone className="h-4 w-4" />
                  <span>Call {PHONE_1_DISPLAY}</span>
                </a>
                <a
                  href={`tel:${PHONE_2}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 text-sm font-bold text-white transition hover:border-slate-500 hover:bg-slate-800"
                  style={{ textDecoration: "none" }}
                >
                  <Phone className="h-4 w-4 text-emerald-400" />
                  <span>Call {PHONE_2_DISPLAY}</span>
                </a>
                <a
                  href="#project-quote"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/20"
                  style={{ textDecoration: "none" }}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Book Discovery Call</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              {/* Quick Jump Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                {[
                  { href: "#proof", label: "Case Studies" },
                  { href: "#packages", label: "Fixed Packages (₹14,999+)" },
                  { href: "#cost-comparison", label: "2026 Cost Benchmark" },
                  { href: "#faqs", label: "FAQs" },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 font-medium text-slate-300 transition hover:border-emerald-500/40 hover:text-white"
                    style={{ textDecoration: "none" }}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Right: Live Engineering Architecture & Telemetry Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5 sm:p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span
                      className="ml-2 text-xs text-slate-400"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      gaavconnect.studio — production
                    </span>
                  </div>
                  <span
                    className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    99.9% SLA
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Gauge className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Core Web Vitals</span>
                    </div>
                    <div
                      className="mt-1 text-xl font-bold text-white"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      99 / 100
                    </div>
                    <div className="text-[11px] text-emerald-400">&lt;0.8s mobile load</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Database className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Code &amp; Domain</span>
                    </div>
                    <div
                      className="mt-1 text-xl font-bold text-white"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      100% Yours
                    </div>
                    <div className="text-[11px] text-slate-400">Zero AMC lock-in</div>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Lead Systems Architect</span>
                    <span className="font-bold text-white">Om Vilas Shinde</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Direct Staging Preview</span>
                    <span className="font-semibold text-emerald-400">Within 72 Hours</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Payment &amp; SEO Stack</span>
                    <span className="font-semibold text-slate-200">Razorpay + /llms.txt</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tech Stack Strip */}
          <div className="mt-10 border-t border-slate-800/80 pt-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-2"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                ENGINEERING STACK:
              </span>
              {TECH_STACK.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-300"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* 2. 4-STEP ENGINEERING PROCESS */}
        <section>
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span
                className="text-[11px] font-bold uppercase tracking-wider text-emerald-700"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                How We Deliver
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Transparent 4-Step Software Engineering Process
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md">
              Built like a product engineering team—clear milestones, live staging URLs, and full handover.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <span
                  className="inline-block rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-emerald-400"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-base font-extrabold text-slate-950">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ENGINEERING CASE STUDIES */}
        <section id="proof" className="scroll-mt-20">
          <div className="mb-7">
            <span
              className="text-[11px] font-bold uppercase tracking-wider text-emerald-700"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              Production Case Studies
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Test Our Live Production Systems
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Don&apos;t rely on mockups. Open any live module below to inspect our speed, UI, and SEO architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {LIVE_PROOFS.map((proof) => (
              <Link
                key={proof.href}
                href={proof.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
                style={{ textDecoration: "none" }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-700"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {proof.badge}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700" />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-950 group-hover:text-emerald-800">
                    {proof.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{proof.desc}</p>
                </div>
                <div className="mt-5 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div
                    className="text-[11px] text-slate-500"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    {proof.stack}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-700">{proof.metric}</span>
                    <span className="font-bold text-slate-900 group-hover:underline">Inspect Live →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. FIXED-PRICE TRANSPARENT PACKAGES */}
        <section id="packages" className="scroll-mt-20">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span
              className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-2"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              Fixed-Scope Engineering Packages (INR)
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              Transparent Pricing Built for ROI
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Clear deliverables, fast staging previews, and 100% ownership of your code, domain &amp; customer leads.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition ${
                  pkg.highlighted
                    ? "border-emerald-500 bg-[#090d16] text-white shadow-xl"
                    : "border-slate-200 bg-white text-slate-900"
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <span
                      className={`inline-block rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        pkg.highlighted
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-100 text-slate-700"
                      }`}
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {pkg.timeline}
                    </span>
                    <h3 className="mt-2.5 text-lg font-extrabold">{pkg.name}</h3>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span
                        className="text-3xl font-extrabold tracking-tight"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {pkg.price}
                      </span>
                      <span className={`text-xs ${pkg.highlighted ? "text-slate-400" : "text-slate-500"}`}>
                        one-time
                      </span>
                    </div>
                    <p className={`mt-2 text-xs ${pkg.highlighted ? "text-slate-300" : "text-slate-600"}`}>
                      {pkg.bestFor}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2 text-xs">
                    {pkg.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            pkg.highlighted ? "text-emerald-400" : "text-emerald-600"
                          }`}
                        />
                        <span className={pkg.highlighted ? "text-slate-200" : "text-slate-700"}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg)}
                  className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition cursor-pointer ${
                    pkg.highlighted
                      ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  <span>Select &amp; Get Quote</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 5. 2026 WEBSITE & APP DEVELOPMENT COST COMPARISON IN INDIA */}
        <section id="cost-comparison" className="scroll-mt-20">
          <div className="mb-6 text-center max-w-3xl mx-auto">
            <span
              className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-2"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              2026 India Market Benchmark
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              Website &amp; Mobile App Development Cost in India: Agency vs GaavConnect Studio
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Compare typical Pune, Nashik &amp; Mumbai agency quotes against our direct fixed-price Next.js &amp; Android builds.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:hidden">
            {COST_COMPARISON.map((row) => (
              <div key={row.category} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
                <div className="font-extrabold text-slate-950 text-sm">{row.category}</div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <span className="block text-[10px] font-bold uppercase text-slate-500">Typical Agency</span>
                    <span className="font-bold text-slate-700">{row.agencyRange}</span>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                    <span className="block text-[10px] font-bold uppercase text-emerald-800">GaavConnect Studio</span>
                    <span className="font-extrabold text-emerald-950">{row.gaavConnect}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                  <span className="font-bold text-slate-800">{row.timeline}</span>
                  <span>{row.note}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="py-4 px-5">Project Scope</th>
                  <th className="py-4 px-5">Typical India Agency</th>
                  <th className="py-4 px-5 bg-emerald-50/80 text-emerald-950">GaavConnect Studio</th>
                  <th className="py-4 px-5">Launch Timeline</th>
                  <th className="py-4 px-5">What&apos;s Included</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {COST_COMPARISON.map((row) => (
                  <tr key={row.category} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-5 font-bold text-slate-950">{row.category}</td>
                    <td className="py-4 px-5 text-slate-600">{row.agencyRange}</td>
                    <td className="py-4 px-5 bg-emerald-50/40 font-extrabold text-emerald-900">{row.gaavConnect}</td>
                    <td className="py-4 px-5 font-semibold text-slate-800">{row.timeline}</td>
                    <td className="py-4 px-5 text-xs text-slate-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. INTERACTIVE SCOPE ESTIMATOR + PROJECT BRIEF */}
        <section id="project-quote" className="scroll-mt-20">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left: Interactive Estimator */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider text-emerald-700"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Interactive Scope Estimator
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-950">
                    Configure Your Build &amp; Get an Instant Quote
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
                    Toggle the modules you need to estimate your build, then send your brief directly to Lead Architect Om Vilas Shinde.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {ESTIMATOR_ADDONS.map((addon) => {
                    const active = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-bold transition cursor-pointer ${
                          active
                            ? "border-emerald-500 bg-emerald-50/70 text-emerald-950"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <CheckCircle2
                            className={`h-4 w-4 ${active ? "text-emerald-600" : "text-slate-400"}`}
                          />
                          <span>{addon.label}</span>
                        </span>
                        <span style={{ fontFamily: "var(--font-mono), monospace" }}>
                          {addon.included ? "Included" : `+₹${addon.price.toLocaleString("en-IN")}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-[#090d16] p-4 text-white flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Estimated Project Total</span>
                    <span
                      className="text-2xl font-extrabold text-emerald-400"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      ₹{estimatedTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
                    <Lock className="h-3.5 w-3.5 text-emerald-400" />
                    100% Ownership
                  </span>
                </div>
              </div>

              {/* Right: Quote Form */}
              <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Your Name
                    </span>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Rajesh Patil"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Phone / WhatsApp *
                    </span>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Business / Company Name
                    </span>
                    <input
                      type="text"
                      value={form.businessName}
                      onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                      placeholder="e.g. Sahyadri Developers"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Target Timeline
                    </span>
                    <select
                      value={form.timeline}
                      onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-600 focus:bg-white focus:outline-none"
                    >
                      <option value="Urgent (Within 7 Days)">Urgent (Within 7 Days)</option>
                      <option value="Within 7–10 Days">Within 7–10 Days</option>
                      <option value="2–4 Weeks">2–4 Weeks</option>
                      <option value="Just Exploring Demo & Rates">Just Exploring Demo &amp; Rates</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Project Details / Reference Website
                  </span>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Tell us what you sell, features needed (e.g. Razorpay, Admin Panel, Android App, Real Estate Portal), or your city..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3.5 text-sm font-medium focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </label>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <BadgeCheck className="h-4 w-4 text-emerald-600" />
                    Direct conversation with Lead Architect · Zero middleman
                  </span>
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 cursor-pointer"
                  >
                    <Send className="h-4 w-4 text-emerald-400" />
                    <span>Send Project Brief on WhatsApp</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* 7. FAQS */}
        <section id="faqs" className="max-w-4xl mx-auto scroll-mt-20">
          <div className="text-center mb-7">
            <span
              className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-1"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              Frequently Asked Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              Website, App &amp; SEO Development FAQs
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 sm:p-5 text-sm sm:text-base font-bold text-slate-950 list-none hover:bg-slate-50">
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-t border-slate-100 bg-slate-50/70 px-4 sm:px-5 py-4 text-xs sm:text-sm leading-relaxed text-slate-600">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* 8. CITIES & HIGH-ROI SERVICES SEO HUB */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-3">
              <span
                className="text-[11px] font-bold uppercase tracking-wider text-emerald-700"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                Serving Businesses Across India
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950">
                Website, App &amp; SEO Development for Nashik, Pune, Mumbai &amp; All India
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Whether you run a real estate plotting project in Igatpuri or Nashik, a resort in Lonavala or Pune,
                or a growing e-commerce brand in Mumbai, Bengaluru or Delhi NCR, we ship fast Next.js builds engineered
                to rank on Google Search and AI assistants.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {SERVICE_CITIES.map((city) => (
                  <span
                    key={city}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-2.5 text-xs font-bold">
              <Link
                href="/categories/real-estate-property"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 hover:border-emerald-300 hover:bg-emerald-50"
                style={{ textDecoration: "none" }}
              >
                <span>Live Real Estate &amp; Plotting Portal</span>
                <ArrowUpRight className="h-4 w-4 text-emerald-700" />
              </Link>
              <Link
                href="/for-businesses"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 hover:border-emerald-300 hover:bg-emerald-50"
                style={{ textDecoration: "none" }}
              >
                <span>GaavConnect Business Plans &amp; Storefronts</span>
                <ArrowUpRight className="h-4 w-4 text-emerald-700" />
              </Link>
              <Link
                href="/businesses"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 hover:border-emerald-300 hover:bg-emerald-50"
                style={{ textDecoration: "none" }}
              >
                <span>Explore Verified Indian Businesses</span>
                <ArrowUpRight className="h-4 w-4 text-emerald-700" />
              </Link>
              <Link
                href="/tools/pdf"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 hover:border-emerald-300 hover:bg-emerald-50"
                style={{ textDecoration: "none" }}
              >
                <span>Free Browser PDF Tools (Live Web App Proof)</span>
                <ArrowUpRight className="h-4 w-4 text-emerald-700" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
