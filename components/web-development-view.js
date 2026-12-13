"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  Globe,
  HelpCircle,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Phone,
  Rocket,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";

const PHONE_1 = "9373545169";
const PHONE_1_DISPLAY = "+91 9373545169";
const PHONE_2 = "9850461763";
const PHONE_2_DISPLAY = "+91 9850461763";
const WHATSAPP_NUMBER = "919373545169";

const LIVE_PROOFS = [
  {
    badge: "Real Estate + Calculator",
    title: "Igatpuri Land & Property Hub",
    desc: "Ranked on Google next to Justdial — includes interactive Guntha-to-Sq.Ft calculator, 7/12 checklists, videos & WhatsApp lead capture.",
    href: "/categories/real-estate-property",
    metric: "Daily Inbound Buyer Calls",
  },
  {
    badge: "Mini-Site + Counter QR",
    title: "Verified Storefront Engine",
    desc: "One-page business mini-website with structured Google JSON-LD, live Open Now hours, photo gallery & downloadable QR standee.",
    href: "/businesses/shree-swami-samartha-tours-travels",
    metric: "Mobile-First · Zero Crop Media",
  },
  {
    badge: "In-Browser Web App",
    title: "SafeDocs PDF & ID Tools",
    desc: "Zero-upload client-side PDF merge, compressor, Aadhaar combiner & speed test built cleanly for high recurring search traffic.",
    href: "/tools/pdf",
    metric: "High Organic Tool Traffic",
  },
];

const PACKAGES = [
  {
    id: "launch_website",
    name: "Launch Business Website",
    price: "₹14,999",
    timeline: "5–7 Days Delivery",
    bestFor: "Shops, Clinics, Consultants, Showrooms & Startups",
    features: [
      "Custom Next.js Website on your .com / .in Domain",
      "Google Search SEO + Schema.org + Sitemap",
      "Direct Call & WhatsApp Lead Conversion UI",
      "Mobile-First Responsive Design & SSL Hosting",
      "Google Business Profile Setup Guidance",
    ],
    highlighted: false,
  },
  {
    id: "booking_razorpay",
    name: "Booking & Razorpay Store",
    price: "₹24,999",
    timeline: "7–10 Days Delivery",
    bestFor: "Hotels, Villas, Tours & Travels, Gyms & Service Brands",
    features: [
      "Everything in Launch Website",
      "Razorpay Payment Gateway + Order Verification",
      "Live Admin Dashboard to Edit Listings / Packages",
      "Service / Tour / Room Catalog with WhatsApp Quotes",
      "AI Search Feed (/llms.txt) for ChatGPT & Gemini",
    ],
    highlighted: true,
    badge: "MOST POPULAR",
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
      "Google Maps Pins + Downloadable Brochure Text",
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
    bestFor: "Custom Startups, Android/Web Apps, Multi-Vendor Portals & CRMs",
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

const INDUSTRIES = [
  {
    icon: Layers,
    title: "Real Estate & NA Plotting",
    desc: "Project showcase portals, unit availability, video walkthroughs, interactive plot calculators & WhatsApp site-visit funnels.",
  },
  {
    icon: Globe,
    title: "Hotels, Villas & Farmstays",
    desc: "Direct room/villa booking websites with Razorpay advance payments so you stop losing 20% commission to OTAs.",
  },
  {
    icon: Smartphone,
    title: "Tours, Travels & Fleet Operators",
    desc: "Fleet galleries, route estimators, outstation cab quote forms & instant 1-tap WhatsApp inquiries.",
  },
  {
    icon: ShieldCheck,
    title: "Clinics, Hospitals & Labs",
    desc: "Doctor profiles, treatment landing pages, local Google Map Pack SEO & fast appointment booking.",
  },
  {
    icon: LayoutDashboard,
    title: "Custom SaaS & Admin Dashboards",
    desc: "Inventory, billing, payment logs, analytics dashboards, API integrations & client portals built from scratch.",
  },
  {
    icon: Search,
    title: "Google & AI Search SEO Systems",
    desc: "Technical Core Web Vitals, Schema.org Knowledge Graphs, image sitemaps & /llms.txt for ChatGPT & Perplexity visibility.",
  },
];

const FAQS = [
  {
    q: "How much does a custom website or mobile app cost with GaavConnect Studio?",
    a: "Fixed packages start at ₹14,999 for a fast Next.js business website on your own domain, ₹24,999 for a Razorpay booking/admin website, ₹29,999 for a full Real Estate / Plotting Showcase portal, and ₹55,000+ for custom SaaS platforms or Android/mobile applications. Call +91 9373545169 or +91 9850461763 for an exact scope quote.",
  },
  {
    q: "How fast can you launch my website?",
    a: "Standard business websites go live in 5–7 days, Razorpay booking & real estate portals take 7–10 days, and custom full-stack apps ship with weekly live staging previews from week 1.",
  },
  {
    q: "Will my website actually rank on Google and AI tools like ChatGPT?",
    a: "Yes. Every site is engineered with server-rendered Next.js, Schema.org structured data, semantic keywords, dynamic XML & image sitemaps, and clean /llms.txt AI feeds — the exact stack powering GaavConnect.in's own live Google & local rankings.",
  },
  {
    q: "Can I see real live examples of your work before paying?",
    a: "Yes — you are browsing one right now. Explore /categories/real-estate-property (custom Real Estate portal + Land Calculator), /businesses/shree-swami-samartha-tours-travels (Storefront + QR Standee), and /tools/pdf (browser web app) live on your phone.",
  },
  {
    q: "Do I own my domain, code, and customer leads?",
    a: "100%. Your domain, brand, Google Analytics, Razorpay merchant account, and every customer lead stay directly in your control with zero middleman cut.",
  },
];

export default function WebDevelopmentView() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    businessName: "",
    packageChoice: "Growth Booking & Razorpay Store (₹24,999)",
    projectType: "Website + SEO",
    timeline: "Within 7–10 Days",
    notes: "",
  });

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
    const text = [
      "*New Website / App Development Inquiry (GaavConnect Studio)*",
      "------------------------------------------",
      `👤 *Name:* ${form.name || "Client"}`,
      `📱 *Phone:* ${form.phone}`,
      form.businessName ? `🏢 *Business / Startup:* ${form.businessName}` : "",
      `📦 *Package:* ${form.packageChoice}`,
      `🛠️ *Type:* ${form.projectType}`,
      `⏱️ *Timeline:* ${form.timeline}`,
      form.notes ? `📝 *Requirements:* ${form.notes}` : "",
      "------------------------------------------",
      "Please call me to discuss demo & project timeline.",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-gradient-to-b from-[#f6f8f5] via-white to-[#f6f8f5] text-slate-900">
      {/* 1. HERO SECTION */}
      <header className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[72rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-200/50 via-lime-100/50 to-amber-100/40 blur-3xl opacity-70"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
                  <Code2 className="h-3.5 w-3.5 text-emerald-700" />
                  <span>GAAVCONNECT STUDIO · BY OM VILAS SHINDE</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700">
                  <span>All India · 7-Day Launch</span>
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl leading-[1.08]">
                Custom Websites, Mobile Apps &amp;{" "}
                <span className="text-emerald-800">Google #1 SEO Systems</span> Built to Bring Clients.
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Don&apos;t settle for slow templates that nobody finds on Google. We engineer high-speed{" "}
                <strong>Next.js websites, Razorpay booking portals, Real Estate platforms, Android/web apps</strong>,
                and <strong>Google + ChatGPT AI SEO</strong> — proven live right here on GaavConnect.in.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={`tel:${PHONE_1}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#10261b] px-5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#193b2a]"
                  style={{ textDecoration: "none" }}
                >
                  <Phone className="h-4 w-4 text-[#d8ed91]" />
                  <span>Call: {PHONE_1_DISPLAY}</span>
                </a>
                <a
                  href={`tel:${PHONE_2}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-[#10261b] bg-white px-5 text-sm font-extrabold text-[#10261b] shadow-2xs transition hover:bg-emerald-50"
                  style={{ textDecoration: "none" }}
                >
                  <Phone className="h-4 w-4 text-emerald-800" />
                  <span>Call: {PHONE_2_DISPLAY}</span>
                </a>
                <a
                  href="#project-quote"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] border border-[#16a34a] px-5 text-sm font-black text-[#052e16] shadow-sm transition hover:brightness-105"
                  style={{ textDecoration: "none" }}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Get Project Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/80 text-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <Zap className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>95+ Speed &amp; Core Web Vitals</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <Search className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>Schema.org + /llms.txt SEO</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>Razorpay &amp; Custom Admin</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <Rocket className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>5–10 Days Fast Launch</span>
                </div>
              </div>
            </div>

            {/* Right Card: Instant Consultation Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#d8ed91]/30 bg-gradient-to-br from-[#10261b] via-[#1c3d2e] to-[#0f241a] p-6 sm:p-7 text-white shadow-xl space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#d8ed91]">
                    <Sparkles className="h-3 w-3" />
                    <span>Direct Founder Consultation</span>
                  </span>
                  <span className="text-[11px] font-bold text-emerald-200">Free 15-Min Audit</span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                    Want a Custom Website or App Generating Daily Leads Like GaavConnect?
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                    Talk directly with Lead Architect <strong>Om Vilas Shinde</strong> — no sales agents, zero bloated agency fees. Get a live demo, clear fixed pricing, and a launch roadmap on call.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/10 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-100/75">Packages Starting From:</span>
                    <strong className="text-sm font-black text-[#d8ed91]">₹14,999 Only</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-100/75">Direct Developer Lines:</span>
                    <span className="font-bold text-white">9373545169 / 9850461763</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-100/75">Live Production Proof:</span>
                    <span className="font-bold text-[#d8ed91]">75+ Ranked Pages &amp; Tools</span>
                  </div>
                </div>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Hi Om & GaavConnect Studio, I want a custom website / app / SEO built for my business. Please call me to discuss."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#d8ed91] px-4 text-xs font-black text-[#10261b] shadow-sm transition hover:bg-[#e5f5ad]"
                  style={{ textDecoration: "none" }}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Book Consultation on WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* 2. LIVE WORKING PROOFS */}
        <section>
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                Real Live Proof — Not Screenshots
              </span>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                Test What We Build Live Right Now
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Click any live module on GaavConnect to test our speed, SEO structure, and mobile UX directly on your phone.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {LIVE_PROOFS.map((proof) => (
              <Link
                key={proof.href}
                href={proof.href}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                style={{ textDecoration: "none" }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
                      {proof.badge}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-800" />
                  </div>
                  <h3 className="text-lg font-black text-slate-950 group-hover:text-emerald-900">
                    {proof.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                    {proof.desc}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-bold text-emerald-800">{proof.metric}</span>
                  <span className="font-black text-slate-900 group-hover:underline">Open Live →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. FIXED-PRICE TRANSPARENT PACKAGES */}
        <section id="packages" className="scroll-mt-20">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 block mb-2">
              Transparent Fixed Pricing (INR)
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950">
              Choose a Package Built for Your Business Stage
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Clear pricing, rapid launch timelines, 100% ownership of your domain &amp; leads.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition ${
                  pkg.highlighted
                    ? "border-[#10261b] bg-gradient-to-b from-[#10261b] to-[#1a3a2a] text-white shadow-xl"
                    : "border-slate-200 bg-white text-slate-900"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        pkg.highlighted
                          ? "bg-[#d8ed91] text-[#10261b]"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {pkg.badge || pkg.timeline}
                    </span>
                    {pkg.highlighted && (
                      <span className="text-[11px] font-bold text-emerald-200">{pkg.timeline}</span>
                    )}
                  </div>

                  <div>
                    <h3
                      className={`text-lg font-black ${
                        pkg.highlighted ? "text-white" : "text-slate-950"
                      }`}
                    >
                      {pkg.name}
                    </h3>
                    <div
                      className={`mt-1 text-3xl font-black tracking-tight ${
                        pkg.highlighted ? "text-[#d8ed91]" : "text-emerald-900"
                      }`}
                    >
                      {pkg.price}
                    </div>
                    <p
                      className={`mt-1 text-xs ${
                        pkg.highlighted ? "text-emerald-100/80" : "text-slate-500"
                      }`}
                    >
                      {pkg.bestFor}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2 text-xs">
                    {pkg.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            pkg.highlighted ? "text-[#d8ed91]" : "text-emerald-700"
                          }`}
                        />
                        <span className={pkg.highlighted ? "text-emerald-50/95" : "text-slate-700"}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg)}
                  className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-black transition cursor-pointer ${
                    pkg.highlighted
                      ? "bg-[#d8ed91] text-[#10261b] hover:bg-[#e7f7ad]"
                      : "bg-[#10261b] text-white hover:bg-[#193b2a]"
                  }`}
                >
                  <span>Select &amp; Get Quote</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 4. INDUSTRIES & CAPABILITIES */}
        <section>
          <div className="mb-6 text-center max-w-2xl mx-auto">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 block mb-1.5">
              Full-Stack Expertise
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950">
              High-ROI Industries &amp; Apps We Engineer
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((ind, idx) => {
              const Icon = ind.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-2.5"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-black text-slate-950">{ind.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{ind.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. INTERACTIVE PROJECT BRIEF / LEAD INTAKE */}
        <section id="project-quote" className="scroll-mt-20 max-w-4xl mx-auto">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
                <Cpu className="h-3.5 w-3.5" />
                <span>Start Your Project</span>
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-black text-slate-950">
                Tell Us What You Want to Build
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Send your requirement in 30 seconds — Om Shinde will review your industry competitors and call you directly with a concrete plan.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Your Name
                  </span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rajesh Patil"
                    className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Phone / WhatsApp Number *
                  </span>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 98XXXXXXXX"
                    className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Business / Brand Name
                  </span>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="e.g. Green Valley Villas"
                    className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Selected Package
                  </span>
                  <select
                    value={form.packageChoice}
                    onChange={(e) => setForm({ ...form, packageChoice: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                  >
                    {PACKAGES.map((p) => (
                      <option key={p.id} value={`${p.name} (${p.price})`}>
                        {p.name} ({p.price})
                      </option>
                    ))}
                    <option value="SEO + AI Ranking Retainer">SEO + AI Ranking Retainer</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Launch Timeline
                  </span>
                  <select
                    value={form.timeline}
                    onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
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
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <span className="text-xs text-slate-500 flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-emerald-700" />
                  Direct conversation with Developer · Zero middleman commission
                </span>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#10261b] px-6 text-sm font-black text-white shadow-md transition hover:bg-[#193b2a] cursor-pointer"
                >
                  <Send className="h-4 w-4 text-[#d8ed91]" />
                  <span>Send Project Brief on WhatsApp</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* 6. FAQS */}
        <section className="max-w-4xl mx-auto">
          <div className="text-center mb-7">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 block mb-1">
              Frequently Asked Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950">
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
                    <HelpCircle className="h-5 w-5 text-emerald-700 shrink-0" />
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
      </div>
    </div>
  );
}
