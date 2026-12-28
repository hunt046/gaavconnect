"use client";

import { useCallback, useEffect, useState } from "react";

function formatNumber(num) {
    if (num === null || num === undefined) return "0";
    return new Intl.NumberFormat("en-IN").format(num);
}

const PLACEMENT_LABELS = {
    tools_banner_cta: {
        name: "Tools Promo Banner — Open FitLedger Live",
        badge: "Tools Suite",
        description: "Primary CTA button inside the dark FitLedger spotlight card below PDF & image tools.",
    },
    tools_banner_pricing: {
        name: "Tools Promo Banner — ₹4,999/Yr Plan Details",
        badge: "High Intent",
        description: "Secondary pricing CTA inside the Tools Promo Banner linking directly to #pricing.",
    },
    home_tools_card: {
        name: "Homepage Tools Showcase Card",
        badge: "Homepage",
        description: "Dedicated FitLedger Gym Billing OS card in the Free Tools Showcase grid on gaavconnect.in/.",
    },
    navbar_dropdown: {
        name: "Desktop Navbar Tools Dropdown",
        badge: "Header Nav",
        description: "Click on FitLedger Gym Billing OS inside the desktop Free Online Tools menu.",
    },
    navbar_mobile: {
        name: "Mobile Navigation Drawer",
        badge: "Mobile Menu",
        description: "Tap on FitLedger Gym Billing OS inside the responsive mobile navigation menu.",
    },
    footer_ecosystem: {
        name: "Site Footer Ecosystem Link",
        badge: "Site-Wide",
        description: "Click on FitLedger Gym Billing OS in the global footer across all pages.",
    },
};

function getPlacementInfo(rawKey) {
    if (PLACEMENT_LABELS[rawKey]) return PLACEMENT_LABELS[rawKey];
    return {
        name: rawKey.replace(/_/g, " "),
        badge: "Placement",
        description: "Tracked FitLedger referral link placement.",
    };
}

export default function FitLedgerAnalyticsTab() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [copiedSnippet, setCopiedSnippet] = useState(false);

    const fetchFitLedgerMetrics = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError("");

        try {
            const url = isRefresh
                ? "/api/external-metrics/fitledger?refresh=true"
                : "/api/external-metrics/fitledger";
            const res = await fetch(url, {
                cache: "no-store",
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || "Failed to load FitLedger telemetry");
            }
            setData(json);
        } catch (err) {
            setError(err.message || "Network error fetching FitLedger telemetry.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchFitLedgerMetrics();
    }, [fetchFitLedgerMetrics]);

    const totals = data?.totals || {
        totalReferralClicks: 0,
        totalPricingClicks: 0,
        totalViews: 0,
        totalSignups: 0,
        totalDemos: 0,
        totalBillingActions: 0,
    };
    const breakdown = data?.breakdown || {
        devices: { desktop: 0, mobile: 0, tablet: 0 },
        placements: {},
        sourcePages: {},
        referrers: {},
        locations: {},
        countries: {},
    };
    const recent = Array.isArray(data?.recent) ? data.recent : [];

    const placementEntries = Object.entries(breakdown.placements || {}).sort((a, b) => b[1] - a[1]);
    const totalPlacementHits = placementEntries.reduce((acc, [, v]) => acc + v, 0);

    const sourcePageEntries = Object.entries(breakdown.sourcePages || {}).sort((a, b) => b[1] - a[1]);
    const locationEntries = Object.entries(breakdown.locations || {}).sort((a, b) => b[1] - a[1]);
    const totalLocHits = locationEntries.reduce((acc, [, v]) => acc + v, 0);

    const devices = breakdown.devices || { desktop: 0, mobile: 0, tablet: 0 };
    const totalDeviceHits = (devices.desktop || 0) + (devices.mobile || 0) + (devices.tablet || 0);
    const desktopPct = totalDeviceHits > 0 ? Math.round(((devices.desktop || 0) / totalDeviceHits) * 100) : 0;
    const mobilePct = totalDeviceHits > 0 ? Math.round(((devices.mobile || 0) / totalDeviceHits) * 100) : 0;
    const tabletPct = totalDeviceHits > 0 ? Math.max(0, 100 - desktopPct - mobilePct) : 0;

    const appSnippet = `// Already hardened with bot/localhost/sessionStorage guards if using metrics.js
const host = window.location.hostname.toLowerCase();
const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1" || host.endsWith(".local");
const isBot = navigator.webdriver || /Googlebot|Lighthouse|PageSpeed|HeadlessChrome|bot|crawler|spider/i.test(navigator.userAgent);
if (!isLocal && !isBot && !sessionStorage.getItem("fl_view_sent")) {
  sessionStorage.setItem("fl_view_sent", "1");
  fetch("https://www.gaavconnect.in/api/external-metrics/fitledger", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      action: "view", // or "signup" | "demo" | "pricing_click" | "billing_action"
      path: window.location.pathname,
      referrer: document.referrer,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    })
  }).catch(() => {});
}`;

    const handleCopySnippet = async () => {
        try {
            await navigator.clipboard.writeText(appSnippet);
            setCopiedSnippet(true);
            setTimeout(() => setCopiedSnippet(false), 2000);
        } catch {}
    };

    return (
        <div className="space-y-6">
            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-3xl border border-blue-200/50 bg-gradient-to-br from-[#05070B] via-[#0f172a] to-[#172554] p-6 text-white shadow-xl shadow-blue-950/20 sm:p-8">
                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/40">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                                Referral &amp; App Telemetry Active
                            </span>
                            <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs font-semibold text-sky-200 ring-1 ring-slate-700/60">
                                fitledger.gaavconnect.in
                            </span>
                            <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-sky-300 ring-1 ring-blue-500/40">
                                ₹4,999/Yr Gym SaaS
                            </span>
                        </div>

                        <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                            FitLedger Acquisition &amp; Conversion Metrics
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                            Tracks every outbound click from GaavConnect tools, homepage, navbar, and footer to{" "}
                            <span className="font-semibold text-sky-300">fitledger.gaavconnect.in</span>, plus optional in-app views and signups.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <a
                            href="https://fitledger.gaavconnect.in/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
                        >
                            <span>Open FitLedger</span>
                            <span aria-hidden="true">↗</span>
                        </a>

                        <button
                            type="button"
                            onClick={() => fetchFitLedgerMetrics(true)}
                            disabled={loading || refreshing}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700 disabled:opacity-60"
                        >
                            <span>{refreshing ? "Refreshing…" : "Refresh"}</span>
                        </button>
                    </div>
                </div>

                {/* 4 KPI Tiles */}
                <div className="mt-6 grid grid-cols-2 gap-3.5 border-t border-slate-800/80 pt-5 sm:grid-cols-4">
                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            GaavConnect Referral Clicks
                        </span>
                        <p className="mt-1 text-2xl font-black text-sky-300 sm:text-3xl">
                            {formatNumber(totals.totalReferralClicks)}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-sky-200">
                            All promo CTA clicks
                        </span>
                    </div>

                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Pricing Intent Clicks
                        </span>
                        <p className="mt-1 text-2xl font-black text-amber-300 sm:text-3xl">
                            {formatNumber(totals.totalPricingClicks)}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-amber-200">
                            ₹4,999/Yr Plan Details
                        </span>
                    </div>

                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            FitLedger App Views
                        </span>
                        <p className="mt-1 text-2xl font-black text-emerald-400 sm:text-3xl">
                            {formatNumber(totals.totalViews)}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-emerald-300">
                            Direct site telemetry
                        </span>
                    </div>

                    <div className="rounded-2xl bg-slate-800/50 p-4 ring-1 ring-slate-700/50">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Signups &amp; Demos
                        </span>
                        <p className="mt-1 text-2xl font-black text-violet-300 sm:text-3xl">
                            {formatNumber((totals.totalSignups || 0) + (totals.totalDemos || 0))}
                        </p>
                        <span className="mt-1 inline-block text-[11px] font-medium text-violet-200">
                            {totals.totalSignups || 0} signups · {totals.totalDemos || 0} demos
                        </span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
                    ⚠ {error}
                </div>
            )}

            {/* Placement Performance + Device Split */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
                    <div className="border-b border-slate-100 pb-4">
                        <h3 className="text-sm font-bold text-slate-900">
                            🎯 Promo Placement Performance on GaavConnect
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Shows which placement on gaavconnect.in sends the most clicks to FitLedger.
                        </p>
                    </div>

                    {loading ? (
                        <div className="flex h-44 items-center justify-center">
                            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                        </div>
                    ) : placementEntries.length === 0 ? (
                        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                            No placement clicks recorded yet. As visitors click FitLedger links on{" "}
                            <code>/tools</code>, homepage, navbar, or footer, each placement populates live here.
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {placementEntries.map(([key, count]) => {
                                const info = getPlacementInfo(key);
                                const pct = totalPlacementHits > 0 ? Math.round((count / totalPlacementHits) * 100) : 0;
                                return (
                                    <div key={key} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-3.5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-900">{info.name}</span>
                                                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                                                        {info.badge}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-[11px] text-slate-500">{info.description}</p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="text-xs font-black text-slate-900">{formatNumber(count)}</span>
                                                <span className="ml-1 text-[11px] text-slate-400">({pct}%)</span>
                                            </div>
                                        </div>
                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                                            <div
                                                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                                style={{ width: `${Math.max(4, pct)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Device Distribution */}
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
                    <div className="border-b border-slate-100 pb-4">
                        <h3 className="text-sm font-bold text-slate-900">💻 Device Distribution</h3>
                        <p className="mt-0.5 text-xs text-slate-500">Mobile vs Desktop clicks</p>
                    </div>

                    <div className="mt-5 space-y-4">
                        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full bg-blue-600" style={{ width: `${desktopPct}%` }} />
                            <div className="h-full bg-emerald-500" style={{ width: `${mobilePct}%` }} />
                            <div className="h-full bg-amber-400" style={{ width: `${tabletPct}%` }} />
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div className="flex items-center justify-between rounded-xl bg-blue-50/70 p-3">
                                <span className="font-bold text-blue-950">🖥️ Desktop</span>
                                <span className="font-black text-blue-900">
                                    {formatNumber(devices.desktop || 0)} ({desktopPct}%)
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 p-3">
                                <span className="font-bold text-emerald-950">📱 Mobile</span>
                                <span className="font-black text-emerald-900">
                                    {formatNumber(devices.mobile || 0)} ({mobilePct}%)
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-amber-50/70 p-3">
                                <span className="font-bold text-amber-950">📲 Tablet</span>
                                <span className="font-black text-amber-900">
                                    {formatNumber(devices.tablet || 0)} ({tabletPct}%)
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Source Pages & Geo */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900">
                        📄 Top Converting GaavConnect Pages
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Exact routes on gaavconnect.in generating FitLedger clicks
                    </p>
                    {sourcePageEntries.length === 0 ? (
                        <p className="mt-4 text-xs text-slate-400">No source page clicks recorded yet.</p>
                    ) : (
                        <div className="mt-4 space-y-2">
                            {sourcePageEntries.slice(0, 10).map(([page, count]) => (
                                <div
                                    key={page}
                                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                                >
                                    <code className="font-semibold text-slate-800">{page}</code>
                                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-bold text-blue-800">
                                        {formatNumber(count)} clicks
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900">
                        🌍 Visitor Cities &amp; Regions
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Resolved via Vercel Edge headers (privacy-safe)
                    </p>
                    {locationEntries.length === 0 ? (
                        <p className="mt-4 text-xs text-slate-400">No geographic hits recorded yet.</p>
                    ) : (
                        <div className="mt-4 space-y-2">
                            {locationEntries.slice(0, 10).map(([loc, count]) => {
                                const pct = totalLocHits > 0 ? Math.round((count / totalLocHits) * 100) : 0;
                                return (
                                    <div
                                        key={loc}
                                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                                    >
                                        <span className="font-semibold text-slate-800">{loc}</span>
                                        <span className="font-bold text-slate-900">
                                            {formatNumber(count)} ({pct}%)
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* 14-Day Trend */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900">📈 Daily Referral &amp; App Activity</h3>
                <p className="mt-0.5 text-xs text-slate-500">Recent daily buckets (IST)</p>
                {recent.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-400">No daily telemetry buckets recorded yet.</p>
                ) : (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="py-2 pr-4 font-bold">Date</th>
                                    <th className="py-2 px-3 font-bold">Referral Clicks</th>
                                    <th className="py-2 px-3 font-bold">Pricing Clicks</th>
                                    <th className="py-2 px-3 font-bold">App Views</th>
                                    <th className="py-2 pl-3 font-bold">Signups / Demos</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recent.map((row) => (
                                    <tr key={row.date} className="text-slate-700">
                                        <td className="py-2.5 pr-4 font-semibold text-slate-900">{row.date}</td>
                                        <td className="py-2.5 px-3 font-bold text-blue-700">
                                            {formatNumber(row.gaavconnectClicks || 0)}
                                        </td>
                                        <td className="py-2.5 px-3 font-bold text-amber-700">
                                            {formatNumber(row.pricingClicks || 0)}
                                        </td>
                                        <td className="py-2.5 px-3 font-bold text-emerald-700">
                                            {formatNumber(row.pageViews || 0)}
                                        </td>
                                        <td className="py-2.5 pl-3">
                                            {formatNumber((row.signups || 0) + (row.demos || 0))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Optional In-App Telemetry Snippet for FitLedger repo */}
            <div className="rounded-3xl border border-slate-200 bg-slate-900 p-6 text-slate-200 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-white">
                            🔌 Optional: Send In-App Views &amp; Signups from fitledger.gaavconnect.in
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400">
                            GaavConnect outbound clicks are already tracked automatically. To also stream live page views &amp; gym signups from the FitLedger app, add this beacon to FitLedger:
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleCopySnippet}
                        className="shrink-0 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500"
                    >
                        {copiedSnippet ? "✓ Copied!" : "Copy Beacon Snippet"}
                    </button>
                </div>
                <pre className="mt-4 overflow-x-auto rounded-2xl bg-slate-950 p-4 text-[11px] leading-relaxed text-sky-300">
                    <code>{appSnippet}</code>
                </pre>
            </div>
        </div>
    );
}
