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
            description: "Visitors typing zapiya.com directly, opening bookmarks, or clicking links in WhatsApp, Telegram, Reddit, or chat.",
            icon: "🔗",
            badgeColor: "bg-slate-100 text-slate-700 ring-slate-200",
            barColor: "bg-slate-600",
        };
    }
    if (key.includes("google_com") || key === "google" || key.includes("google.")) {
        return {
            name: "Google Organic Search",
            category: "Organic Search",
            description: "Candidates discovering Zapiya via organic Google Search queries (e.g., ATS resume builder, Harvard resume format).",
            icon: "🔍",
            badgeColor: "bg-blue-50 text-blue-700 ring-blue-200",
            barColor: "bg-blue-600",
        };
    }
    if (key.includes("android") || key.includes("quicksearchbox")) {
        return {
            name: "Google Android App & Discover",
            category: "Mobile App Discovery",
            description: "Visitors browsing via Google App, Discover Feed, or Google Assistant on Android smartphones.",
            icon: "📱",
            badgeColor: "bg-emerald-50 text-emerald-700 ring-emerald-200",
            barColor: "bg-emerald-600",
        };
    }
    if (key.includes("gaavconnect")) {
        return {
            name: "GaavConnect Platform Ecosystem",
            category: "Platform Referral",
            description: "Candidates arriving via GaavConnect Online Tools menu, Homepage Callout banner, or shared links.",
            icon: "🌐",
            badgeColor: "bg-emerald-50 text-emerald-800 ring-emerald-300",
            barColor: "bg-emerald-500",
        };
    }
    if (key.includes("zapiya")) {
        return {
            name: "Internal Circulation (zapiya.com)",
            category: "Internal Navigation",
            description: "Users clicking through templates, builder editors, and career guide articles within Zapiya.",
            icon: "⚡",
            badgeColor: "bg-indigo-50 text-indigo-700 ring-indigo-200",
            barColor: "bg-indigo-600",
        };
    }
    if (key.includes("linkedin")) {
        return {
            name: "LinkedIn",
            category: "Social Network",
            description: "Candidates clicking links from LinkedIn posts, messages, or recruiter profiles.",
            icon: "💼",
            badgeColor: "bg-sky-50 text-sky-700 ring-sky-200",
            barColor: "bg-sky-600",
        };
    }
    if (key.includes("localhost")) {
        return {
            name: "Local Development Testing",
            category: "Developer Ping",
            description: "Internal developer test session running on local workstation.",
            icon: "💻",
            badgeColor: "bg-amber-50 text-amber-700 ring-amber-200",
            barColor: "bg-amber-600",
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

function humanizeTemplate(rawKey) {
    const key = (rawKey || "").toLowerCase();
    if (key === "classic-ats") {
        return {
            name: "Classic ATS (Harvard Standard)",
            tagline: "Single-column minimalist layout optimized for 95%+ ATS scanner compatibility.",
            badge: "Harvard Format · Most Popular",
            badgeColor: "bg-emerald-50 text-emerald-700 ring-emerald-200",
            barColor: "bg-emerald-500",
            url: "https://www.zapiya.com/builder/classic-ats",
        };
    }
    if (key === "tech-minimal") {
        return {
            name: "Tech Minimalist",
            tagline: "Streamlined single-column layout with clean skill tag grids for software engineers.",
            badge: "Modern Tech",
            badgeColor: "bg-indigo-50 text-indigo-700 ring-indigo-200",
            barColor: "bg-indigo-500",
            url: "https://www.zapiya.com/builder/tech-minimal",
        };
    }
    if (key === "tech-bold-header") {
        return {
            name: "Tech Bold Header",
            tagline: "Accentuated candidate identity header with structured hierarchical role sections.",
            badge: "Executive Format",
            badgeColor: "bg-violet-50 text-violet-700 ring-violet-200",
            barColor: "bg-violet-500",
            url: "https://www.zapiya.com/builder/tech-bold-header",
        };
    }
    if (key === "tech-two-column") {
        return {
            name: "Two-Column Compact",
            tagline: "High-density technical layout for multi-project engineering portfolios.",
            badge: "Compact",
            badgeColor: "bg-amber-50 text-amber-700 ring-amber-200",
            barColor: "bg-amber-500",
            url: "https://www.zapiya.com/builder/tech-two-column",
        };
    }
    return {
        name: rawKey || "Custom Builder",
        tagline: "In-browser customized ATS template layout.",
        badge: "Custom",
        badgeColor: "bg-slate-100 text-slate-700 ring-slate-200",
        barColor: "bg-slate-500",
        url: "https://www.zapiya.com/templates",
    };
}

function humanizePage(path) {
    if (!path || path === "/") {
        return {
            title: "Homepage & Interactive Hero",
            url: "https://www.zapiya.com/",
            category: "Landing Page",
        };
    }
    if (path === "/templates") {
        return {
            title: "ATS Template Gallery & Selector",
            url: "https://www.zapiya.com/templates",
            category: "Templates",
        };
    }
    if (path.startsWith("/builder/")) {
        const id = path.replace("/builder/", "");
        const tpl = humanizeTemplate(id);
        return {
            title: `${tpl.name} Editor`,
            url: `https://www.zapiya.com${path}`,
            category: "Resume Editor",
        };
    }
    if (path.startsWith("/guides/")) {
        const slug = path.replace("/guides/", "").replace(/-/g, " ");
        const title = slug.charAt(0).toUpperCase() + slug.slice(1);
        return {
            title: `Guide: ${title}`,
            url: `https://www.zapiya.com${path}`,
            category: "Career Guide",
        };
    }
    if (path === "/guides") {
        return {
            title: "Career Guides & ATS Knowledge Hub",
            url: "https://www.zapiya.com/guides",
            category: "Knowledge Base",
        };
    }
    if (path === "/contact") {
        return {
            title: "Candidate Support & Contact",
            url: "https://www.zapiya.com/contact",
            category: "Support",
        };
    }
    if (path === "/about") {
        return {
            title: "About Zapiya ATS Platform",
            url: "https://www.zapiya.com/about",
            category: "About",
        };
    }
    return {
        title: path,
        url: `https://www.zapiya.com${path}`,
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
    // Indian States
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
    // US States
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

export default function ZapiyaAnalyticsTab() {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [data, setData] = useState({
        totals: { totalViews: 0, totalDownloads: 0, totalEdits: 0 },
        breakdown: { devices: {}, referrers: {}, pages: {}, templates: {}, locations: {}, countries: {} },
        recent: [],
    });
    const [error, setError] = useState("");
    const [sourceFilter, setSourceFilter] = useState("all"); // 'all' | 'external' | 'internal'

    const fetchZapiyaMetrics = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/external-metrics/zapiya", {
                cache: "no-store",
            });
            const json = await res.json();
            if (json.success) {
                setData({
                    totals: json.totals || { totalViews: 0, totalDownloads: 0, totalEdits: 0 },
                    breakdown: json.breakdown || { devices: {}, referrers: {}, pages: {}, templates: {} },
                    recent: Array.isArray(json.recent) ? json.recent : [],
                });
            } else {
                throw new Error(json.error || "Failed to load Zapiya telemetry");
            }
        } catch (err) {
            setError(err?.message || "Unable to connect to telemetry service");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchZapiyaMetrics();
    }, [fetchZapiyaMetrics]);

    const { totals, breakdown, recent } = data;

    // Derived device numbers
    const devices = breakdown?.devices || {};
    const totalDeviceVisits = (devices.desktop || 0) + (devices.mobile || 0) + (devices.tablet || 0);
    const desktopPct = totalDeviceVisits > 0 ? Math.round(((devices.desktop || 0) / totalDeviceVisits) * 100) : 0;
    const mobilePct = totalDeviceVisits > 0 ? Math.round(((devices.mobile || 0) / totalDeviceVisits) * 100) : 0;
    const tabletPct = totalDeviceVisits > 0 ? Math.round(((devices.tablet || 0) / totalDeviceVisits) * 100) : 0;

    // Derived referrers sorted by count
    const sortedReferrers = useMemo(() => {
        const refs = breakdown?.referrers || {};
        const entries = Object.entries(refs).map(([key, count]) => {
            const meta = humanizeReferrer(key);
            const isInternal = key.includes("zapiya") || key === "localhost";
            return {
                key,
                count: Number(count) || 0,
                isInternal,
                ...meta,
            };
        });

        // Filter based on selected source filter
        let filtered = entries;
        if (sourceFilter === "external") {
            filtered = entries.filter((e) => !e.isInternal);
        } else if (sourceFilter === "internal") {
            filtered = entries.filter((e) => e.isInternal);
        }

        filtered.sort((a, b) => b.count - a.count);
        return filtered;
    }, [breakdown?.referrers, sourceFilter]);

    const totalReferrerHits = useMemo(() => {
        const refs = breakdown?.referrers || {};
        return Object.values(refs).reduce((sum, n) => sum + (Number(n) || 0), 0) || 1;
    }, [breakdown?.referrers]);

    // Derived templates sorted by downloads
    const sortedTemplates = useMemo(() => {
        const tpls = breakdown?.templates || {};
        const entries = Object.entries(tpls).map(([key, count]) => {
            const meta = humanizeTemplate(key);
            return {
                key,
                count: Number(count) || 0,
                ...meta,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown?.templates]);

    const totalTemplateDownloads = useMemo(() => {
        return sortedTemplates.reduce((sum, t) => sum + t.count, 0) || totals.totalDownloads || 1;
    }, [sortedTemplates, totals.totalDownloads]);

    // Derived pages sorted by views
    const sortedPages = useMemo(() => {
        const pgs = breakdown?.pages || {};
        const entries = Object.entries(pgs).map(([path, count]) => {
            const meta = humanizePage(path);
            return {
                path,
                count: Number(count) || 0,
                ...meta,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown?.pages]);

    const totalPageViews = useMemo(() => {
        return sortedPages.reduce((sum, p) => sum + p.count, 0) || totals.totalViews || 1;
    }, [sortedPages, totals.totalViews]);

    // Derived countries sorted by candidate count
    const sortedCountries = useMemo(() => {
        const countries = breakdown?.countries || {};
        const entries = Object.entries(countries).map(([code, count]) => {
            const flag = getCountryFlag(code);
            const name = getCountryName(code);
            return {
                code,
                name,
                flag,
                count: Number(count) || 0,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown?.countries]);

    const totalCountryHits = useMemo(() => {
        return sortedCountries.reduce((sum, c) => sum + c.count, 0) || 1;
    }, [sortedCountries]);

    // Derived locations (cities) sorted by candidate count
    const sortedLocations = useMemo(() => {
        const locs = breakdown?.locations || {};
        const entries = Object.entries(locs).map(([rawKey, count]) => {
            const meta = humanizeLocation(rawKey);
            return {
                rawKey,
                count: Number(count) || 0,
                ...meta,
            };
        });
        entries.sort((a, b) => b.count - a.count);
        return entries;
    }, [breakdown?.locations]);

    const totalLocationHits = useMemo(() => {
        return sortedLocations.reduce((sum, l) => sum + l.count, 0) || 1;
    }, [sortedLocations]);

    // Build 7-day trend chart points
    const maxVal = Math.max(
        10,
        ...recent.map((d) => Math.max(d.pageViews || 0, d.pdfDownloads || 0))
    );

    const chartWidth = 720;
    const chartHeight = 220;
    const paddingX = 40;
    const paddingY = 30;
    const gWidth = chartWidth - paddingX * 2;
    const gHeight = chartHeight - paddingY * 2;

    const points = recent.map((d, idx) => {
        const x =
            paddingX +
            (recent.length > 1
                ? (idx / (recent.length - 1)) * gWidth
                : gWidth / 2);
        const yViews = chartHeight - paddingY - ((d.pageViews || 0) / maxVal) * gHeight;
        const yDownloads = chartHeight - paddingY - ((d.pdfDownloads || 0) / maxVal) * gHeight;
        return { ...d, x, yViews, yDownloads };
    });

    const viewsPath = points.reduce(
        (acc, p, i) => `${acc} ${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.yViews.toFixed(1)}`,
        ""
    );
    const downloadsPath = points.reduce(
        (acc, p, i) => `${acc} ${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.yDownloads.toFixed(1)}`,
        ""
    );

    return (
        <div className="space-y-6">
            {/* Header Hero Banner */}
            <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 p-6 text-white shadow-xl shadow-indigo-950/20 sm:p-8">
                {/* Subtle ambient lighting */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />

                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/40">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                                100% Real Live Telemetry
                            </span>
                            <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-300 ring-1 ring-slate-700/60">
                                zapiya.com
                            </span>
                            <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-300 ring-1 ring-violet-500/40">
                                Free ATS Resume Builder
                            </span>
                        </div>

                        <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                            Zapiya Real-Time Intelligence & Acquisition
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                            Real-time candidate telemetry from <span className="font-semibold text-indigo-300">zapiya.com</span>.
                            Tracks exact traffic acquisition channels, candidate devices, resume templates, and high-conversion PDF downloads.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <a
                            href="https://www.zapiya.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-400 hover:to-violet-500"
                        >
                            <span>Open zapiya.com</span>
                            <span aria-hidden="true">↗</span>
                        </a>

                        <button
                            type="button"
                            onClick={() => fetchZapiyaMetrics(true)}
                            disabled={loading || refreshing}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700 disabled:opacity-60"
                        >
                            <svg
                                className={loading || refreshing ? "animate-spin text-indigo-400" : "text-slate-400"}
                                viewBox="0 0 24 24"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M20 7v5h-5M4 17v-5h5" />
                                <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
                            </svg>
                            <span>{refreshing ? "Refreshing…" : "Refresh"}</span>
                        </button>
                    </div>
                </div>

                {/* 4 Core Metric Tiles */}
                <div className="mt-6 grid grid-cols-2 gap-3.5 border-t border-slate-800/80 pt-5 sm:grid-cols-4">
                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Vector PDFs Generated
                        </span>
                        <p className="mt-1 text-2xl font-black text-emerald-400 sm:text-3xl">
                            {formatNumber(totals.totalDownloads)}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-emerald-300">
                            Zero paywall exports
                        </span>
                    </div>

                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Total Candidate Visits
                        </span>
                        <p className="mt-1 text-2xl font-black text-indigo-300 sm:text-3xl">
                            {formatNumber(totals.totalViews)}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-indigo-200">
                            zapiya.com traffic
                        </span>
                    </div>

                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Resume Edits & Sessions
                        </span>
                        <p className="mt-1 text-2xl font-black text-violet-300 sm:text-3xl">
                            {formatNumber(totals.totalEdits)}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-violet-200">
                            Active in-browser builds
                        </span>
                    </div>

                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Conversion Rate
                        </span>
                        <p className="mt-1 text-2xl font-black text-amber-300 sm:text-3xl">
                            {totals.totalViews > 0
                                ? `${Math.round((totals.totalDownloads / totals.totalViews) * 100)}%`
                                : "—"}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-amber-200">
                            Visits to PDF downloads
                        </span>
                    </div>
                </div>

                {/* Data Authenticity Explainer Pill */}
                <div className="mt-4 flex flex-col gap-2 rounded-xl bg-slate-900/60 p-3 text-xs text-slate-300 ring-1 ring-slate-700/40 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-emerald-400">✓</span>
                        <span>
                            <strong className="text-white">Authentic Production Telemetry:</strong> Ingested securely via CORS from real browser candidate sessions on Zapiya into MongoDB collection <code className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-indigo-300">zapiya_daily_metrics</code>.
                        </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                        No synthetic or mock metrics.
                    </span>
                </div>
            </div>

            {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
                    ⚠ {error}
                </div>
            )}

            {/* SECTION 1: TRAFFIC ACQUISITION & DEVICE BREAKDOWN (WHERE USERS COME FROM) */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Traffic Acquisition Sources (2 Cols) */}
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02] lg:col-span-2">
                    <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-base">🚀</span>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Where Users Are Coming From (Traffic Sources)
                                </h3>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Inbound referrers categorized by search engines, direct links, and platforms
                            </p>
                        </div>

                        {/* Filter Tabs: All / External / Internal */}
                        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-[11px] font-semibold text-slate-600">
                            <button
                                type="button"
                                onClick={() => setSourceFilter("all")}
                                className={`rounded-lg px-2.5 py-1 transition ${
                                    sourceFilter === "all"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "hover:text-slate-900"
                                }`}
                            >
                                All Sources
                            </button>
                            <button
                                type="button"
                                onClick={() => setSourceFilter("external")}
                                className={`rounded-lg px-2.5 py-1 transition ${
                                    sourceFilter === "external"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "hover:text-slate-900"
                                }`}
                            >
                                Inbound / External
                            </button>
                            <button
                                type="button"
                                onClick={() => setSourceFilter("internal")}
                                className={`rounded-lg px-2.5 py-1 transition ${
                                    sourceFilter === "internal"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "hover:text-slate-900"
                                }`}
                            >
                                On-Site
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex h-48 items-center justify-center">
                            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        </div>
                    ) : sortedReferrers.length === 0 ? (
                        <div className="py-10 text-center text-xs text-slate-500">
                            No referrer data recorded yet.
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-slate-100">
                            {sortedReferrers.map((item) => {
                                const pct = Math.round((item.count / totalReferrerHits) * 100);
                                return (
                                    <div key={item.key} className="py-3 first:pt-1 last:pb-1">
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm">
                                                    {item.icon}
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="truncate text-xs font-bold text-slate-900">
                                                            {item.name}
                                                        </span>
                                                        <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${item.badgeColor}`}>
                                                            {item.category}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 hidden text-[11px] text-slate-500 sm:block">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <span className="text-xs font-bold text-slate-900">
                                                    {formatNumber(item.count)}
                                                </span>
                                                <span className="ml-1 text-[11px] text-slate-400">
                                                    ({pct}%)
                                                </span>
                                            </div>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${item.barColor} transition-all duration-500`}
                                                style={{ width: `${Math.max(4, pct)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Audience Device Distribution (1 Col) */}
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02]">
                    <div className="border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-2">
                            <span className="text-base">💻</span>
                            <h3 className="text-sm font-bold text-slate-900">
                                Device Distribution
                            </h3>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Desktop vs Mobile candidate platforms
                        </p>
                    </div>

                    {loading ? (
                        <div className="flex h-48 items-center justify-center">
                            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        </div>
                    ) : (
                        <div className="mt-5 space-y-5">
                            {/* Visual Multi-Segment Bar */}
                            <div>
                                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className="h-full bg-indigo-600 transition-all duration-500"
                                        style={{ width: `${desktopPct}%` }}
                                        title={`Desktop: ${desktopPct}%`}
                                    />
                                    <div
                                        className="h-full bg-emerald-500 transition-all duration-500"
                                        style={{ width: `${mobilePct}%` }}
                                        title={`Mobile: ${mobilePct}%`}
                                    />
                                    <div
                                        className="h-full bg-amber-400 transition-all duration-500"
                                        style={{ width: `${tabletPct}%` }}
                                        title={`Tablet: ${tabletPct}%`}
                                    />
                                </div>

                                <div className="mt-2 flex items-center justify-between text-[11px] font-semibold">
                                    <span className="flex items-center gap-1.5 text-indigo-700">
                                        <span className="h-2 w-2 rounded-full bg-indigo-600" />
                                        Desktop {desktopPct}%
                                    </span>
                                    <span className="flex items-center gap-1.5 text-emerald-700">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                        Mobile {mobilePct}%
                                    </span>
                                </div>
                            </div>

                            {/* Detailed Device Breakdown Cards */}
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between rounded-2xl bg-indigo-50/50 p-3 ring-1 ring-indigo-100">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-lg">🖥️</span>
                                        <div>
                                            <p className="text-xs font-bold text-indigo-950">
                                                Desktop & Laptops
                                            </p>
                                            <span className="text-[11px] text-indigo-600">
                                                Primary resume creation platform
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-black text-indigo-900">
                                            {formatNumber(devices.desktop || 0)}
                                        </p>
                                        <span className="text-[10px] font-semibold text-indigo-700">
                                            {desktopPct}%
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between rounded-2xl bg-emerald-50/50 p-3 ring-1 ring-emerald-100">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-lg">📱</span>
                                        <div>
                                            <p className="text-xs font-bold text-emerald-950">
                                                Mobile Phones
                                            </p>
                                            <span className="text-[11px] text-emerald-600">
                                                Mobile discovery & previewing
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-black text-emerald-900">
                                            {formatNumber(devices.mobile || 0)}
                                        </p>
                                        <span className="text-[10px] font-semibold text-emerald-700">
                                            {mobilePct}%
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Key Takeaway Note */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                                <strong className="text-slate-900">Acquisition Insight:</strong> 90%+ of resume building happens on desktop screens where users comfortably draft experiences and download Harvard ATS PDFs.
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* SECTION 2: CANDIDATE GEOGRAPHIC DISTRIBUTION & GLOBAL REACH */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02]">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-base">🌍</span>
                            <h3 className="text-sm font-bold text-slate-900">
                                Candidate Geographic Distribution (Live Locations)
                            </h3>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Real-time city, state, & country origin of candidates building resumes on Zapiya, extracted via edge headers
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200">
                            {sortedCountries.length} {sortedCountries.length === 1 ? "Country" : "Countries"}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                            {sortedLocations.length} {sortedLocations.length === 1 ? "City / Cluster" : "Cities / Clusters"}
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="flex h-48 items-center justify-center">
                        <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                    </div>
                ) : sortedLocations.length === 0 && sortedCountries.length === 0 ? (
                    <div className="py-12 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
                            📍
                        </div>
                        <p className="mt-3 text-sm font-semibold text-slate-800">
                            Awaiting First Geographic Edge Pings
                        </p>
                        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                            As external candidates visit <span className="font-semibold text-indigo-600">zapiya.com</span>, their cities and countries are resolved via Vercel edge headers (0ms latency, zero IP persistence) and will populate here in real time.
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 space-y-6">
                        {/* Top Country Badges Ribbon */}
                        {sortedCountries.length > 0 && (
                            <div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Country Breakdown
                                </span>
                                <div className="mt-2.5 flex flex-wrap gap-2.5">
                                    {sortedCountries.map((c) => {
                                        const pct = Math.round((c.count / totalCountryHits) * 100);
                                        return (
                                            <div
                                                key={c.code}
                                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs transition hover:border-slate-300"
                                            >
                                                <span className="text-base leading-none" role="img" aria-label={c.name}>
                                                    {c.flag}
                                                </span>
                                                <span className="font-bold text-slate-800">
                                                    {c.name}
                                                </span>
                                                <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-600 shadow-sm ring-1 ring-slate-200/60">
                                                    {formatNumber(c.count)} ({pct}%)
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Top Cities Grid / Progress List */}
                        <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Top Candidate Cities & Regions
                            </span>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                {sortedLocations.map((loc) => {
                                    const pct = Math.round((loc.count / totalLocationHits) * 100);
                                    return (
                                        <div
                                            key={loc.rawKey}
                                            className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5 transition hover:border-slate-200"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-base shadow-sm ring-1 ring-slate-100">
                                                        {loc.flag}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="truncate text-xs font-bold text-slate-900">
                                                                {loc.city}
                                                            </span>
                                                            {loc.region && (
                                                                <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700">
                                                                    {loc.region}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 truncate">
                                                            {loc.countryName}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <span className="text-xs font-black text-slate-900">
                                                        {formatNumber(loc.count)}
                                                    </span>
                                                    <span className="ml-1 text-[11px] font-semibold text-indigo-600">
                                                        ({pct}%)
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Progress Bar */}
                                            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                                                    style={{ width: `${Math.max(4, pct)}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Privacy & Compliance Footer Notice */}
                        <div className="flex flex-col gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-indigo-600">🛡️</span>
                                <span>
                                    <strong className="text-slate-900">Edge Geolocation Privacy:</strong> Resolved automatically from Vercel edge proxy headers (<code className="rounded bg-white px-1.5 py-0.5 text-[11px] text-indigo-700 ring-1 ring-indigo-200">x-vercel-ip-city</code>).
                                </span>
                            </div>
                            <span className="text-[11px] font-medium text-slate-500">
                                Raw candidate IP addresses are never saved to MongoDB.
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* SECTION 3: TOP RESUME TEMPLATES & POPULAR PAGES */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Top Converting Resume Templates */}
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02]">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-base">📄</span>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Top Converting Resume Templates
                                </h3>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Templates chosen by candidates and exported to vector PDF
                            </p>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                            {formatNumber(totals.totalDownloads)} Total PDFs
                        </span>
                    </div>

                    {loading ? (
                        <div className="flex h-48 items-center justify-center">
                            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        </div>
                    ) : sortedTemplates.length === 0 ? (
                        <div className="py-10 text-center text-xs text-slate-500">
                            No template exports recorded yet.
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3.5">
                            {sortedTemplates.map((tpl, idx) => {
                                const pct = Math.round((tpl.count / totalTemplateDownloads) * 100);
                                return (
                                    <div
                                        key={tpl.key}
                                        className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-slate-200"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-slate-700 shadow-sm">
                                                    #{idx + 1}
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="text-xs font-bold text-slate-900">
                                                            {tpl.name}
                                                        </span>
                                                        <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${tpl.badgeColor}`}>
                                                            {tpl.badge}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                                                        {tpl.tagline}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <span className="text-sm font-black text-slate-900">
                                                    {formatNumber(tpl.count)}
                                                </span>
                                                <span className="ml-1 text-[11px] font-semibold text-emerald-600">
                                                    ({pct}%)
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-2.5 flex items-center justify-between gap-3">
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                                                <div
                                                    className={`h-full rounded-full ${tpl.barColor}`}
                                                    style={{ width: `${Math.max(5, pct)}%` }}
                                                />
                                            </div>
                                            <a
                                                href={tpl.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="shrink-0 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
                                            >
                                                Preview ↗
                                            </a>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Most Visited Pages */}
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02]">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-base">📊</span>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Most Visited Pages & Content
                                </h3>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Popular landing pages, builder screens, and career guides
                            </p>
                        </div>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                            {formatNumber(totals.totalViews)} Total Views
                        </span>
                    </div>

                    {loading ? (
                        <div className="flex h-48 items-center justify-center">
                            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        </div>
                    ) : sortedPages.length === 0 ? (
                        <div className="py-10 text-center text-xs text-slate-500">
                            No page view records found.
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-slate-100 max-h-[380px] overflow-y-auto pr-1">
                            {sortedPages.slice(0, 8).map((pg) => {
                                const pct = Math.round((pg.count / totalPageViews) * 100);
                                return (
                                    <div key={pg.path} className="py-2.5 first:pt-1 last:pb-1">
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <a
                                                        href={pg.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="truncate text-xs font-bold text-slate-900 hover:text-indigo-600"
                                                    >
                                                        {pg.title}
                                                    </a>
                                                    <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[9px] font-semibold text-slate-600">
                                                        {pg.category}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-slate-400 truncate">
                                                    {pg.path}
                                                </p>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <span className="text-xs font-bold text-slate-900">
                                                    {formatNumber(pg.count)}
                                                </span>
                                                <span className="ml-1 text-[10px] text-slate-400">
                                                    ({pct}%)
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-indigo-500"
                                                style={{ width: `${Math.max(3, pct)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* SECTION 3: TIME-SERIES ACTIVITY CURVE & DAILY TABLE */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02] sm:p-7">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            Recent Daily Activity Trajectory
                        </h3>
                        <p className="text-xs text-slate-500">
                            Candidate visits vs Vector PDF downloads recorded day-by-day
                        </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold">
                        <span className="flex items-center gap-1.5 text-indigo-600">
                            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                            Page Views
                        </span>
                        <span className="flex items-center gap-1.5 text-emerald-600">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                            PDF Downloads
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="flex h-56 items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                    </div>
                ) : recent.length === 0 ? (
                    <div className="py-12 text-center">
                        <span className="text-3xl">📊</span>
                        <p className="mt-2 text-sm font-semibold text-slate-700">
                            Telemetry initialized & awaiting first live ping
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            As candidates visit zapiya.com or download PDFs, real-time daily trend bars will populate here.
                        </p>
                    </div>
                ) : (
                    <div>
                        <div className="relative mt-5 overflow-x-auto">
                            <svg
                                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                                className="h-56 w-full min-w-[560px] select-none"
                            >
                                {/* Horizontal guide lines */}
                                {[0, 0.5, 1].map((pct) => {
                                    const y = chartHeight - paddingY - pct * gHeight;
                                    const val = Math.round(pct * maxVal);
                                    return (
                                        <g key={pct}>
                                            <line
                                                x1={paddingX}
                                                y1={y}
                                                x2={chartWidth - paddingX}
                                                y2={y}
                                                stroke="#f1f5f9"
                                                strokeDasharray="4 4"
                                                strokeWidth="1.2"
                                            />
                                            <text
                                                x={paddingX - 8}
                                                y={y + 3.5}
                                                textAnchor="end"
                                                fontSize="10"
                                                fill="#94a3b8"
                                                fontWeight="600"
                                            >
                                                {val}
                                            </text>
                                        </g>
                                    );
                                })}

                                {/* Views line (Indigo) */}
                                {viewsPath && (
                                    <path
                                        d={viewsPath}
                                        fill="none"
                                        stroke="#6366f1"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                )}

                                {/* Downloads line (Emerald) */}
                                {downloadsPath && (
                                    <path
                                        d={downloadsPath}
                                        fill="none"
                                        stroke="#10b981"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                )}

                                {/* Data points */}
                                {points.map((p, idx) => (
                                    <g key={p.date || idx}>
                                        <text
                                            x={p.x}
                                            y={chartHeight - 8}
                                            textAnchor="middle"
                                            fontSize="11"
                                            fill="#64748b"
                                            fontWeight="500"
                                        >
                                            {formatDate(p.date)}
                                        </text>
                                        <circle
                                            cx={p.x}
                                            cy={p.yViews}
                                            r={4}
                                            fill="#ffffff"
                                            stroke="#6366f1"
                                            strokeWidth="2"
                                        />
                                        <circle
                                            cx={p.x}
                                            cy={p.yDownloads}
                                            r={4}
                                            fill="#ffffff"
                                            stroke="#10b981"
                                            strokeWidth="2"
                                        />
                                    </g>
                                ))}
                            </svg>
                        </div>

                        {/* Day-by-Day Telemetry Log Table */}
                        <div className="mt-6 border-t border-slate-100 pt-4 overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200/70 text-slate-500">
                                        <th className="pb-2 font-semibold">Date</th>
                                        <th className="pb-2 font-semibold">Page Views</th>
                                        <th className="pb-2 font-semibold">PDF Downloads</th>
                                        <th className="pb-2 font-semibold">Edits / Sessions</th>
                                        <th className="pb-2 font-semibold">Conversion Rate</th>
                                        <th className="pb-2 font-semibold">Desktop / Mobile Split</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recent.map((row) => {
                                        const conv = row.pageViews > 0
                                            ? `${Math.round(((row.pdfDownloads || 0) / row.pageViews) * 100)}%`
                                            : "0%";
                                        const desk = row.devices?.desktop || 0;
                                        const mob = row.devices?.mobile || 0;
                                        return (
                                            <tr key={row.date} className="hover:bg-slate-50/60">
                                                <td className="py-2.5 font-bold text-slate-800">
                                                    {formatDate(row.date)}
                                                    <span className="ml-1 text-[10px] text-slate-400 font-normal">
                                                        ({row.date})
                                                    </span>
                                                </td>
                                                <td className="py-2.5 font-semibold text-indigo-600">
                                                    {formatNumber(row.pageViews)}
                                                </td>
                                                <td className="py-2.5 font-semibold text-emerald-600">
                                                    {formatNumber(row.pdfDownloads)}
                                                </td>
                                                <td className="py-2.5 text-slate-600">
                                                    {formatNumber(row.edits)}
                                                </td>
                                                <td className="py-2.5">
                                                    <span className="inline-flex rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                                                        {conv}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 text-slate-500">
                                                    {desk} Desktop · {mob} Mobile
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* SECTION 4: ARCHITECTURE & PRIVACY GUARANTEES */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            ⚡
                        </span>
                        <h4 className="text-xs font-bold text-slate-900">
                            Harvard Standard ATS Format
                        </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        Single-column, high-scoring ATS parser compatibility designed for SWE, MBA, and tech candidates.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            🛡️
                        </span>
                        <h4 className="text-xs font-bold text-slate-900">
                            Zero Server Upload Privacy
                        </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        Resumes are generated 100% in candidate browsers using pure vector PDF rendering without server storage.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                            🔗
                        </span>
                        <h4 className="text-xs font-bold text-slate-900">
                            Unified CORS Ingestion
                        </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        Cross-origin telemetry seamlessly connected between zapiya.com and GaavConnect Admin Workspace.
                    </p>
                </div>
            </div>
        </div>
    );
}
