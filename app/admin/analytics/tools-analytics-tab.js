"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

function formatNumber(num) {
    if (num === null || num === undefined) return "0";
    return new Intl.NumberFormat("en-IN").format(num);
}

function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDateTime(isoString) {
    if (!isoString) return "—";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(d);
}

const TOOLS_MENU = [
    {
        id: "all",
        label: "All Tools Suite",
        icon: "⚡",
        badge: "Aggregated",
        color: "emerald",
    },
    {
        id: "id-card-combiner",
        label: "ID Card Combiner",
        icon: "🆔",
        badge: "Top Traffic",
        color: "emerald",
        href: "/tools/id-card-combiner",
    },
    {
        id: "photo-resizer",
        label: "Photo & Sign Resizer",
        icon: "🪪",
        badge: "Govt Exams",
        color: "emerald",
        href: "/tools/photo-resizer",
    },
    {
        id: "image-compressor",
        label: "Target KB Compressor",
        icon: "🗜️",
        badge: "Images",
        color: "blue",
        href: "/tools/image-compressor",
    },
    {
        id: "passport-photo",
        label: "Passport Photo Maker",
        icon: "📸",
        badge: "Print / 4x6",
        color: "amber",
        href: "/tools/passport-photo",
    },
    {
        id: "pdf",
        label: "SafeDocs PDF",
        icon: "📄",
        badge: "Documents",
        color: "violet",
        href: "/tools/pdf",
    },
];

const TIER_FILTERS = [
    { id: "all", label: "All Users" },
    { id: "paid", label: "👑 Paid (Pro Pass)" },
    { id: "free", label: "👤 Free Users" },
];

export default function ToolsAnalyticsTab() {
    const [selectedTool, setSelectedTool] = useState("all");
    const [range, setRange] = useState("7d");
    const [tierFilter, setTierFilter] = useState("all");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState("");

    const fetchData = useCallback(async (currentTool, currentRange, currentTier, forceRefresh = false) => {
        const t = currentTool || selectedTool;
        const r = currentRange || range;
        const tf = currentTier || tierFilter;
        setLoading(true);
        setError("");
        try {
            const url = `/api/admin/analytics/tools?range=${r}&toolId=${t}&tier=${tf}${forceRefresh ? "&refresh=true" : ""}`;
            const res = await fetch(url, { cache: "no-store" });
            const json = await res.json();
            const payload = json.data || json;
            if (json.success && (payload.summary || payload.byToolList || json.data)) {
                setData(payload);
                setLastUpdated(new Date().toLocaleTimeString("en-IN"));
            } else {
                throw new Error(json.message || "Failed to load tool metrics");
            }
        } catch (err) {
            setError(err.message || "Network error loading tool analytics.");
        } finally {
            setLoading(false);
        }
    }, [selectedTool, range, tierFilter]);

    useEffect(() => {
        fetchData(selectedTool, range, tierFilter);
    }, [fetchData, selectedTool, range, tierFilter]);

    const handleToolChange = (toolId) => {
        setSelectedTool(toolId);
    };

    const handleRangeChange = (newRange) => {
        setRange(newRange);
    };

    const handleTierChange = (newTier) => {
        setTierFilter(newTier);
    };

    const summary = data?.summary || {
        totalViews: 0,
        totalOperations: 0,
        totalDownloads: 0,
        totalBytesSaved: 0,
        conversionRate: "0%",
    };

    const tierSummary = data?.tierSummary || {
        paid: { views: 0, operations: 0, downloads: 0 },
        free: { views: 0, operations: 0, downloads: 0 },
        activeProPasses: 0,
    };

    const currentMeta = data?.currentMeta || {};
    const byToolList = data?.byToolList || [];
    const operationsBreakdown = data?.operationsBreakdown || {};
    const devices = data?.devices || { mobile: 0, desktop: 0, tablet: 0 };
    const devicePercentages = data?.devicePercentages || { mobile: 0, desktop: 0, tablet: 0 };
    const trends = data?.trends || [];
    const recentActivity = data?.recentActivity || [];

    return (
        <div className="space-y-8 animate-in fade-in duration-200">
            {/* Tool Selection Tabs Bar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                    {TOOLS_MENU.map((item) => {
                        const isSelected = selectedTool === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleToolChange(item.id)}
                                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                                    isSelected
                                        ? "bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-600"
                                        : "bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60"
                                }`}
                            >
                                <span className="text-sm">{item.icon}</span>
                                <span>{item.label}</span>
                                <span
                                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                                        isSelected
                                            ? "bg-white/20 text-white"
                                            : "bg-slate-200/70 text-slate-600"
                                    }`}
                                >
                                    {item.badge}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Tier, Range Filters & Refresh */}
                <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
                        {TIER_FILTERS.map((tf) => (
                            <button
                                key={tf.id}
                                type="button"
                                onClick={() => handleTierChange(tf.id)}
                                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                                    tierFilter === tf.id
                                        ? tf.id === "paid"
                                            ? "bg-amber-500 text-white shadow-sm"
                                            : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {tf.label}
                            </button>
                        ))}
                    </div>

                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
                        {[
                            { id: "24h", label: "24h" },
                            { id: "7d", label: "7D" },
                            { id: "30d", label: "30D" },
                            { id: "90d", label: "90D" },
                            { id: "all", label: "All Time" },
                        ].map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => handleRangeChange(p.id)}
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                    range === p.id
                                        ? "bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => fetchData(selectedTool, range, tierFilter, true)}
                        disabled={loading}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                        title="Refresh data"
                    >
                        <svg
                            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                        </svg>
                    </button>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
                    ⚠️ {error}
                </div>
            )}

            {/* Subheader Banner */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-sm">
                                {currentMeta.icon || "⚡"}
                            </span>
                            <h2 className="text-base font-bold text-slate-900">
                                {currentMeta.name || "Online Tools Analytics"}
                            </h2>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            {currentMeta.tagline ||
                                "100% privacy-preserved browser processing telemetry with zero server uploads."}
                        </p>
                    </div>

                    {currentMeta.href && (
                        <Link
                            href={currentMeta.href}
                            target="_blank"
                            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                        >
                            <span>Open Live Tool</span>
                            <span>↗</span>
                        </Link>
                    )}
                </div>
            </div>

            {/* 4 High-Impact KPI Stat Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* 1. Page Views */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Tool Page Views</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </div>
                    </div>
                    <div className="mt-3">
                        <span className="text-2xl font-bold tracking-tight text-slate-900">
                            {formatNumber(summary.totalViews)}
                        </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                        {selectedTool === "all" ? "Total visits across all tools" : `Visits to ${selectedTool}`} in {range}
                    </p>
                </div>

                {/* 2. Total Operations */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Actions Processed</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                    </div>
                    <div className="mt-3">
                        <span className="text-2xl font-bold tracking-tight text-slate-900">
                            {formatNumber(summary.totalOperations)}
                        </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Resizes, compressions &amp; sheet renders
                    </p>
                </div>

                {/* 3. Total Downloads */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">File Downloads</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                        </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-2xl font-bold tracking-tight text-slate-900">
                            {formatNumber(summary.totalDownloads)}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            {summary.conversionRate} complete
                        </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Successfully saved to user devices
                    </p>
                </div>

                {/* 4. Bandwidth / Storage Saved */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Storage Saved</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                    </div>
                    <div className="mt-3">
                        <span className="text-2xl font-bold tracking-tight text-slate-900">
                            {formatBytes(summary.totalBytesSaved)}
                        </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Via Target KB &amp; PDF compressors
                    </p>
                </div>
            </div>

            {/* Daily Trends Visualization */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">Tool Activity Over Time</h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Daily distribution of visits, operations, and file downloads ({range})
                        </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold">
                        <span className="flex items-center gap-1.5 text-blue-600">
                            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Views
                        </span>
                        <span className="flex items-center gap-1.5 text-emerald-600">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Processed
                        </span>
                        <span className="flex items-center gap-1.5 text-violet-600">
                            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" /> Downloads
                        </span>
                    </div>
                </div>

                {trends.length === 0 ? (
                    <div className="mt-6 flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                        <span className="text-2xl">📊</span>
                        <p className="mt-2 text-xs font-semibold text-slate-700">No usage recorded in this period</p>
                        <p className="mt-1 text-[11px] text-slate-500">
                            When users visit tools or execute tasks, daily activity bars will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-6 space-y-3">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
                            {trends.map((t) => (
                                <div
                                    key={t.date}
                                    className="flex flex-col rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:bg-slate-100"
                                >
                                    <span className="text-[11px] font-bold text-slate-600">{t.date.slice(5)}</span>
                                    <div className="mt-2 space-y-1 text-xs">
                                        <div className="flex items-center justify-between text-blue-700">
                                            <span>Views</span>
                                            <strong className="font-bold">{t.views}</strong>
                                        </div>
                                        <div className="flex items-center justify-between text-emerald-700">
                                            <span>Done</span>
                                            <strong className="font-bold">{t.operations}</strong>
                                        </div>
                                        <div className="flex items-center justify-between text-violet-700">
                                            <span>Saved</span>
                                            <strong className="font-bold">{t.downloads}</strong>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* IF ALL TOOLS SELECTED: Comparative Breakdown of All 4 Tools */}
            {selectedTool === "all" ? (
                <div>
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-bold text-slate-900">Comparative Performance by Tool</h3>
                            <p className="text-xs text-slate-500">
                                Overview of each free tool's popularity, operations throughput &amp; user conversion
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {byToolList
                            .filter((t) => t.id !== "tools-hub")
                            .map((tool) => (
                                <div
                                    key={tool.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-2xl">{tool.icon}</span>
                                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                {tool.conversionRate} Complete
                                            </span>
                                        </div>
                                        <h4 className="mt-3 text-sm font-bold text-slate-900">{tool.shortTitle}</h4>
                                        <p className="mt-1 text-xs text-slate-500 line-clamp-2">{tool.name}</p>

                                        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                            <div className="flex justify-between text-slate-600">
                                                <span>Visits:</span>
                                                <strong className="font-bold text-slate-900">{formatNumber(tool.views)}</strong>
                                            </div>
                                            <div className="flex justify-between text-slate-600">
                                                <span>Processed:</span>
                                                <strong className="font-bold text-slate-900">{formatNumber(tool.operations)}</strong>
                                            </div>
                                            <div className="flex justify-between text-slate-600">
                                                <span>Downloads:</span>
                                                <strong className="font-bold text-emerald-700">{formatNumber(tool.downloads)}</strong>
                                            </div>
                                            {tool.bytesSaved > 0 && (
                                                <div className="flex justify-between text-slate-600">
                                                    <span>Storage Saved:</span>
                                                    <strong className="font-bold text-amber-700">{formatBytes(tool.bytesSaved)}</strong>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleToolChange(tool.id)}
                                        className="mt-4 w-full rounded-xl bg-slate-50 py-2 text-center text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition"
                                    >
                                        Inspect Analytics →
                                    </button>
                                </div>
                            ))}
                    </div>
                </div>
            ) : (
                /* IF INDIVIDUAL TOOL SELECTED: Sub-Feature / Preset Breakdown */
                <div>
                    <h3 className="mb-4 text-sm font-bold text-slate-900">
                        {currentMeta.shortTitle} — Feature Breakdown
                    </h3>

                    {selectedTool === "photo-resizer" && (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {/* Photo Resizer Breakdown */}
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-2xl">👤</span>
                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                                        MPSC / Police Bharti / SSC
                                    </span>
                                </div>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">Passport Photo Resizing (&lt; 50 KB)</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Official dimensions and automatic target compression for candidate photos.
                                </p>
                                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Photos Processed:</span>
                                        <strong className="font-bold text-slate-900">
                                            {formatNumber(operationsBreakdown.photo?.count || 0)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Photos Saved:</span>
                                        <strong className="font-bold text-emerald-700">
                                            {formatNumber(operationsBreakdown.photo?.downloads || 0)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            {/* Signature Resizer Breakdown */}
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-2xl">✍️</span>
                                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                        Strict &lt; 20 KB Limit
                                    </span>
                                </div>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">Signature Resizing (&lt; 20 KB)</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Sharp, high-contrast signature cropping tailored for online application portals.
                                </p>
                                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Signatures Processed:</span>
                                        <strong className="font-bold text-slate-900">
                                            {formatNumber(operationsBreakdown.sign?.count || 0)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Signatures Saved:</span>
                                        <strong className="font-bold text-emerald-700">
                                            {formatNumber(operationsBreakdown.sign?.downloads || 0)}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedTool === "image-compressor" && (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <span className="text-2xl">🗜️</span>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">Batch &amp; Single Compressions</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Total compressions to 20KB, 50KB, 100KB, or custom target sizes.
                                </p>
                                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Images Compressed:</span>
                                        <strong className="font-bold text-slate-900">
                                            {formatNumber(operationsBreakdown.compress?.fileCount || operationsBreakdown.compress?.count || 0)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Files Downloaded:</span>
                                        <strong className="font-bold text-emerald-700">
                                            {formatNumber(operationsBreakdown.compress?.downloads || 0)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <span className="text-2xl">⚡</span>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">Total Bandwidth Saved</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Storage freed from large smartphone images before uploading to govt portals.
                                </p>
                                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Data Saved:</span>
                                        <strong className="font-bold text-amber-700">
                                            {formatBytes(summary.totalBytesSaved)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <span className="text-2xl">🔒</span>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">100% Client-Side Private</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Canvas binary search runs locally in the user's browser with zero server uploads.
                                </p>
                                <div className="mt-4 rounded-xl bg-emerald-50 p-2 text-center text-[11px] font-bold text-emerald-800">
                                    Zero Server RAM or Disk Overhead
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedTool === "passport-photo" && (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
                            {[
                                { id: "4x6-8", label: "4×6 Paper (8 Photos)", icon: "🖼️", desc: "Standard ₹10 print paper layout" },
                                { id: "4x6-6", label: "4×6 Paper (6 Photos)", icon: "✂️", desc: "Extra spacing for manual cutting" },
                                { id: "a4-16", label: "A4 Sheet (16 Photos)", icon: "📄", desc: "Bulk admissions standard print" },
                                { id: "single", label: "Single 3.5×4.5 cm", icon: "👤", desc: "High-res digital portal upload" },
                            ].map((layout) => {
                                const op = operationsBreakdown[layout.id] || { count: 0, downloads: 0 };
                                return (
                                    <div key={layout.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                        <span className="text-2xl">{layout.icon}</span>
                                        <h4 className="mt-3 text-sm font-bold text-slate-900">{layout.label}</h4>
                                        <p className="mt-1 text-[11px] text-slate-500">{layout.desc}</p>
                                        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                            <div className="flex justify-between text-slate-600">
                                                <span>Sheets Generated:</span>
                                                <strong className="font-bold text-slate-900">{formatNumber(op.count)}</strong>
                                            </div>
                                            <div className="flex justify-between text-slate-600">
                                                <span>Downloads:</span>
                                                <strong className="font-bold text-emerald-700">{formatNumber(op.downloads)}</strong>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {selectedTool === "pdf" && (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <span className="text-2xl">📑</span>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">Merge PDFs</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Combines marksheets, certificates &amp; domicile pages.
                                </p>
                                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Times Executed:</span>
                                        <strong className="font-bold text-slate-900">
                                            {formatNumber(operationsBreakdown.merge?.count || 0)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Downloads:</span>
                                        <strong className="font-bold text-emerald-700">
                                            {formatNumber(operationsBreakdown.merge?.downloads || 0)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <span className="text-2xl">📸</span>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">Photos to PDF</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Formats camera photos into clean A4 PDF pages.
                                </p>
                                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Times Executed:</span>
                                        <strong className="font-bold text-slate-900">
                                            {formatNumber(operationsBreakdown.img2pdf?.count || 0)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Downloads:</span>
                                        <strong className="font-bold text-emerald-700">
                                            {formatNumber(operationsBreakdown.img2pdf?.downloads || 0)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                                <span className="text-2xl">🗜️</span>
                                <h4 className="mt-3 text-sm font-bold text-slate-900">Compress PDF</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Downscales PDFs for govt portals (MPSC, Ladki Bahin).
                                </p>
                                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Times Executed:</span>
                                        <strong className="font-bold text-slate-900">
                                            {formatNumber(operationsBreakdown.compress?.count || 0)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Storage Saved:</span>
                                        <strong className="font-bold text-amber-700">
                                            {formatBytes(operationsBreakdown.compress?.bytesSaved || 0)}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Paid vs Free Users Split Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                    type="button"
                    onClick={() => handleTierChange(tierFilter === "paid" ? "all" : "paid")}
                    className={`rounded-2xl border p-5 text-left transition cursor-pointer ${
                        tierFilter === "paid"
                            ? "border-amber-400 bg-amber-50/70 ring-2 ring-amber-300/60 shadow-sm"
                            : "border-amber-200/80 bg-gradient-to-br from-amber-50/50 to-white hover:border-amber-300 shadow-sm"
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                            👑 PAID USERS (₹15 / ₹49 PASS)
                        </span>
                        <span className="text-[11px] font-bold text-amber-700">
                            {tierSummary.activeProPasses || 0} Active Passes · {tierFilter === "paid" ? "Filtered ✓" : "Click to filter"}
                        </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                        <div>
                            <div className="text-[11px] font-medium text-slate-500">Views</div>
                            <div className="text-lg font-black text-slate-900">
                                {formatNumber(tierSummary.paid?.views || 0)}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-medium text-slate-500">Processed</div>
                            <div className="text-lg font-black text-slate-900">
                                {formatNumber(tierSummary.paid?.operations || 0)}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-medium text-amber-700">Downloads</div>
                            <div className="text-lg font-black text-amber-700">
                                {formatNumber(tierSummary.paid?.downloads || 0)}
                            </div>
                        </div>
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => handleTierChange(tierFilter === "free" ? "all" : "free")}
                    className={`rounded-2xl border p-5 text-left transition cursor-pointer ${
                        tierFilter === "free"
                            ? "border-slate-500 bg-slate-100/80 ring-2 ring-slate-300 shadow-sm"
                            : "border-slate-200/90 bg-white hover:border-slate-300 shadow-sm"
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-700">
                            👤 FREE USERS (1 / DAY LIMIT)
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                            {tierFilter === "free" ? "Filtered ✓" : "Click to filter"}
                        </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                        <div>
                            <div className="text-[11px] font-medium text-slate-500">Views</div>
                            <div className="text-lg font-black text-slate-900">
                                {formatNumber(tierSummary.free?.views || 0)}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-medium text-slate-500">Processed</div>
                            <div className="text-lg font-black text-slate-900">
                                {formatNumber(tierSummary.free?.operations || 0)}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-medium text-slate-600">Downloads</div>
                            <div className="text-lg font-black text-slate-900">
                                {formatNumber(tierSummary.free?.downloads || 0)}
                            </div>
                        </div>
                    </div>
                </button>
            </div>

            {/* Device Usage Distribution */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">Device Distribution</h3>
                        <p className="text-xs text-slate-500">
                            Identifies whether students &amp; rural users access tools via mobile phones or desktop
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" /> 100% Privacy-Preserved (Cookieless)
                    </span>
                </div>

                {/* Progress bar */}
                <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-100 flex">
                    <div
                        style={{ width: `${devicePercentages.mobile || 0}%` }}
                        className="bg-emerald-500 transition-all duration-300"
                        title={`Mobile: ${devicePercentages.mobile}%`}
                    />
                    <div
                        style={{ width: `${devicePercentages.desktop || 0}%` }}
                        className="bg-blue-500 transition-all duration-300"
                        title={`Desktop: ${devicePercentages.desktop}%`}
                    />
                    <div
                        style={{ width: `${devicePercentages.tablet || 0}%` }}
                        className="bg-violet-500 transition-all duration-300"
                        title={`Tablet: ${devicePercentages.tablet}%`}
                    />
                </div>

                {/* Cards */}
                <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-emerald-50/50 p-3 text-center">
                        <span className="text-lg">📱</span>
                        <div className="mt-1 text-sm font-bold text-emerald-900">
                            {devicePercentages.mobile}%
                        </div>
                        <span className="text-[11px] font-medium text-emerald-700">
                            Mobile ({formatNumber(devices.mobile)})
                        </span>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-blue-50/50 p-3 text-center">
                        <span className="text-lg">💻</span>
                        <div className="mt-1 text-sm font-bold text-blue-900">
                            {devicePercentages.desktop}%
                        </div>
                        <span className="text-[11px] font-medium text-blue-700">
                            Desktop ({formatNumber(devices.desktop)})
                        </span>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-violet-50/50 p-3 text-center">
                        <span className="text-lg">📟</span>
                        <div className="mt-1 text-sm font-bold text-violet-900">
                            {devicePercentages.tablet}%
                        </div>
                        <span className="text-[11px] font-medium text-violet-700">
                            Tablet ({formatNumber(devices.tablet)})
                        </span>
                    </div>
                </div>
            </div>

            {/* Live Recent Activity Stream */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            Real-Time Tool Activity (Latest 50 Events)
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Filter Paid vs Free user activity directly (auto-expires in 90 days)
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px]">
                            {TIER_FILTERS.map((tf) => (
                                <button
                                    key={`tbl-${tf.id}`}
                                    type="button"
                                    onClick={() => handleTierChange(tf.id)}
                                    className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
                                        tierFilter === tf.id
                                            ? tf.id === "paid"
                                                ? "bg-amber-500 text-white shadow-sm"
                                                : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    {tf.label}
                                </button>
                            ))}
                        </div>
                        {lastUpdated && (
                            <span className="text-[11px] text-slate-400">
                                Updated {lastUpdated}
                            </span>
                        )}
                    </div>
                </div>

                {recentActivity.length === 0 ? (
                    <div className="mt-5 rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                        No recent activity recorded yet. As visitors use online tools, actions will stream here live.
                    </div>
                ) : (
                    <div className="mt-5 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                                    <th className="pb-3 pl-2">Time</th>
                                    <th className="pb-3">User Type</th>
                                    <th className="pb-3">Action</th>
                                    <th className="pb-3">Tool</th>
                                    <th className="pb-3">Feature / Preset</th>
                                    <th className="pb-3">Files / Size</th>
                                    <th className="pb-3">Device</th>
                                    <th className="pb-3 pr-2 text-right">Privacy Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {recentActivity.map((evt) => (
                                    <tr key={evt.id} className="hover:bg-slate-50/60 transition">
                                        <td className="py-2.5 pl-2 text-slate-500 font-medium whitespace-nowrap">
                                            {formatDateTime(evt.timestamp)}
                                        </td>
                                        <td className="py-2.5 whitespace-nowrap">
                                            {evt.userTier === "paid" ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900 ring-1 ring-amber-300/70">
                                                    👑 Paid (Pro)
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                                                    Free
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-2.5 whitespace-nowrap">
                                            <span
                                                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                                    evt.action === "download"
                                                        ? "bg-violet-50 text-violet-700"
                                                        : evt.action === "operation"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-slate-100 text-slate-600"
                                                }`}
                                            >
                                                {evt.action === "download"
                                                    ? "📥 Download"
                                                    : evt.action === "operation"
                                                    ? "⚡ Processed"
                                                    : "👁️ Visited"}
                                            </span>
                                        </td>
                                        <td className="py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                                            {evt.toolName || evt.toolId}
                                        </td>
                                        <td className="py-2.5 font-medium text-slate-600 whitespace-nowrap">
                                            {evt.toolType === "photo"
                                                ? "👤 Passport Photo"
                                                : evt.toolType === "sign"
                                                ? "✍️ Signature"
                                                : evt.toolType === "compress"
                                                ? "🗜️ Compression"
                                                : evt.toolType === "4x6-8"
                                                ? "4×6 (8 Photos)"
                                                : evt.toolType === "4x6-6"
                                                ? "4×6 (6 Photos)"
                                                : evt.toolType === "a4-16"
                                                ? "A4 (16 Photos)"
                                                : evt.toolType === "single"
                                                ? "Single Photo"
                                                : evt.toolType === "merge"
                                                ? "📑 Merge PDF"
                                                : evt.toolType === "img2pdf"
                                                ? "📸 Photos to PDF"
                                                : evt.toolType === "a4-stacked"
                                                ? "🪪 A4 Stacked"
                                                : evt.toolType === "a4-side"
                                                ? "🪪 A4 Side-by-Side"
                                                : evt.toolType === "wallet-cr80"
                                                ? "💳 Wallet PVC"
                                                : evt.toolType === "merged-tight"
                                                ? "🖼️ Web Single Image"
                                                : evt.toolType === "pdf"
                                                ? "📄 A4 PDF"
                                                : evt.toolType === "image"
                                                ? "🖼️ Combined JPG"
                                                : "—"}
                                        </td>
                                        <td className="py-2.5 text-slate-500 whitespace-nowrap">
                                            {evt.fileCount ? `${evt.fileCount} file(s)` : "—"}
                                            {evt.outputBytes > 0 && ` • ${formatBytes(evt.outputBytes)}`}
                                            {evt.savedBytes > 0 && (
                                                <span className="ml-1 font-bold text-amber-700">
                                                    (-{formatBytes(evt.savedBytes)})
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-2.5 capitalize whitespace-nowrap text-slate-600">
                                            {evt.deviceType === "mobile"
                                                ? "📱 Mobile"
                                                : evt.deviceType === "desktop"
                                                ? "💻 Desktop"
                                                : "📟 Tablet"}
                                        </td>
                                        <td className="py-2.5 pr-2 text-right whitespace-nowrap">
                                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                100% In-Browser Safe
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
