"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

function formatNumber(num) {
    if (num === null || num === undefined) return "0";
    return new Intl.NumberFormat("en-IN").format(num);
}

function formatDate(isoDate) {
    if (!isoDate) return "—";
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
    }).format(d);
}

function humanizeReferrer(rawKey) {
    if (!rawKey) return { name: "Direct / Unknown", category: "Direct Traffic", icon: "🔗", badgeColor: "bg-slate-100 text-slate-700 ring-slate-200", barColor: "bg-slate-600" };
    const key = rawKey.toLowerCase();
    if (key === "direct") {
        return {
            name: "Direct / Bookmarks / Shared Link",
            category: "Direct Traffic",
            description: "Visitors typing omshinde.site directly, opening bookmarks, or clicking links in WhatsApp, Telegram, or chat.",
            icon: "🔗",
            badgeColor: "bg-slate-100 text-slate-700 ring-slate-200",
            barColor: "bg-slate-600",
        };
    }
    if (key.includes("linkedin")) {
        return {
            name: "LinkedIn Network & Recruiters",
            category: "Professional Network",
            description: "Recruiters and software engineers arriving from LinkedIn profile, posts, or recruiter searches.",
            icon: "💼",
            badgeColor: "bg-sky-50 text-sky-700 ring-sky-200",
            barColor: "bg-sky-600",
        };
    }
    if (key.includes("github")) {
        return {
            name: "GitHub Developer Ecosystem",
            category: "Developer Profile",
            description: "Engineers inspecting open-source repositories and clicking through from github.com/omshinde04.",
            icon: "🐙",
            badgeColor: "bg-zinc-100 text-zinc-800 ring-zinc-300",
            barColor: "bg-zinc-700",
        };
    }
    if (key.includes("google_com") || key === "google" || key.includes("google.")) {
        return {
            name: "Google Organic Search",
            category: "Organic Search",
            description: "Recruiters searching for Om Shinde, Full Stack Engineer Pune/Nashik, or portfolio keywords.",
            icon: "🔍",
            badgeColor: "bg-blue-50 text-blue-700 ring-blue-200",
            barColor: "bg-blue-600",
        };
    }
    if (key.includes("gaavconnect")) {
        return {
            name: "GaavConnect Platform Ecosystem",
            category: "Platform Referral",
            description: "Visitors exploring the creator/engineering behind gaavconnect.in.",
            icon: "🌐",
            badgeColor: "bg-emerald-50 text-emerald-800 ring-emerald-300",
            barColor: "bg-emerald-500",
        };
    }
    if (key.includes("zapiya")) {
        return {
            name: "Zapiya ATS Resume Ecosystem",
            category: "Platform Referral",
            description: "Users navigating to founder profile from zapiya.com.",
            icon: "⚡",
            badgeColor: "bg-indigo-50 text-indigo-700 ring-indigo-200",
            barColor: "bg-indigo-600",
        };
    }
    if (key.includes("twitter") || key.includes("x_com") || key === "t_co") {
        return {
            name: "X (formerly Twitter)",
            category: "Social Network",
            description: "Visitors clicking portfolio links from tech tweets or X profile bio.",
            icon: "🐦",
            badgeColor: "bg-slate-100 text-slate-800 ring-slate-300",
            barColor: "bg-slate-700",
        };
    }
    if (key.includes("instagram")) {
        return {
            name: "Instagram Profile Bio",
            category: "Social Bio",
            description: "Followers opening portfolio link from Instagram bio @_omm.46_.",
            icon: "📸",
            badgeColor: "bg-pink-50 text-pink-700 ring-pink-200",
            barColor: "bg-pink-600",
        };
    }
    return {
        name: key.replace(/_/g, "."),
        category: "External Referral",
        description: `External referral from ${key.replace(/_/g, ".")}`,
        icon: "🌐",
        badgeColor: "bg-slate-100 text-slate-700 ring-slate-200",
        barColor: "bg-slate-500",
    };
}

function humanizeProject(rawKey) {
    const key = (rawKey || "").toLowerCase();
    if (key.includes("gaavconnect")) {
        return {
            name: "GaavConnect",
            subtitle: "Hyper-Local Discovery & Rural Commerce Engine",
            badge: "Live Platform • 15K+ Views",
            badgeColor: "bg-emerald-50 text-emerald-700 ring-emerald-200",
            barColor: "bg-emerald-500",
            url: "https://www.gaavconnect.in",
        };
    }
    if (key.includes("zapiya")) {
        return {
            name: "Zapiya ATS Resume Builder",
            subtitle: "Privacy-First ATS Resume Generator with Vector PDF Export",
            badge: "Production SaaS • Harvard Format",
            badgeColor: "bg-indigo-50 text-indigo-700 ring-indigo-200",
            barColor: "bg-indigo-600",
            url: "https://www.zapiya.com",
        };
    }
    if (key.includes("phish") || key.includes("phishshield") || key.includes("phishscan")) {
        return {
            name: "PhishShield AI",
            subtitle: "AI Phishing Detection & BERT NLP Email Intelligence",
            badge: "AI Security • BERT Model",
            badgeColor: "bg-purple-50 text-purple-700 ring-purple-200",
            barColor: "bg-purple-600",
            url: "https://phishscan.vercel.app/",
        };
    }
    if (key.includes("certificate")) {
        return {
            name: "Smart Certificate Generator",
            subtitle: "Real-time canvas rendering & automated instant credential export",
            badge: "Canvas API • Next.js",
            badgeColor: "bg-amber-50 text-amber-700 ring-amber-200",
            barColor: "bg-amber-500",
            url: "https://certificate-genertor.vercel.app/",
        };
    }
    if (key.includes("lms") || key.includes("leave")) {
        return {
            name: "Leave Desk LMS",
            subtitle: "Role-Based Leave Management System with Multi-Tier Approvals",
            badge: "Enterprise LMS • Workflow",
            badgeColor: "bg-blue-50 text-blue-700 ring-blue-200",
            barColor: "bg-blue-600",
            url: "https://lms-cyan-gamma.vercel.app",
        };
    }
    if (key.includes("smart_id") || key.includes("id_card")) {
        return {
            name: "Smart Student ID System",
            subtitle: "Academic campus automation for instant verified digital IDs",
            badge: "Paid Client Work • Automation",
            badgeColor: "bg-teal-50 text-teal-700 ring-teal-200",
            barColor: "bg-teal-600",
            url: "https://smart-id-card-lime.vercel.app/",
        };
    }
    if (key.includes("resume")) {
        return {
            name: "Curriculum Vitae (PDF)",
            subtitle: "ATS-optimized resume downloads & raw PDF view interactions",
            badge: "Candidate Credentials",
            badgeColor: "bg-lime-50 text-lime-800 ring-lime-200",
            barColor: "bg-lime-500",
            url: "https://omshinde.site/resume",
        };
    }
    if (key.includes("linkedin")) {
        return {
            name: "LinkedIn Connection",
            subtitle: "Recruiter and professional outreach to LinkedIn profile",
            badge: "Social Link",
            badgeColor: "bg-sky-50 text-sky-700 ring-sky-200",
            barColor: "bg-sky-600",
            url: "https://www.linkedin.com/in/om-shinde-892a2532a",
        };
    }
    if (key.includes("email") || key.includes("contact")) {
        return {
            name: "Direct Email / Contact Inquiry",
            subtitle: "Direct recruiter messages sent to omshinde0412@gmail.com",
            badge: "Lead / Inquiry",
            badgeColor: "bg-rose-50 text-rose-700 ring-rose-200",
            barColor: "bg-rose-500",
            url: "mailto:omshinde0412@gmail.com",
        };
    }
    return {
        name: key.replace(/_/g, " "),
        subtitle: `Interaction on ${key.replace(/_/g, " ")}`,
        badge: "Project",
        badgeColor: "bg-slate-100 text-slate-700 ring-slate-200",
        barColor: "bg-slate-500",
        url: "https://omshinde.site",
    };
}

function humanizePage(path) {
    if (!path || path === "/" || path === "unknown") {
        return {
            title: "Homepage & Interactive Hero",
            url: "https://omshinde.site/",
            category: "Landing Page",
        };
    }
    if (path.includes("resume")) {
        return {
            title: "ATS Resume & Credentials",
            url: "https://omshinde.site/resume",
            category: "Resume",
        };
    }
    if (path.includes("contact")) {
        return {
            title: "Contact & Start A Project",
            url: "https://omshinde.site/contact",
            category: "Contact",
        };
    }
    if (path.includes("blog")) {
        return {
            title: "Engineering Blog Articles",
            url: "https://omshinde.site/blogs",
            category: "Blog",
        };
    }
    return {
        title: path,
        url: `https://omshinde.site${path}`,
        category: "Other",
    };
}

const COUNTRY_NAMES = {
    IN: "India",
    US: "United States",
    GB: "United Kingdom",
    CA: "Canada",
    AU: "Australia",
    DE: "Germany",
    FR: "France",
    SG: "Singapore",
    AE: "United Arab Emirates",
    SA: "Saudi Arabia",
    NL: "Netherlands",
    JP: "Japan",
    BR: "Brazil",
    ID: "Indonesia",
    PH: "Philippines",
    PK: "Pakistan",
    BD: "Bangladesh",
    NP: "Nepal",
    LK: "Sri Lanka",
    MY: "Malaysia",
    NZ: "New Zealand",
    IE: "Ireland",
    ZA: "South Africa",
    NG: "Nigeria",
    KE: "Kenya",
};

const REGION_NAMES = {
    MH: "Maharashtra",
    DL: "Delhi",
    KA: "Karnataka",
    TN: "Tamil Nadu",
    UP: "Uttar Pradesh",
    TS: "Telangana",
    TG: "Telangana",
    GJ: "Gujarat",
    WB: "West Bengal",
    RJ: "Rajasthan",
    HR: "Haryana",
    MP: "Madhya Pradesh",
    KL: "Kerala",
    PB: "Punjab",
    AP: "Andhra Pradesh",
    BR: "Bihar",
    OR: "Odisha",
    OD: "Odisha",
    CA: "California",
    NY: "New York",
    TX: "Texas",
    WA: "Washington",
    FL: "Florida",
    IL: "Illinois",
    MA: "Massachusetts",
    VA: "Virginia",
    NC: "North Carolina",
    NJ: "New Jersey",
    GA: "Georgia",
};

function getCountryFlag(countryCode) {
    if (!countryCode || typeof countryCode !== "string") return "🌐";
    const code = countryCode.trim().toUpperCase();
    if (code.length !== 2 || code === "XX" || code === "UN") return "🌐";
    try {
        const firstChar = code.charCodeAt(0) + 127397;
        const secondChar = code.charCodeAt(1) + 127397;
        return String.fromCodePoint(firstChar, secondChar);
    } catch {
        return "🌐";
    }
}

function getCountryName(code) {
    if (!code || typeof code !== "string") return "Unknown";
    const upper = code.trim().toUpperCase();
    return COUNTRY_NAMES[upper] || upper;
}

function humanizeLocation(rawKey) {
    if (!rawKey || rawKey === "unknown" || rawKey === "Unknown") {
        return {
            city: "Direct / Unknown",
            region: "",
            country: "Unknown",
            countryName: "Global",
            flag: "🌐",
            formatted: "Direct / Unknown",
        };
    }

    const parts = rawKey.split(",").map((s) => s.trim());
    if (parts.length >= 3) {
        const city = parts[0];
        const regionCode = parts[1];
        const countryCode = parts[2];
        const flag = getCountryFlag(countryCode);
        const countryName = getCountryName(countryCode);
        const regionName = REGION_NAMES[regionCode] || regionCode;

        return {
            city,
            region: regionName,
            country: countryCode,
            countryName,
            flag,
            formatted: `${city}, ${regionName}, ${countryName}`,
        };
    }

    if (parts.length === 2) {
        const city = parts[0];
        const countryCode = parts[1];
        const flag = getCountryFlag(countryCode);
        const countryName = getCountryName(countryCode);

        return {
            city,
            region: "",
            country: countryCode,
            countryName,
            flag,
            formatted: `${city}, ${countryName}`,
        };
    }

    const code = rawKey.length === 2 ? rawKey : "";
    const flag = code ? getCountryFlag(code) : "📍";
    const countryName = code ? getCountryName(code) : rawKey;

    return {
        city: countryName,
        region: "",
        country: code || "Unknown",
        countryName,
        flag,
        formatted: countryName,
    };
}

export default function PortfolioAnalyticsTab() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);
    const [trafficFilter, setTrafficFilter] = useState("all"); // 'all', 'inbound', 'direct'
    const [lastRefreshed, setLastRefreshed] = useState(null);

    const fetchMetrics = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/external-metrics/portfolio", {
                cache: "no-store",
            });
            if (!res.ok) {
                throw new Error(`HTTP error ${res.status}`);
            }
            const json = await res.json();
            if (!json.success) {
                throw new Error(json.error || "Failed to load portfolio metrics");
            }
            setData(json);
            setLastRefreshed(new Date());
        } catch (err) {
            console.error("[PORTFOLIO TAB] Fetch failed:", err);
            setError(err?.message || "Failed to load telemetry from omshinde.site");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMetrics();
    }, [fetchMetrics]);

    const totals = data?.totals || {
        totalViews: 0,
        totalResumeDownloads: 0,
        totalProjectClicks: 0,
        totalContactClicks: 0,
    };
    const breakdown = data?.breakdown || {};
    const recentDays = data?.recent || [];

    // Conversion rate: Views to Resume Downloads/Views
    const resumeConversionRate = useMemo(() => {
        if (!totals.totalViews || totals.totalViews === 0) return 0;
        return Math.round((totals.totalResumeDownloads / totals.totalViews) * 100);
    }, [totals.totalViews, totals.totalResumeDownloads]);

    // Conversion rate: Views to Project clicks
    const projectInteractionRate = useMemo(() => {
        if (!totals.totalViews || totals.totalViews === 0) return 0;
        return Math.round((totals.totalProjectClicks / totals.totalViews) * 100);
    }, [totals.totalViews, totals.totalProjectClicks]);

    // Derived device stats
    const deviceTotals = useMemo(() => {
        const desktop = breakdown.devices?.desktop || 0;
        const mobile = breakdown.devices?.mobile || 0;
        const tablet = breakdown.devices?.tablet || 0;
        const total = desktop + mobile + tablet || 1;
        return {
            desktop,
            mobile,
            tablet,
            total,
            desktopPct: Math.round((desktop / total) * 100),
            mobilePct: Math.round((mobile / total) * 100),
            tabletPct: Math.round((tablet / total) * 100),
        };
    }, [breakdown.devices]);

    // Derived referrers sorted by count
    const sortedReferrers = useMemo(() => {
        const refs = breakdown.referrers || {};
        const entries = Object.entries(refs).map(([key, count]) => {
            const meta = humanizeReferrer(key);
            return {
                rawKey: key,
                count,
                ...meta,
            };
        });
        entries.sort((a, b) => b.count - a.count);

        if (trafficFilter === "inbound") {
            return entries.filter(
                (r) => r.rawKey !== "direct" && !r.rawKey.includes("omshinde")
            );
        }
        if (trafficFilter === "direct") {
            return entries.filter(
                (r) => r.rawKey === "direct" || r.rawKey.includes("omshinde")
            );
        }
        return entries;
    }, [breakdown.referrers, trafficFilter]);

    // Derived countries sorted by visit count
    const sortedCountries = useMemo(() => {
        const countries = breakdown?.countries || {};
        const entries = Object.entries(countries).map(([code, count]) => {
            const flag = getCountryFlag(code);
            const name = getCountryName(code);
            return {
                code,
                name,
                flag,
                count,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown.countries]);

    // Derived locations sorted by count
    const sortedLocations = useMemo(() => {
        const locs = breakdown.locations || {};
        const entries = Object.entries(locs).map(([key, count]) => {
            const meta = humanizeLocation(key);
            return {
                rawKey: key,
                count,
                ...meta,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown.locations]);

    // Derived projects sorted by count
    const sortedProjects = useMemo(() => {
        const projs = breakdown.projects || {};
        const entries = Object.entries(projs).map(([key, count]) => {
            const meta = humanizeProject(key);
            return {
                rawKey: key,
                count,
                ...meta,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown.projects]);

    // Derived pages sorted by count
    const sortedPages = useMemo(() => {
        const pages = breakdown.pages || {};
        const entries = Object.entries(pages).map(([key, count]) => {
            const meta = humanizePage(key);
            return {
                path: key,
                count,
                ...meta,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown.pages]);

    if (loading && !data) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-44 rounded-2xl bg-slate-200/80" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
                    <div className="h-28 rounded-xl bg-slate-200/80" />
                    <div className="h-28 rounded-xl bg-slate-200/80" />
                    <div className="h-28 rounded-xl bg-slate-200/80" />
                    <div className="h-28 rounded-xl bg-slate-200/80" />
                </div>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="h-80 rounded-2xl bg-slate-200/80 lg:col-span-2" />
                    <div className="h-80 rounded-2xl bg-slate-200/80" />
                </div>
            </div>
        );
    }

    if (error && !data) {
        return (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-2xl text-rose-600">
                    ⚠️
                </div>
                <h3 className="text-base font-bold text-rose-900">
                    Unable to load omshinde.site metrics
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-rose-700">
                    {error}
                </p>
                <button
                    onClick={fetchMetrics}
                    type="button"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 transition"
                >
                    Retry Connection
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* HERO BANNER - OBSIDIAN & ELECTRIC LIME STYLING */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-black p-6 sm:p-8 text-white shadow-xl ring-1 ring-white/10">
                <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#CBF432]/10 blur-3xl" />
                <div className="pointer-events-none absolute left-1/3 -bottom-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#CBF432] backdrop-blur-md border border-[#CBF432]/20">
                            <span className="h-2 w-2 rounded-full bg-[#CBF432] animate-pulse" />
                            <span>PORTFOLIO TELEMETRY · omshinde.site</span>
                        </div>
                        <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl text-white">
                            Om Shinde Portfolio Analytics
                        </h2>
                        <p className="mt-1 text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
                            Full-stack engineer portfolio performance tracking recruiter views, ATS resume downloads, project demo clicks, and real-time geographic distribution.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {lastRefreshed && (
                            <span className="text-[11px] text-zinc-400">
                                Synced {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        )}
                        <a
                            href="https://omshinde.site"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur hover:bg-white/20 transition"
                        >
                            <span>Live Site ↗</span>
                        </a>
                        <button
                            type="button"
                            onClick={fetchMetrics}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#CBF432] px-3.5 py-2 text-xs font-bold text-zinc-950 shadow-md hover:bg-[#d8fa4f] transition disabled:opacity-50"
                        >
                            <span>{loading ? "Refreshing..." : "↻ Refresh Data"}</span>
                        </button>
                    </div>
                </div>

                {/* KPI TILES */}
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    {/* TOTAL VISITS */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                            Total Visits
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="text-2xl font-black sm:text-3xl text-white">
                                {formatNumber(totals.totalViews)}
                            </span>
                            <span className="text-[11px] font-medium text-emerald-400">views</span>
                        </div>
                        <div className="mt-1 text-[11px] text-zinc-400 truncate">
                            omshinde.site traffic
                        </div>
                    </div>

                    {/* RESUME VIEWS & DOWNLOADS */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#CBF432]">
                            Resume Downloads / Views
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="text-2xl font-black sm:text-3xl text-[#CBF432]">
                                {formatNumber(totals.totalResumeDownloads)}
                            </span>
                            <span className="text-[11px] font-medium text-zinc-300">CVs</span>
                        </div>
                        <div className="mt-1 text-[11px] text-zinc-400 truncate">
                            {resumeConversionRate}% of visitors viewed CV
                        </div>
                    </div>

                    {/* PROJECT INTERACTIONS */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                            Project Demo Clicks
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="text-2xl font-black sm:text-3xl text-sky-300">
                                {formatNumber(totals.totalProjectClicks)}
                            </span>
                            <span className="text-[11px] font-medium text-sky-400">clicks</span>
                        </div>
                        <div className="mt-1 text-[11px] text-zinc-400 truncate">
                            {projectInteractionRate}% interaction rate
                        </div>
                    </div>

                    {/* CONTACT / LEADS */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                            Recruiter Outreach
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="text-2xl font-black sm:text-3xl text-rose-300">
                                {formatNumber(totals.totalContactClicks)}
                            </span>
                            <span className="text-[11px] font-medium text-rose-400">leads</span>
                        </div>
                        <div className="mt-1 text-[11px] text-zinc-400 truncate">
                            Email & LinkedIn clicks
                        </div>
                    </div>
                </div>

                {/* AUTHENTICITY BADGE */}
                <div className="mt-6 flex flex-wrap items-center gap-2 text-[11px] text-zinc-300 border-t border-white/10 pt-4">
                    <span className="font-semibold text-[#CBF432]">✓ Authentic Production Telemetry:</span>
                    <span>Ingested securely via CORS from real browser sessions on omshinde.site into MongoDB collection <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-emerald-300">portfolio_daily_metrics</code>. Developer IP &amp; bot sessions are automatically filtered.</span>
                </div>
            </div>

            {/* SECTION: LIVE GEOGRAPHIC DISTRIBUTION */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl">🌍</span>
                            <h3 className="text-base font-bold text-slate-900">
                                Recruiter &amp; Visitor Geographic Distribution (Live Locations)
                            </h3>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Real-time city, state, &amp; country origin of recruiters and developers exploring omshinde.site, extracted via edge headers.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            {sortedCountries.length} {sortedCountries.length === 1 ? "Country" : "Countries"}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            {sortedLocations.length} {sortedLocations.length === 1 ? "City / Cluster" : "Cities / Clusters"}
                        </span>
                    </div>
                </div>

                {/* Country Breakdown Badges */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                        Country Breakdown
                    </div>
                    {sortedCountries.length === 0 ? (
                        <div className="text-xs text-slate-400 italic py-2">
                            No country data recorded yet.
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {sortedCountries.map((c) => {
                                const total = totals.totalViews || 1;
                                const pct = Math.round((c.count / total) * 100);
                                return (
                                    <div
                                        key={c.code}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs"
                                    >
                                        <span className="text-base">{c.flag}</span>
                                        <span className="font-semibold text-slate-800">{c.name}</span>
                                        <span className="rounded-full bg-slate-200 px-1.5 py-0.2 text-[10px] font-bold text-slate-700">
                                            {formatNumber(c.count)} ({pct}%)
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* City & Region List */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                        Top Visitor Cities &amp; Regions
                    </div>

                    {sortedLocations.length === 0 ? (
                        <div className="text-center py-6 text-xs text-slate-400 italic">
                            No geographic location clusters recorded yet.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {sortedLocations.map((loc) => {
                                const totalViews = totals.totalViews || 1;
                                const pct = Math.round((loc.count / totalViews) * 100);
                                return (
                                    <div
                                        key={loc.rawKey}
                                        className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-3 hover:border-slate-200 transition"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 truncate">
                                                <span className="text-base">{loc.flag}</span>
                                                <div className="truncate">
                                                    <div className="text-xs font-bold text-slate-800 truncate">
                                                        {loc.city}
                                                    </div>
                                                    <div className="text-[10px] text-slate-500 truncate">
                                                        {loc.region ? `${loc.region}, ` : ""}{loc.countryName}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="text-xs font-black text-slate-800">
                                                    {formatNumber(loc.count)}
                                                </span>
                                                <span className="ml-1 text-[10px] font-medium text-slate-400">
                                                    ({pct}%)
                                                </span>
                                            </div>
                                        </div>
                                        {/* Mini progress bar */}
                                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                                style={{ width: `${Math.max(pct, 5)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Edge Geolocation Note */}
                <div className="mt-5 rounded-lg bg-slate-50 border border-slate-100 p-3 text-[11px] text-slate-500 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                        <span>🛡️</span>
                        <span><strong>Edge Geolocation Privacy:</strong> Resolved automatically from Vercel edge proxy headers (<code className="font-mono text-[10px] text-slate-700">x-vercel-ip-city</code>).</span>
                    </span>
                    <span className="text-slate-400 hidden sm:inline">Raw IP addresses are never saved to MongoDB.</span>
                </div>
            </div>

            {/* SECTION: TRAFFIC SOURCES & DEVICE DISTRIBUTION */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* TRAFFIC SOURCES (col 1-2) */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">🚀</span>
                                <h3 className="text-base font-bold text-slate-900">
                                    Where Users Are Coming From (Traffic Sources)
                                </h3>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                Inbound referrers categorized by search engines, professional networks, and direct links.
                            </p>
                        </div>

                        {/* Filter Tabs */}
                        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setTrafficFilter("all")}
                                className={`rounded-md px-2.5 py-1 transition ${
                                    trafficFilter === "all"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                All Sources
                            </button>
                            <button
                                type="button"
                                onClick={() => setTrafficFilter("inbound")}
                                className={`rounded-md px-2.5 py-1 transition ${
                                    trafficFilter === "inbound"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                Inbound / External
                            </button>
                            <button
                                type="button"
                                onClick={() => setTrafficFilter("direct")}
                                className={`rounded-md px-2.5 py-1 transition ${
                                    trafficFilter === "direct"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                Direct
                            </button>
                        </div>
                    </div>

                    <div className="mt-5 space-y-3">
                        {sortedReferrers.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                                No referrer sessions recorded yet for this filter.
                            </div>
                        ) : (
                            sortedReferrers.map((ref) => {
                                const total = totals.totalViews || 1;
                                const pct = Math.round((ref.count / total) * 100);
                                return (
                                    <div
                                        key={ref.rawKey}
                                        className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 hover:border-slate-200 transition"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-lg shadow-2xs">
                                                    {ref.icon}
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-xs font-bold text-slate-800">
                                                            {ref.name}
                                                        </span>
                                                        <span
                                                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${ref.badgeColor}`}
                                                        >
                                                            {ref.category}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] text-slate-500 leading-relaxed">
                                                        {ref.description}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <div className="text-xs font-bold text-slate-900">
                                                    {formatNumber(ref.count)}{" "}
                                                    <span className="text-[10px] font-normal text-slate-400">
                                                        ({pct}%)
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className={`h-full rounded-full ${ref.barColor} transition-all duration-500`}
                                                style={{ width: `${Math.max(pct, 4)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* DEVICE DISTRIBUTION (col 3) */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-lg">💻</span>
                            <h3 className="text-base font-bold text-slate-900">
                                Device Distribution
                            </h3>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Desktop vs Mobile developer &amp; recruiter platforms.
                        </p>

                        {/* Visual Device Bar */}
                        <div className="mt-6 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                style={{ width: `${deviceTotals.desktopPct}%` }}
                                className="bg-indigo-600 transition-all duration-500"
                                title={`Desktop: ${deviceTotals.desktopPct}%`}
                            />
                            <div
                                style={{ width: `${deviceTotals.mobilePct}%` }}
                                className="bg-emerald-500 transition-all duration-500"
                                title={`Mobile: ${deviceTotals.mobilePct}%`}
                            />
                            <div
                                style={{ width: `${deviceTotals.tabletPct}%` }}
                                className="bg-amber-400 transition-all duration-500"
                                title={`Tablet: ${deviceTotals.tabletPct}%`}
                            />
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold">
                            <span className="flex items-center gap-1.5 text-indigo-700">
                                <span className="h-2 w-2 rounded-full bg-indigo-600" />
                                Desktop {deviceTotals.desktopPct}%
                            </span>
                            <span className="flex items-center gap-1.5 text-emerald-700">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                Mobile {deviceTotals.mobilePct}%
                            </span>
                            {deviceTotals.tabletPct > 0 && (
                                <span className="flex items-center gap-1.5 text-amber-700">
                                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                                    Tablet {deviceTotals.tabletPct}%
                                </span>
                            )}
                        </div>

                        {/* Breakdown cards */}
                        <div className="mt-6 space-y-3">
                            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">🖥️</span>
                                    <div>
                                        <div className="text-xs font-bold text-slate-800">
                                            Desktop &amp; Laptops
                                        </div>
                                        <div className="text-[10px] text-slate-500">
                                            Recruiters &amp; technical screeners
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs font-bold text-slate-900">
                                        {formatNumber(deviceTotals.desktop)}
                                    </div>
                                    <div className="text-[10px] text-slate-500">
                                        {deviceTotals.desktopPct}%
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">📱</span>
                                    <div>
                                        <div className="text-xs font-bold text-slate-800">
                                            Mobile Phones
                                        </div>
                                        <div className="text-[10px] text-slate-500">
                                            Social &amp; LinkedIn discovery
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs font-bold text-slate-900">
                                        {formatNumber(deviceTotals.mobile)}
                                    </div>
                                    <div className="text-[10px] text-slate-500">
                                        {deviceTotals.mobilePct}%
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-xs text-indigo-900">
                        <div className="font-bold text-indigo-950">
                            Recruiter Insight:
                        </div>
                        <p className="mt-0.5 text-[11px] text-indigo-800 leading-relaxed">
                            Desktop visits correlate strongly with in-depth technical code review, resume inspections, and project demo exploration.
                        </p>
                    </div>
                </div>
            </div>

            {/* SECTION: TOP INTERACTED PROJECTS & MOST VISITED PAGES */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* TOP PROJECTS */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">💼</span>
                                <h3 className="text-base font-bold text-slate-900">
                                    Top Interacted Projects &amp; Works
                                </h3>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                High-impact work items clicked by recruiters and visitors on omshinde.site.
                            </p>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            {formatNumber(totals.totalProjectClicks)} Total Clicks
                        </span>
                    </div>

                    <div className="mt-5 space-y-3">
                        {sortedProjects.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                                No project click interactions recorded yet.
                            </div>
                        ) : (
                            sortedProjects.map((p) => {
                                const total = totals.totalProjectClicks || 1;
                                const pct = Math.round((p.count / total) * 100);
                                return (
                                    <div
                                        key={p.rawKey}
                                        className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 hover:border-slate-200 transition"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-900">
                                                        {p.name}
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${p.badgeColor}`}
                                                    >
                                                        {p.badge}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-[11px] text-slate-500">
                                                    {p.subtitle}
                                                </p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="text-xs font-bold text-slate-800">
                                                    {formatNumber(p.count)}
                                                </span>
                                                <span className="ml-1 text-[10px] text-slate-400">
                                                    ({pct}%)
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className={`h-full rounded-full ${p.barColor} transition-all duration-500`}
                                                style={{ width: `${Math.max(pct, 5)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* MOST VISITED PAGES */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">📊</span>
                                <h3 className="text-base font-bold text-slate-900">
                                    Most Visited Pages &amp; Sections
                                </h3>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                Popular portfolio paths, resume view screens, and contact sections.
                            </p>
                        </div>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            {formatNumber(totals.totalViews)} Total Views
                        </span>
                    </div>

                    <div className="mt-5 space-y-3">
                        {sortedPages.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                                No page view interactions recorded yet.
                            </div>
                        ) : (
                            sortedPages.map((pg) => {
                                const total = totals.totalViews || 1;
                                const pct = Math.round((pg.count / total) * 100);
                                return (
                                    <div
                                        key={pg.path}
                                        className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 hover:border-slate-200 transition"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-900">
                                                        {pg.title}
                                                    </span>
                                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                        {pg.category}
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                                                    {pg.path}
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="text-xs font-bold text-slate-800">
                                                    {formatNumber(pg.count)}
                                                </span>
                                                <span className="ml-1 text-[10px] text-slate-400">
                                                    ({pct}%)
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                                                style={{ width: `${Math.max(pct, 5)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            {/* SECTION: 7-DAY TREND HISTORY & LOG */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-lg">📈</span>
                            <h3 className="text-base font-bold text-slate-900">
                                Recent 7-Day Performance Log
                            </h3>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Aggregated daily timeline of candidate sessions, resume views, and outreach.
                        </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                        Asia/Kolkata Timezone (IST)
                    </span>
                </div>

                <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                <th className="pb-3 pr-4">Date</th>
                                <th className="pb-3 px-4 text-right">Page Views</th>
                                <th className="pb-3 px-4 text-right">Resume Downloads</th>
                                <th className="pb-3 px-4 text-right">Project Clicks</th>
                                <th className="pb-3 px-4 text-right">Contact Leads</th>
                                <th className="pb-3 px-4 text-right">Desktop / Mobile Split</th>
                                <th className="pb-3 pl-4 text-right">Last Signal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recentDays.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="py-8 text-center text-xs text-slate-400 italic"
                                    >
                                        No recent telemetry entries recorded in portfolio_daily_metrics yet.
                                    </td>
                                </tr>
                            ) : (
                                recentDays.map((d) => {
                                    const desktop = d.devices?.desktop || 0;
                                    const mobile = d.devices?.mobile || 0;
                                    const devTotal = desktop + mobile || 1;
                                    const dPct = Math.round((desktop / devTotal) * 100);
                                    const mPct = 100 - dPct;

                                    return (
                                        <tr key={d.date} className="hover:bg-slate-50/50">
                                            <td className="py-3 pr-4 font-mono font-semibold text-slate-800">
                                                {d.date}
                                                <span className="ml-2 font-sans font-normal text-slate-400 text-[11px]">
                                                    ({formatDate(d.date)})
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-right font-bold text-slate-800">
                                                {formatNumber(d.pageViews)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-bold text-[#65a30d]">
                                                {formatNumber(d.resumeDownloads)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-bold text-sky-600">
                                                {formatNumber(d.projectClicks)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-bold text-rose-600">
                                                {formatNumber(d.contactClicks)}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <span className="font-semibold text-indigo-700">
                                                    {dPct}% D
                                                </span>{" "}
                                                /{" "}
                                                <span className="font-semibold text-emerald-700">
                                                    {mPct}% M
                                                </span>
                                            </td>
                                            <td className="py-3 pl-4 text-right text-[11px] text-slate-400">
                                                {d.updatedAt ? new Date(d.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "—"}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
