"use client";

import { useCallback, useEffect, useState, useMemo } from "react";
import Link from "next/link";
import PageHeader from "../components/page-header";
import ToolsAnalyticsTab from "./tools-analytics-tab";
import ZapiyaAnalyticsTab from "./zapiya-analytics-tab";
import FitLedgerAnalyticsTab from "./fitledger-analytics-tab";
import PortfolioAnalyticsTab from "./portfolio-analytics-tab";

function formatNumber(num) {
    if (num === null || num === undefined) return "0";
    return new Intl.NumberFormat("en-IN").format(num);
}

function formatDuration(seconds) {
    if (!seconds || seconds <= 0) return "0s";
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
}

function formatDateTime(isoString) {
    if (!isoString) return "—";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    }).format(d);
}

function GrowthBadge({ value }) {
    if (value === null || value === undefined || value === 0) {
        return (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                0%
            </span>
        );
    }
    const isPositive = value > 0;
    return (
        <span
            className={`inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                isPositive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/60"
            }`}
        >
            {isPositive ? "↑ +" : "↓ "}
            {value}%
        </span>
    );
}

function TrendChart({ trends, isHourly }) {
    const [hoveredPoint, setHoveredPoint] = useState(null);

    if (!trends || trends.length === 0) {
        return (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                <svg
                    className="h-10 w-10 text-slate-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.5"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 3v18h18M9 17V9m4 8V5m4 12v-6"
                    />
                </svg>
                <p className="mt-2 text-sm font-semibold text-slate-700">No traffic trends recorded</p>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                    When visitors view pages on GaavConnect, time-series charts will appear here.
                </p>
            </div>
        );
    }

    const maxViews = Math.max(1, ...trends.map((t) => t.views));
    const width = 800;
    const height = 240;
    const paddingX = 40;
    const paddingY = 30;
    const graphWidth = width - paddingX * 2;
    const graphHeight = height - paddingY * 2;

    const points = trends.map((t, idx) => {
        const x =
            paddingX +
            (trends.length > 1
                ? (idx / (trends.length - 1)) * graphWidth
                : graphWidth / 2);
        const yViews = height - paddingY - (t.views / maxViews) * graphHeight;
        const yVisitors = height - paddingY - ((t.visitors || 0) / maxViews) * graphHeight;
        return { ...t, x, yViews, yVisitors };
    });

    const viewsPath = points.reduce(
        (acc, p, i) => `${acc} ${i === 0 ? "M" : "L"} ${p.x} ${p.yViews}`,
        ""
    );
    const visitorsPath = points.reduce(
        (acc, p, i) => `${acc} ${i === 0 ? "M" : "L"} ${p.x} ${p.yVisitors}`,
        ""
    );
    const areaPath = `${viewsPath} L ${points[points.length - 1].x} ${
        height - paddingY
    } L ${points[0].x} ${height - paddingY} Z`;

    return (
        <div className="relative">
            <div className="overflow-x-auto">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="h-64 w-full min-w-[600px] select-none"
                >
                    <defs>
                        <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                        </linearGradient>
                    </defs>

                    {/* Grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
                        const y = height - paddingY - pct * graphHeight;
                        const labelVal = Math.round(pct * maxViews);
                        return (
                            <g key={pct}>
                                <line
                                    x1={paddingX}
                                    y1={y}
                                    x2={width - paddingX}
                                    y2={y}
                                    stroke="#e2e8f0"
                                    strokeDasharray="4 4"
                                    strokeWidth="1"
                                />
                                <text
                                    x={paddingX - 8}
                                    y={y + 4}
                                    textAnchor="end"
                                    fontSize="10"
                                    fill="#94a3b8"
                                >
                                    {labelVal}
                                </text>
                            </g>
                        );
                    })}

                    {/* Views Area Fill & Line */}
                    <path d={areaPath} fill="url(#viewsGrad)" />
                    <path
                        d={viewsPath}
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />

                    {/* Visitors Line */}
                    <path
                        d={visitorsPath}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2"
                        strokeDasharray="3 3"
                        strokeLinecap="round"
                    />

                    {/* Points & Hover targets */}
                    {points.map((p, i) => (
                        <g key={i}>
                            <circle
                                cx={p.x}
                                cy={p.yViews}
                                r={hoveredPoint?.bucket === p.bucket ? 5 : 3}
                                fill="#2563eb"
                                stroke="#ffffff"
                                strokeWidth="2"
                            />
                            {/* Transparent wider hover target */}
                            <rect
                                x={p.x - 15}
                                y={paddingY}
                                width={30}
                                height={graphHeight}
                                fill="transparent"
                                className="cursor-pointer"
                                onMouseEnter={() => setHoveredPoint(p)}
                            />
                        </g>
                    ))}

                    {/* X axis labels */}
                    {points
                        .filter(
                            (_, idx) =>
                                idx === 0 ||
                                idx === points.length - 1 ||
                                idx % Math.max(1, Math.floor(points.length / 5)) === 0
                        )
                        .map((p) => {
                            const label = isHourly
                                ? p.bucket.split(" ")[1] || p.bucket
                                : p.bucket.slice(5);
                            return (
                                <text
                                    key={p.bucket}
                                    x={p.x}
                                    y={height - 8}
                                    textAnchor="middle"
                                    fontSize="11"
                                    fill="#64748b"
                                >
                                    {label}
                                </text>
                            );
                        })}
                </svg>
            </div>

            {/* Hover Tooltip */}
            {hoveredPoint && (
                <div
                    className="pointer-events-none absolute -top-2 rounded-xl border border-slate-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm"
                    style={{
                        left: `clamp(10px, ${hoveredPoint.x}px, calc(100% - 160px))`,
                        transform: "translate(-50%, -100%)",
                    }}
                >
                    <p className="font-bold text-slate-800">{hoveredPoint.bucket}</p>
                    <div className="mt-1.5 space-y-1">
                        <div className="flex items-center justify-between gap-4">
                            <span className="flex items-center gap-1.5 text-blue-600 font-medium">
                                <span className="h-2 w-2 rounded-full bg-blue-600" />
                                Page Views:
                            </span>
                            <span className="font-bold text-slate-900">{hoveredPoint.views}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                Visitors:
                            </span>
                            <span className="font-bold text-slate-900">{hoveredPoint.visitors}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <span className="flex items-center gap-1.5 text-slate-500 font-medium">
                                <span className="h-2 w-2 rounded-full bg-slate-400" />
                                Sessions:
                            </span>
                            <span className="font-bold text-slate-900">{hoveredPoint.sessions}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Legend */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-600">
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-blue-600" />
                    <span>Page Views</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-emerald-500" />
                    <span>Unique Visitors</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-slate-400" />
                    <span>Sessions</span>
                </div>
            </div>
        </div>
    );
}

export default function AnalyticsClient({ user }) {
    const [range, setRange] = useState("7d");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [activeTab, setActiveTab] = useState("traffic"); // 'traffic' | 'business' | 'tech' | 'gsc'
    const [pageTypeFilter, setPageTypeFilter] = useState("all");

    const [overview, setOverview] = useState(null);
    const [trends, setTrends] = useState([]);
    const [isHourly, setIsHourly] = useState(false);
    const [topPages, setTopPages] = useState([]);
    const [realtime, setRealtime] = useState(null);
    const [businessInsights, setBusinessInsights] = useState(null);
    const [techInsights, setTechInsights] = useState(null);
    const [gscStatus, setGscStatus] = useState(null);

    // Content Performance & AdSense Intelligence (Places, Locations, Guides)
    const [contentPerformance, setContentPerformance] = useState(null);
    const [contentSubTab, setContentSubTab] = useState("all"); // 'all' | 'places' | 'locations' | 'guides'
    const [contentSearchQuery, setContentSearchQuery] = useState("");
    const [contentSortBy, setContentSortBy] = useState("views"); // 'views' | 'lifetime' | 'duration' | 'title'

    // Platform Lifetime Social Proof Metrics
    const [platformMetrics, setPlatformMetrics] = useState(null);
    const [savingMetrics, setSavingMetrics] = useState(false);
    const [metricsSuccessMsg, setMetricsSuccessMsg] = useState("");
    const [metricsErrorMsg, setMetricsErrorMsg] = useState("");
    const [metricsForm, setMetricsForm] = useState({
        mode: "baseline_plus_real",
        baselineViews: 12500,
        baselineSearches: 4200,
        baselineInquiries: 850,
        isVisible: true,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastRefreshed, setLastRefreshed] = useState("");

    // Merchant Performance Report Modal State
    const [merchantReportModal, setMerchantReportModal] = useState({
        isOpen: false,
        slug: "",
        range: "7d",
        loading: false,
        error: "",
        data: null,
        copied: false,
        recipientPhone: "",
        savingPhone: false,
        phoneSaved: false,
    });

    const openMerchantReport = useCallback(async (slug, reportRange = "7d") => {
        setMerchantReportModal({
            isOpen: true,
            slug,
            range: reportRange,
            loading: true,
            error: "",
            data: null,
            copied: false,
            recipientPhone: "",
            savingPhone: false,
            phoneSaved: false,
        });

        try {
            const res = await fetch(
                `/api/admin/analytics/merchant-report?slug=${encodeURIComponent(slug)}&range=${reportRange}`
            );
            const result = await res.json();
            if (!res.ok || !result.success) {
                throw new Error(result.message || "Failed to generate report.");
            }
            const reportData = result.report || result.data || result;
            const initialPhone = reportData.business?.cleanPhone || reportData.business?.whatsapp || reportData.business?.phone || "";
            setMerchantReportModal((prev) => ({
                ...prev,
                loading: false,
                data: reportData,
                recipientPhone: initialPhone.replace(/\D/g, "").slice(-10),
                savingPhone: false,
                phoneSaved: false,
            }));
        } catch (err) {
            setMerchantReportModal((prev) => ({
                ...prev,
                loading: false,
                error: err.message || "Failed to load merchant snapshot.",
            }));
        }
    }, []);

    const handleSaveRecipientPhone = useCallback(async () => {
        if (!merchantReportModal.data?.business?.id || !merchantReportModal.recipientPhone) return;
        const cleanDigits = merchantReportModal.recipientPhone.replace(/\D/g, "").slice(-10);
        if (cleanDigits.length !== 10) return;

        setMerchantReportModal((prev) => ({ ...prev, savingPhone: true, phoneSaved: false }));
        try {
            const res = await fetch(`/api/admin/businesses/${merchantReportModal.data.business.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contact: {
                        whatsapp: cleanDigits,
                        phone: cleanDigits,
                    },
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to update phone number.");
            setMerchantReportModal((prev) => ({
                ...prev,
                savingPhone: false,
                phoneSaved: true,
                data: {
                    ...prev.data,
                    business: {
                        ...prev.data.business,
                        cleanPhone: cleanDigits,
                        whatsapp: cleanDigits,
                        phone: cleanDigits,
                    },
                },
            }));
            setTimeout(() => {
                setMerchantReportModal((prev) => ({ ...prev, phoneSaved: false }));
            }, 3000);
        } catch (err) {
            setMerchantReportModal((prev) => ({
                ...prev,
                savingPhone: false,
                error: err.message || "Could not save phone number to profile.",
            }));
        }
    }, [merchantReportModal.data, merchantReportModal.recipientPhone]);

    const copyMerchantReportText = useCallback(() => {
        if (!merchantReportModal.data?.whatsappMessage) return;
        navigator.clipboard.writeText(merchantReportModal.data.whatsappMessage);
        setMerchantReportModal((prev) => ({ ...prev, copied: true }));
        setTimeout(() => {
            setMerchantReportModal((prev) => ({ ...prev, copied: false }));
        }, 2200);
    }, [merchantReportModal.data]);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            let queryParams = `range=${range}`;
            if (range === "custom" && startDate && endDate) {
                queryParams += `&startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(
                    endDate
                )}`;
            }

            // Phase 1: Core KPIs and Main Traffic Views (instant paint)
            const [ovRes, trRes, tpRes, rtRes] = await Promise.all([
                fetch(`/api/admin/analytics/overview?${queryParams}`),
                fetch(`/api/admin/analytics/trends?${queryParams}`),
                fetch(`/api/admin/analytics/top-pages?${queryParams}&pageType=${pageTypeFilter}`),
                fetch(`/api/admin/analytics/realtime`),
            ]);

            const [ovData, trData, tpData, rtData] = await Promise.all([
                ovRes.json(),
                trRes.json(),
                tpRes.json(),
                rtRes.json(),
            ]);

            if (!ovRes.ok) throw new Error(ovData.message || "Failed to load overview");

            setOverview(ovData.metrics);
            setTrends(trData.trends || []);
            setIsHourly(Boolean(trData.isHourly));
            setTopPages(tpData.pages || []);
            setRealtime(rtData);
            setLastRefreshed(new Date().toISOString());
            setLoading(false);

            // Phase 2: Secondary Tab Insights (parallel, non-blocking)
            Promise.allSettled([
                fetch(`/api/admin/analytics/business-discovery?${queryParams}`).then((r) => r.json()),
                fetch(`/api/admin/analytics/sources?${queryParams}`).then((r) => r.json()),
                fetch(`/api/admin/analytics/search-console`).then((r) => r.json()),
                fetch(`/api/admin/analytics/content-performance?${queryParams}`).then((r) => r.json()),
            ]).then(([biResult, srcResult, gscResult, cpResult]) => {
                if (biResult.status === "fulfilled") setBusinessInsights(biResult.value);
                if (srcResult.status === "fulfilled") setTechInsights(srcResult.value);
                if (gscResult.status === "fulfilled") setGscStatus(gscResult.value);
                if (cpResult.status === "fulfilled") setContentPerformance(cpResult.value);
            });
        } catch (err) {
            setError(err.message || "Could not retrieve analytics data.");
            setLoading(false);
        }
    }, [range, startDate, endDate, pageTypeFilter]);

    const fetchPlatformMetrics = useCallback(async () => {
        try {
            const res = await fetch("/api/admin/metrics/platform");
            const data = await res.json();
            if (res.ok && data.success && data.data) {
                setPlatformMetrics(data.data);
                setMetricsForm({
                    mode: data.data.mode || "baseline_plus_real",
                    baselineViews: data.data.baselineViews ?? 12500,
                    baselineSearches: data.data.baselineSearches ?? 4200,
                    baselineInquiries: data.data.baselineInquiries ?? 850,
                    isVisible: data.data.isVisible !== false,
                });
            }
        } catch (e) {
            console.error("Failed to fetch platform metrics:", e);
        }
    }, []);

    const handleSaveMetrics = async (e) => {
        if (e) e.preventDefault();
        setSavingMetrics(true);
        setMetricsSuccessMsg("");
        setMetricsErrorMsg("");
        try {
            const res = await fetch("/api/admin/metrics/platform", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(metricsForm),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || "Failed to update metrics");
            }
            setPlatformMetrics(data.data);
            setMetricsSuccessMsg(data.message || "Metrics updated successfully! Public cache purged.");
            setTimeout(() => setMetricsSuccessMsg(""), 6000);
        } catch (err) {
            setMetricsErrorMsg(err.message || "Failed to save metrics");
        } finally {
            setSavingMetrics(false);
        }
    };

    const filteredContent = useMemo(() => {
        if (!contentPerformance) return [];
        let items = [];
        if (contentSubTab === "places") items = contentPerformance.places || [];
        else if (contentSubTab === "locations") items = contentPerformance.locations || [];
        else if (contentSubTab === "guides") items = contentPerformance.guides || [];
        else {
            items = [
                ...(contentPerformance.places || []),
                ...(contentPerformance.locations || []),
                ...(contentPerformance.guides || []),
            ];
        }

        if (contentSearchQuery.trim()) {
            const q = contentSearchQuery.toLowerCase().trim();
            items = items.filter(
                (item) =>
                    item.title?.toLowerCase().includes(q) ||
                    item.slug?.toLowerCase().includes(q) ||
                    item.locationName?.toLowerCase().includes(q)
            );
        }

        const sorted = [...items];
        if (contentSortBy === "lifetime") {
            sorted.sort((a, b) => (b.lifetimeViews || 0) - (a.lifetimeViews || 0));
        } else if (contentSortBy === "duration") {
            sorted.sort((a, b) => (b.avgDuration || 0) - (a.avgDuration || 0));
        } else if (contentSortBy === "title") {
            sorted.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        } else {
            sorted.sort(
                (a, b) =>
                    (b.views || 0) - (a.views || 0) || (b.lifetimeViews || 0) - (a.lifetimeViews || 0)
            );
        }

        return sorted;
    }, [contentPerformance, contentSubTab, contentSearchQuery, contentSortBy]);

    const handleSyncMetrics = async () => {
        setSavingMetrics(true);
        setMetricsSuccessMsg("");
        setMetricsErrorMsg("");
        try {
            const res = await fetch("/api/admin/metrics/platform", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "sync" }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || "Failed to sync metrics");
            }
            setPlatformMetrics(data.data);
            setMetricsSuccessMsg("Real views, searches & inquiries synchronized directly from database event logs!");
            setTimeout(() => setMetricsSuccessMsg(""), 6000);
        } catch (err) {
            setMetricsErrorMsg(err.message || "Failed to sync metrics");
        } finally {
            setSavingMetrics(false);
        }
    };

    // Initial load and on filter changes
    useEffect(() => {
        let cancelled = false;

        queueMicrotask(() => {
            if (!cancelled) {
                fetchData();
                fetchPlatformMetrics();
                if (typeof window !== "undefined") {
                    const params = new URLSearchParams(window.location.search);
                    if (params.get("tab") === "tools") {
                        setActiveTab("tools");
                    } else if (params.get("tab") === "zapiya") {
                        setActiveTab("zapiya");
                    } else if (params.get("tab") === "fitledger") {
                        setActiveTab("fitledger");
                    } else if (params.get("tab") === "portfolio" || params.get("tab") === "omshinde") {
                        setActiveTab("portfolio");
                    }
                }
            }
        });

        return () => {
            cancelled = true;
        };
    }, [fetchData, fetchPlatformMetrics]);

    // Live real-time polling every 60 seconds only while browser tab is visible
    useEffect(() => {
        let lastPollAt = Date.now();
        const pollRealtime = async () => {
            if (typeof document !== "undefined" && document.visibilityState === "hidden") {
                return;
            }
            try {
                const res = await fetch("/api/admin/analytics/realtime");
                if (res.ok) {
                    const data = await res.json();
                    setRealtime(data);
                    lastPollAt = Date.now();
                }
            } catch {}
        };

        const interval = setInterval(pollRealtime, 60000);
        const onVisibilityChange = () => {
            if (document.visibilityState === "visible" && Date.now() - lastPollAt > 30000) {
                pollRealtime();
            }
        };
        document.addEventListener("visibilitychange", onVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
    }, []);

    const metrics = overview?.current || {
        totalViews: 0,
        uniqueVisitors: 0,
        totalSessions: 0,
        newVisitors: 0,
        returningVisitors: 0,
        avgPagesPerSession: 0,
        avgSessionDuration: 0,
        bounceRate: 0,
    };

    const changes = overview?.change || {};

    return (
        <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
            <PageHeader
                eyebrow="ANALYTICS & DISCOVERY INTELLIGENCE"
                title="Website Analytics"
                description="Comprehensive real-time traffic, local business discovery metrics, and visitor engagement for GaavConnect."
                action={
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={fetchData}
                            disabled={loading}
                            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            <svg
                                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                />
                            </svg>
                            Refresh
                        </button>
                        <a
                            href={`/api/admin/analytics/export?type=${
                                activeTab === "business"
                                    ? "businesses"
                                    : activeTab === "content"
                                    ? "content"
                                    : "pages"
                            }&range=${range}`}
                            download
                            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                        >
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            Export CSV
                        </a>
                    </div>
                }
            />

            {/* Real-time Status Pulse Banner */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/50 px-5 py-4 shadow-sm">
                <div className="flex items-center gap-3">
                    <span className="relative flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
                    </span>
                    <div>
                        <span className="text-sm font-bold text-slate-900">
                            {formatNumber(realtime?.activeVisitors || 0)} Active Visitors Right Now
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                            ({formatNumber(realtime?.activeSessions || 0)} active sessions in last 5 min)
                        </span>
                    </div>
                </div>
                <div className="text-xs text-slate-500">
                    Auto-refreshes every 60s when active · Last synced: {formatDateTime(lastRefreshed)}
                </div>
            </div>

            {/* Date Range & Controls Filter Bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <div className="flex flex-wrap items-center gap-1.5">
                    {[
                        ["today", "Today"],
                        ["yesterday", "Yesterday"],
                        ["7d", "Last 7 days"],
                        ["30d", "Last 30 days"],
                        ["90d", "Last 90 days"],
                        ["custom", "Custom"],
                    ].map(([val, label]) => (
                        <button
                            key={val}
                            type="button"
                            onClick={() => setRange(val)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                range === val
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {range === "custom" && (
                    <div className="flex items-center gap-2 text-xs">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700"
                        />
                        <span className="text-slate-400">to</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700"
                        />
                    </div>
                )}

                <div className="text-xs font-medium text-slate-400">Timezone: Asia/Kolkata (IST)</div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
                    {error}
                </div>
            )}

            {/* Top KPI Summary Cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Total Page Views
                        </span>
                        <GrowthBadge value={changes.views} />
                    </div>
                    <p className="mt-3 text-2xl font-extrabold text-slate-900">
                        {formatNumber(metrics.totalViews)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        Compared to previous period: {formatNumber(overview?.previous?.totalViews || 0)}
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Unique Visitors
                        </span>
                        <GrowthBadge value={changes.visitors} />
                    </div>
                    <p className="mt-3 text-2xl font-extrabold text-slate-900">
                        {formatNumber(metrics.uniqueVisitors)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        {formatNumber(metrics.newVisitors)} new · {formatNumber(metrics.returningVisitors)} returning
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Total Sessions
                        </span>
                        <GrowthBadge value={changes.sessions} />
                    </div>
                    <p className="mt-3 text-2xl font-extrabold text-slate-900">
                        {formatNumber(metrics.totalSessions)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        {metrics.avgPagesPerSession} pages / session avg
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Engagement / Bounce
                        </span>
                        <GrowthBadge value={changes.bounceRate} />
                    </div>
                    <p className="mt-3 text-2xl font-extrabold text-slate-900">{metrics.bounceRate}%</p>
                    <p className="mt-1 text-xs text-slate-500">
                        Avg session duration: {formatDuration(metrics.avgSessionDuration)}
                    </p>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="mb-6 flex border-b border-slate-200">
                <button
                    type="button"
                    onClick={() => setActiveTab("traffic")}
                    className={`border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "traffic"
                            ? "border-blue-600 text-blue-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    Traffic & Trends
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("content")}
                    className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "content"
                            ? "border-blue-600 text-blue-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <svg
                        className={`h-4 w-4 ${activeTab === "content" ? "text-blue-600" : "text-slate-400"}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                        />
                    </svg>
                    <span>Places, Locations &amp; Guides</span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        AdSense Engine
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("business")}
                    className={`border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "business"
                            ? "border-blue-600 text-blue-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    Business Discovery Insights
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("tech")}
                    className={`border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "tech"
                            ? "border-blue-600 text-blue-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    Sources & Devices
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("gsc")}
                    className={`border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "gsc"
                            ? "border-blue-600 text-blue-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    Google Search Console
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setActiveTab("social_proof");
                        fetchPlatformMetrics();
                    }}
                    className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "social_proof"
                            ? "border-blue-600 text-blue-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <span>Social Proof &amp; Lifetime Views</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        Public Counter
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("tools")}
                    className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "tools"
                            ? "border-emerald-600 text-emerald-800"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <span>🛠️ Tools Analytics</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        4 Tools Suite
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("zapiya")}
                    className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "zapiya"
                            ? "border-indigo-600 text-indigo-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <span>⚡ Zapiya ATS Resume</span>
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-800">
                        zapiya.com
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("fitledger")}
                    className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "fitledger"
                            ? "border-blue-600 text-blue-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <span>🏋️ FitLedger Gym OS</span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                        fitledger.gaavconnect.in
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("portfolio")}
                    className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
                        activeTab === "portfolio"
                            ? "border-[#65a30d] text-lime-800"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <span>✨ omshinde.site</span>
                    <span className="rounded-full bg-lime-100 px-2 py-0.5 text-[10px] font-semibold text-lime-900">
                        Portfolio
                    </span>
                </button>
            </div>

            {/* TAB 1: TRAFFIC & TRENDS */}
            {activeTab === "traffic" && (
                <div className="space-y-8">
                    {/* Traffic Trends Chart */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">Traffic Over Time</h2>
                                <p className="text-xs text-slate-500">
                                    {isHourly ? "Hourly activity" : "Daily activity"} for the selected period
                                </p>
                            </div>
                            <span className="text-[11px] font-semibold text-slate-400">
                                {trends.length} data points
                            </span>
                        </div>
                        <TrendChart trends={trends} isHourly={isHourly} />
                    </div>

                    {/* Top Pages Table */}
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">Top Performing Pages</h2>
                                <p className="text-xs text-slate-500">
                                    Public pages with highest visits (admin/internal pages excluded)
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <label htmlFor="page-type-filter" className="text-xs text-slate-400">
                                    Type:
                                </label>
                                <select
                                    id="page-type-filter"
                                    value={pageTypeFilter}
                                    onChange={(e) => setPageTypeFilter(e.target.value)}
                                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                                >
                                    <option value="all">All page types</option>
                                    <option value="home">Homepage</option>
                                    <option value="business">Business profiles</option>
                                    <option value="category">Categories</option>
                                    <option value="location">Locations</option>
                                    <option value="guide">Guides</option>
                                    <option value="place">Places</option>
                                    <option value="event">Events</option>
                                </select>
                            </div>
                        </div>

                        {topPages.length === 0 ? (
                            <div className="p-8 text-center text-xs text-slate-500">
                                No page view data recorded for this filter range yet.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        <tr>
                                            <th className="px-6 py-3">Page Title & Path</th>
                                            <th className="px-4 py-3">Type</th>
                                            <th className="px-4 py-3 text-right">Views</th>
                                            <th className="px-4 py-3 text-right">Visitors</th>
                                            <th className="px-4 py-3 text-right">% of Total</th>
                                            <th className="px-6 py-3 text-right">Change</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {topPages.map((page) => (
                                            <tr key={page.pagePath} className="hover:bg-slate-50/60">
                                                <td className="px-6 py-3.5">
                                                    <div className="font-semibold text-slate-800">
                                                        {page.pageTitle || "Untitled"}
                                                    </div>
                                                    <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                                                        {page.pagePath}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                                                        {page.pageType}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                                                    {formatNumber(page.views)}
                                                </td>
                                                <td className="px-4 py-3.5 text-right text-slate-600">
                                                    {formatNumber(page.uniqueVisitors)}
                                                </td>
                                                <td className="px-4 py-3.5 text-right text-slate-500">
                                                    {page.percentOfTotal}%
                                                </td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <GrowthBadge value={page.change} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                    {/* Live Visitor Locations & Recent Activity (Last 15 Mins) */}
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">
                                    Live Visitor Cities &amp; Recent Activity
                                </h2>
                                <p className="text-xs text-slate-500">
                                    City/town (via Vercel Edge Geo), masked ISP network, device, source &amp; page viewed in last 15 min
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                {(realtime?.recentVisitors || []).length} Recent Visitors
                            </span>
                        </div>

                        {!realtime?.recentVisitors || realtime.recentVisitors.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500">
                                No public visitor events recorded in the last 15 minutes. Live city/town location appears here as visitors browse GaavConnect.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        <tr>
                                            <th className="px-6 py-3">City / Town &amp; Region</th>
                                            <th className="px-4 py-3">Network &amp; Device</th>
                                            <th className="px-4 py-3">Source</th>
                                            <th className="px-4 py-3">Last Page Viewed</th>
                                            <th className="px-6 py-3 text-right">Last Seen</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {realtime.recentVisitors.map((v) => (
                                            <tr key={v.visitorPrefix} className="hover:bg-slate-50/60">
                                                <td className="px-6 py-3">
                                                    <div className="font-bold text-slate-900">
                                                        {v.city || v.region || "Unknown City"}
                                                        {v.region ? `, ${v.region}` : ""}{" "}
                                                        <span className="text-slate-400 font-semibold">
                                                            ({v.country || "IN"})
                                                        </span>
                                                    </div>
                                                    <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                                                        ID #{v.visitorPrefix}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-slate-600">
                                                    <div className="font-medium text-slate-800 capitalize">
                                                        {v.deviceType || "desktop"} · {v.browserFamily || "Browser"}
                                                    </div>
                                                    {v.maskedIp && (
                                                        <div className="font-mono text-[10px] text-slate-400">
                                                            IP {v.maskedIp}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                                                        {v.referrerSource || "direct"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="font-mono text-[11px] text-slate-700 break-all">
                                                        {v.lastPage}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3 text-right text-[11px] text-slate-500 whitespace-nowrap">
                                                    {formatDateTime(v.lastSeen)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB: CONTENT & ADSENSE INTELLIGENCE (PLACES, LOCATIONS, GUIDES) */}
            {activeTab === "content" && (
                <div className="space-y-8">
                    {/* Header Banner */}
                    <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/70 via-orange-50/30 to-blue-50/40 p-6 shadow-sm">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="space-y-1">
                                <div className="inline-flex items-center gap-2 rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                                    <span>🎯 Google AdSense Revenue Engine</span>
                                </div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Places, Locations &amp; Guides Audience Analytics
                                </h2>
                                <p className="max-w-3xl text-xs text-slate-600">
                                    High-content editorial pages drive over 80% of organic Google visitors. Track real-time viewers, reading dwell times, scroll depths, and lifetime audience traffic across every tourist place, town directory, and seasonal travel guide.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <a
                                    href={`/api/admin/analytics/export?type=content&range=${range}`}
                                    download
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
                                >
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                        />
                                    </svg>
                                    Export Content CSV
                                </a>
                                <button
                                    type="button"
                                    onClick={fetchData}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                                >
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                        />
                                    </svg>
                                    Sync Data
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Top 4 KPI Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {/* Total Content Views */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <span className="text-xs font-semibold text-slate-500">
                                Total Content Pageviews
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold tracking-tight text-slate-900">
                                    {formatNumber(contentPerformance?.summary?.totalContentViews || 0)}
                                </span>
                                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                    Ad Impressions
                                </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-600">
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                                    🏔️ {contentPerformance?.summary?.totalPlaceViews || 0} Places
                                </span>
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                                    📍 {contentPerformance?.summary?.totalLocationViews || 0} Towns
                                </span>
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                                    📖 {contentPerformance?.summary?.totalGuideViews || 0} Guides
                                </span>
                            </div>
                        </div>

                        {/* Unique Content Readers */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <span className="text-xs font-semibold text-slate-500">
                                Unique Readers / Viewers
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold tracking-tight text-slate-900">
                                    {formatNumber(contentPerformance?.summary?.totalUniqueVisitors || 0)}
                                </span>
                                <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
                                    Audience Reach
                                </span>
                            </div>
                            <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                                Distinct individual readers consuming places, towns &amp; guides
                            </p>
                        </div>

                        {/* Avg Reading Time */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <span className="text-xs font-semibold text-slate-500">
                                Avg Reading / Dwell Time
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold tracking-tight text-slate-900">
                                    {formatDuration(contentPerformance?.summary?.overallAvgReadingTime || 0)}
                                </span>
                                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    High Ad Viewability
                                </span>
                            </div>
                            <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                                Higher dwell time increases Google Active View % and CPM ad bids
                            </p>
                        </div>

                        {/* Live Realtime Content Viewers */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500">
                                    Live Content Viewers
                                </span>
                                <span className="relative flex h-2.5 w-2.5">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                                </span>
                            </div>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold tracking-tight text-slate-900">
                                    {contentPerformance?.summary?.activeRealtimeVisitors || 0} Active
                                </span>
                                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    Last 15 Mins
                                </span>
                            </div>
                            <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                                Readers actively browsing travel places &amp; directories right now
                            </p>
                        </div>
                    </div>

                    {/* Content Traffic Acquisition & AdSense Playbook */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        {/* Traffic Sources */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-900">
                                Content Traffic Acquisition Channels
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Google AdSense favors high-intent organic search visitors from tourists and locals.
                            </p>
                            <div className="mt-5 space-y-3.5">
                                <div>
                                    <div className="flex justify-between text-xs font-semibold">
                                        <span className="flex items-center gap-1.5 text-emerald-800">
                                            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                                            Google Organic Search
                                        </span>
                                        <span className="text-slate-900">
                                            {contentPerformance?.summary?.trafficSources?.search ?? 0}%
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full bg-emerald-500 transition-all duration-500"
                                            style={{
                                                width: `${contentPerformance?.summary?.trafficSources?.search ?? 0}%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs font-semibold">
                                        <span className="flex items-center gap-1.5 text-blue-800">
                                            <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                                            Direct (Bookmarks &amp; Returning)
                                        </span>
                                        <span className="text-slate-900">
                                            {contentPerformance?.summary?.trafficSources?.direct ?? 0}%
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full bg-blue-500 transition-all duration-500"
                                            style={{
                                                width: `${contentPerformance?.summary?.trafficSources?.direct ?? 0}%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs font-semibold">
                                        <span className="flex items-center gap-1.5 text-purple-800">
                                            <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                                            Social &amp; WhatsApp Shares
                                        </span>
                                        <span className="text-slate-900">
                                            {contentPerformance?.summary?.trafficSources?.social ?? 0}%
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full bg-purple-500 transition-all duration-500"
                                            style={{
                                                width: `${contentPerformance?.summary?.trafficSources?.social ?? 0}%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs font-semibold">
                                        <span className="flex items-center gap-1.5 text-slate-700">
                                            <span className="h-2 w-2 rounded-full bg-slate-400"></span>
                                            Referrals &amp; Other
                                        </span>
                                        <span className="text-slate-900">
                                            {contentPerformance?.summary?.trafficSources?.other ?? 0}%
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full bg-slate-400 transition-all duration-500"
                                            style={{
                                                width: `${contentPerformance?.summary?.trafficSources?.other ?? 0}%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* AdSense Revenue Playbook */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-900">
                                AdSense Monetization &amp; Verification Rules
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Best practices to ensure maximum AdSense approval and ad viewability:
                            </p>
                            <div className="mt-4 space-y-2.5 text-xs">
                                <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                                    <p className="font-semibold text-emerald-950">
                                        ✅ High Word Count = Multiple In-Article Ad Units
                                    </p>
                                    <p className="mt-0.5 text-slate-600">
                                        Your 800+ word guides (Bhavali Dam, Kalsubai Peak, Harihar Fort) can fit 3 auto-ads comfortably without cluttering reader experience.
                                    </p>
                                </div>
                                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                                    <p className="font-semibold text-blue-950">
                                        ✅ Active View Ad Metric (&gt;50% Visibility)
                                    </p>
                                    <p className="mt-0.5 text-slate-600">
                                        Google rewards pages where readers spend at least 45 seconds or reach 50%+ scroll depth with higher programmatic eCPM bids.
                                    </p>
                                </div>
                                <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                                    <p className="font-semibold text-amber-950">
                                        ✅ Winter Season Queries Surge
                                    </p>
                                    <p className="mt-0.5 text-slate-600">
                                        November through February sees a 4x spike in Igatpuri/Nashik tourism searches, multiplying ad revenue automatically.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content Items Ranked Directory Table */}
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                        {/* Table Controls */}
                        <div className="border-b border-slate-100 p-5">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                {/* Sub Tabs */}
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setContentSubTab("all")}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            contentSubTab === "all"
                                                ? "bg-slate-900 text-white"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        }`}
                                    >
                                        All Content (
                                        {(contentPerformance?.places?.length || 0) +
                                            (contentPerformance?.locations?.length || 0) +
                                            (contentPerformance?.guides?.length || 0)}
                                        )
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setContentSubTab("places")}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            contentSubTab === "places"
                                                ? "bg-slate-900 text-white"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        }`}
                                    >
                                        🏔️ Places ({contentPerformance?.places?.length || 0})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setContentSubTab("locations")}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            contentSubTab === "locations"
                                                ? "bg-slate-900 text-white"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        }`}
                                    >
                                        📍 Locations ({contentPerformance?.locations?.length || 0})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setContentSubTab("guides")}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            contentSubTab === "guides"
                                                ? "bg-slate-900 text-white"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        }`}
                                    >
                                        📖 Guides ({contentPerformance?.guides?.length || 0})
                                    </button>
                                </div>

                                {/* Search and Sort */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="relative">
                                        <svg
                                            className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                            />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search place, town or slug..."
                                            value={contentSearchQuery}
                                            onChange={(e) => setContentSearchQuery(e.target.value)}
                                            className="w-48 rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:w-56"
                                        />
                                    </div>
                                    <select
                                        value={contentSortBy}
                                        onChange={(e) => setContentSortBy(e.target.value)}
                                        aria-label="Sort content by"
                                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    >
                                        <option value="views">Sort: Period Views</option>
                                        <option value="lifetime">Sort: Lifetime Views</option>
                                        <option value="duration">Sort: Reading Time</option>
                                        <option value="title">Sort: Alphabetical</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50/75">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            #
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Content Item
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Type
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Location / Area
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Period Views
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Unique Viewers
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Lifetime Total Views
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Avg Reading Time
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Ad RPM Potential
                                        </th>
                                        <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Live Page
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {filteredContent.length === 0 ? (
                                        <tr>
                                            <td colSpan="10" className="px-6 py-12 text-center">
                                                <p className="text-sm font-semibold text-slate-700">
                                                    No matching content found
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Try adjusting your search query or sub-tab filter.
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredContent.map((item, idx) => {
                                            const totalViews =
                                                contentPerformance?.summary?.totalContentViews || 1;
                                            const percentShare = Math.min(
                                                100,
                                                Math.round(((item.views || 0) / totalViews) * 100)
                                            );

                                            return (
                                                <tr
                                                    key={`${item.kind}-${item.slug}`}
                                                    className="transition hover:bg-slate-50/70"
                                                >
                                                    <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-400">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-col">
                                                            <a
                                                                href={item.liveUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-xs font-bold text-slate-900 hover:text-blue-600"
                                                            >
                                                                {item.title}
                                                            </a>
                                                            <span className="font-mono text-[11px] text-slate-400">
                                                                /{item.kind === "place" ? "places" : item.kind === "guide" ? "guides" : "locations"}/{item.slug}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <span
                                                            className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                                                item.kind === "place"
                                                                    ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60"
                                                                    : item.kind === "guide"
                                                                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60"
                                                                    : "bg-sky-50 text-sky-700 ring-1 ring-sky-200/60"
                                                            }`}
                                                        >
                                                            {item.kind === "place"
                                                                ? "🏔️ Place"
                                                                : item.kind === "guide"
                                                                ? "📖 Guide"
                                                                : "📍 Location"}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                                                        {item.locationName}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <div className="flex flex-col">
                                                            <span className="text-xs font-bold text-slate-900">
                                                                {formatNumber(item.views || 0)}
                                                            </span>
                                                            <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                                                                <div
                                                                    className="h-full bg-blue-600"
                                                                    style={{ width: `${Math.max(4, percentShare)}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                                                        {formatNumber(item.uniqueVisitors || 0)}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800">
                                                            {formatNumber(item.lifetimeViews || 0)}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                                                        {formatDuration(item.avgDuration || 0)}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <span
                                                            title={item.rpmPotential?.tip}
                                                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                                                item.rpmPotential?.level === "high"
                                                                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60"
                                                                    : item.rpmPotential?.level === "medium"
                                                                    ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200/60"
                                                                    : "bg-slate-100 text-slate-600 ring-1 ring-slate-200/60"
                                                            }`}
                                                        >
                                                            {item.rpmPotential?.badge || "⚪ Emerging"}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3 text-right">
                                                        <a
                                                            href={item.liveUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
                                                        >
                                                            <span>Open</span>
                                                            <svg
                                                                className="h-3 w-3"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth="2"
                                                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                                                />
                                                            </svg>
                                                        </a>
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
            )}

            {/* TAB 2: BUSINESS DISCOVERY INSIGHTS */}
            {activeTab === "business" && (
                <div className="space-y-8">
                    {/* High-Intent Customer Actions Banner */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-2">
                            <h2 className="text-sm font-bold text-slate-900">High-Intent Customer Actions</h2>
                            <p className="text-xs text-slate-500">
                                Concrete customer conversion clicks on verified local businesses
                            </p>
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                    Phone Calls Initiated
                                </span>
                                <p className="mt-2 text-2xl font-extrabold text-blue-900">
                                    {formatNumber(businessInsights?.ctaCounts?.phoneClicks || 0)}
                                </p>
                                <p className="mt-1 text-[11px] text-blue-700/80">
                                    Clicks on call buttons (Intent to dial)
                                </p>
                            </div>
                            <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                                    WhatsApp Inquiries
                                </span>
                                <p className="mt-2 text-2xl font-extrabold text-emerald-900">
                                    {formatNumber(businessInsights?.ctaCounts?.whatsappClicks || 0)}
                                </p>
                                <p className="mt-1 text-[11px] text-emerald-700/80">
                                    Direct chat conversations initiated
                                </p>
                            </div>
                            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                                    Map Directions Clicks
                                </span>
                                <p className="mt-2 text-2xl font-extrabold text-amber-900">
                                    {formatNumber(businessInsights?.ctaCounts?.directionsClicks || 0)}
                                </p>
                                <p className="mt-1 text-[11px] text-amber-700/80">
                                    Google Maps routing to physical shops
                                </p>
                            </div>
                            <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-4">
                                <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
                                    Website Clicks
                                </span>
                                <p className="mt-2 text-2xl font-extrabold text-purple-900">
                                    {formatNumber(businessInsights?.ctaCounts?.websiteClicks || 0)}
                                </p>
                                <p className="mt-1 text-[11px] text-purple-700/80">
                                    Outbound visits to business domains
                                </p>
                            </div>
                        </div>
                        <p className="mt-4 text-[11px] text-slate-400">
                            *Note: A click on a phone link is intent to call; it does not confirm a completed
                            phone conversation. A profile view represents local discovery interest.
                        </p>
                    </div>

                    {/* Scroll Depth & Section Engagement */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">
                                    📜 Scroll Depth &amp; Section Engagement
                                </h2>
                                <p className="text-xs text-slate-500">
                                    How far visitors read down business profiles before taking action or leaving
                                </p>
                            </div>
                            <div className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50/70 px-3 py-1.5 text-xs font-bold text-purple-800">
                                <span>🖼️</span>
                                <span>
                                    {formatNumber(businessInsights?.totalGalleryOpens || 0)} Photo Gallery Opens
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                                    <span>25% Scroll</span>
                                    <span className="text-[10px] text-slate-400">Header &amp; Intro</span>
                                </div>
                                <p className="mt-2 text-2xl font-black text-slate-800">
                                    {formatNumber(businessInsights?.scrollDepthStats?.m25 || 0)}
                                </p>
                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                    <div className="h-full bg-slate-500 rounded-full" style={{ width: "100%" }} />
                                </div>
                            </div>
                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                                    <span>50% Scroll</span>
                                    <span className="text-[10px] text-slate-400">Services &amp; Details</span>
                                </div>
                                <p className="mt-2 text-2xl font-black text-blue-700">
                                    {formatNumber(businessInsights?.scrollDepthStats?.m50 || 0)}
                                </p>
                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className="h-full bg-blue-500 rounded-full"
                                        style={{
                                            width: `${Math.min(100, Math.round(((businessInsights?.scrollDepthStats?.m50 || 0) / Math.max(1, businessInsights?.scrollDepthStats?.m25 || 1)) * 100))}%`,
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                                    <span>75% Scroll</span>
                                    <span className="text-[10px] text-slate-400">Photos &amp; Hours</span>
                                </div>
                                <p className="mt-2 text-2xl font-black text-emerald-700">
                                    {formatNumber(businessInsights?.scrollDepthStats?.m75 || 0)}
                                </p>
                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className="h-full bg-emerald-500 rounded-full"
                                        style={{
                                            width: `${Math.min(100, Math.round(((businessInsights?.scrollDepthStats?.m75 || 0) / Math.max(1, businessInsights?.scrollDepthStats?.m25 || 1)) * 100))}%`,
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                                    <span>100% Scroll</span>
                                    <span className="text-[10px] text-slate-400">Full Completion</span>
                                </div>
                                <p className="mt-2 text-2xl font-black text-purple-700">
                                    {formatNumber(businessInsights?.scrollDepthStats?.m100 || 0)}
                                </p>
                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className="h-full bg-purple-500 rounded-full"
                                        style={{
                                            width: `${Math.min(100, Math.round(((businessInsights?.scrollDepthStats?.m100 || 0) / Math.max(1, businessInsights?.scrollDepthStats?.m25 || 1)) * 100))}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Most Viewed Businesses Table */}
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 p-5 sm:p-6">
                            <h2 className="text-sm font-bold text-slate-900">Most Viewed Business Profiles</h2>
                            <p className="text-xs text-slate-500">
                                Businesses receiving the highest discovery attention across GaavConnect
                            </p>
                        </div>
                        {(!businessInsights?.topBusinesses ||
                            businessInsights.topBusinesses.length === 0) ? (
                            <div className="p-8 text-center text-xs text-slate-500">
                                No business profile views recorded in this period yet.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        <tr>
                                            <th className="px-6 py-3">Business</th>
                                            <th className="px-4 py-3">Category</th>
                                            <th className="px-4 py-3">Location</th>
                                            <th className="px-4 py-3 text-right">Views</th>
                                            <th className="px-4 py-3 text-right text-emerald-700">🌟 Lifetime Views</th>
                                            <th className="px-4 py-3 text-right">Visitors</th>
                                            <th className="px-6 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {businessInsights.topBusinesses.map((biz) => (
                                            <tr key={biz.slug} className="hover:bg-slate-50/60">
                                                <td className="px-6 py-3.5">
                                                    <div className="font-semibold text-slate-900">{biz.name}</div>
                                                    <div className="font-mono text-[11px] text-slate-400">
                                                        /{biz.slug}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-600">{biz.categoryName}</td>
                                                <td className="px-4 py-3.5 text-slate-600">{biz.locationName}</td>
                                                <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                                                    {formatNumber(biz.views)}
                                                </td>
                                                <td className="px-4 py-3.5 text-right font-black text-emerald-700">
                                                    {formatNumber(biz.lifetimeViews || biz.views)}
                                                </td>
                                                <td className="px-4 py-3.5 text-right text-slate-600">
                                                    {formatNumber(biz.uniqueVisitors)}
                                                </td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openMerchantReport(biz.slug, "7d")}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-100"
                                                            title="Generate Weekly/Monthly Performance Snapshot for Merchant WhatsApp"
                                                        >
                                                            <span>📊</span> WhatsApp Report
                                                        </button>
                                                        <a
                                                            href={`/businesses/${biz.slug}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                                        >
                                                            View Public ↗
                                                        </a>
                                                        {biz.businessId && (
                                                            <Link
                                                                href={`/admin/businesses`}
                                                                className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                                                            >
                                                                Manage
                                                            </Link>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Search Analytics & Zero-Results Table */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-sm font-bold text-slate-900">Top Search Queries</h2>
                            <p className="text-xs text-slate-500">
                                What users are actively searching for in the directory
                            </p>
                            {(!businessInsights?.searches || businessInsights.searches.length === 0) ? (
                                <p className="mt-4 text-xs text-slate-400">No searches recorded yet.</p>
                            ) : (
                                <div className="mt-4 divide-y divide-slate-100">
                                    {businessInsights.searches.map((s) => (
                                        <div
                                            key={s.query}
                                            className="flex items-center justify-between py-2.5 text-xs"
                                        >
                                            <span className="font-medium text-slate-800">“{s.query}”</span>
                                            <span className="font-bold text-slate-900">
                                                {formatNumber(s.count)} searches
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-sm font-bold text-slate-900">
                                Zero-Result Searches (Unmet Demand)
                            </h2>
                            <p className="text-xs text-slate-500">
                                Queries that returned 0 businesses — useful for onboarding new listings!
                            </p>
                            {(!businessInsights?.searches ||
                                businessInsights.searches.filter((s) => s.zeroResultsCount > 0).length ===
                                    0) ? (
                                <p className="mt-4 text-xs text-slate-400">
                                    No zero-result searches recorded yet.
                                </p>
                            ) : (
                                <div className="mt-4 divide-y divide-slate-100">
                                    {businessInsights.searches
                                        .filter((s) => s.zeroResultsCount > 0)
                                        .map((s) => (
                                            <div
                                                key={s.query}
                                                className="flex items-center justify-between py-2.5 text-xs"
                                            >
                                                <span className="font-medium text-rose-700">“{s.query}”</span>
                                                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                                    {s.zeroResultsCount} no-result hits
                                                </span>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 3: SOURCES & DEVICES */}
            {activeTab === "tech" && (
                <div className="space-y-8">
                    {/* 🏷️ UTM Campaign & Social Attribution */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">
                                    🏷️ UTM Campaign &amp; Social Attribution
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Know exactly where leads originate: Instagram Story, WhatsApp Groups, Meta Ads, and merchant campaigns
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1 text-xs font-semibold text-indigo-700">
                                <span>🎯</span> {(techInsights?.campaigns || []).length} Active Channels
                            </span>
                        </div>

                        {(!techInsights?.campaigns || techInsights.campaigns.length === 0) ? (
                            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
                                <p className="text-xs font-semibold text-slate-700">No UTM campaigns recorded in this period</p>
                                <p className="mt-1 max-w-md mx-auto text-[11px] text-slate-500">
                                    When shop owners (like Pranav Jadhav) post links on Instagram Story or WhatsApp groups with UTM parameters, exact visitor and lead attribution will appear here automatically.
                                </p>
                                <div className="mt-3 inline-block rounded-lg bg-white border border-slate-200 px-3 py-1.5 font-mono text-[11px] text-slate-600 select-all">
                                    gaavconnect.in/businesses/... ?utm_source=instagram&amp;utm_medium=story&amp;utm_campaign=pranav_launch
                                </div>
                            </div>
                        ) : (
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        <tr>
                                            <th className="px-4 py-3">Source</th>
                                            <th className="px-4 py-3">Medium</th>
                                            <th className="px-4 py-3">Campaign</th>
                                            <th className="px-4 py-3 text-right">Visitors</th>
                                            <th className="px-4 py-3 text-right">Pageviews</th>
                                            <th className="px-4 py-3 text-right">Direct Leads (Calls / WA)</th>
                                            <th className="px-4 py-3 text-right">Conv. Rate</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {(techInsights?.campaigns || []).map((c, idx) => {
                                            const source = String(c?.source || "(direct)");
                                            const medium = String(c?.medium || "(none)");
                                            const campaign = String(c?.campaign || "(organic/direct)");
                                            const lowerSource = source.toLowerCase();

                                            return (
                                                <tr key={`${source}-${medium}-${campaign}-${idx}`} className="hover:bg-slate-50/60">
                                                    <td className="px-4 py-3 font-semibold text-slate-900 capitalize">
                                                        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                                            lowerSource.includes("instagram") ? "bg-pink-50 text-pink-700 border border-pink-200" :
                                                            lowerSource.includes("whatsapp") ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                                                            lowerSource.includes("google") ? "bg-blue-50 text-blue-700 border border-blue-200" :
                                                            "bg-slate-100 text-slate-700"
                                                        }`}>
                                                            {source}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">
                                                        {medium}
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-800 font-medium">
                                                        {campaign}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                                                        {formatNumber(c?.visitors || 0)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-slate-600">
                                                        {formatNumber(c?.views || 0)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <span className="font-extrabold text-emerald-700">
                                                            {formatNumber(c?.leads || 0)} leads
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                                                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                                            {c?.conversionRate || 0}%
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Acquisition Sources */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-bold text-slate-900">Traffic Sources</h2>
                        <p className="text-xs text-slate-500">How visitors arrive on GaavConnect</p>
                        <div className="mt-4 space-y-3">
                            {(techInsights?.sources || []).map((s) => (
                                <div key={s.source} className="flex items-center justify-between text-xs">
                                    <span className="font-medium capitalize text-slate-700">{s.source}</span>
                                    <span className="font-bold text-slate-900">{formatNumber(s.count)}</span>
                                </div>
                            ))}
                            {(!techInsights?.sources || techInsights.sources.length === 0) && (
                                <p className="text-xs text-slate-400">No source data recorded yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Top Referrers */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-bold text-slate-900">Top Referring Domains</h2>
                        <p className="text-xs text-slate-500">External domains linking to GaavConnect</p>
                        <div className="mt-4 space-y-3">
                            {(techInsights?.topReferrers || []).map((r) => (
                                <div key={r.hostname} className="flex items-center justify-between text-xs">
                                    <span className="font-mono text-slate-700">{r.hostname}</span>
                                    <span className="font-bold text-slate-900">{formatNumber(r.count)}</span>
                                </div>
                            ))}
                            {(!techInsights?.topReferrers || techInsights.topReferrers.length === 0) && (
                                <p className="text-xs text-slate-400">No external referrers recorded yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Devices */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-bold text-slate-900">Device Breakdown</h2>
                        <p className="text-xs text-slate-500">Broad device categorization</p>
                        <div className="mt-4 space-y-3">
                            {(techInsights?.devices || []).map((d) => (
                                <div key={d.device} className="flex items-center justify-between text-xs">
                                    <span className="font-medium capitalize text-slate-700">{d.device}</span>
                                    <span className="font-bold text-slate-900">{formatNumber(d.count)}</span>
                                </div>
                            ))}
                            {(!techInsights?.devices || techInsights.devices.length === 0) && (
                                <p className="text-xs text-slate-400">No device data recorded yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Browsers */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-bold text-slate-900">Browsers</h2>
                        <p className="text-xs text-slate-500">Visitor browser families</p>
                        <div className="mt-4 space-y-3">
                            {(techInsights?.browsers || []).map((b) => (
                                <div key={b.browser} className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-slate-700">{b.browser}</span>
                                    <span className="font-bold text-slate-900">{formatNumber(b.count)}</span>
                                </div>
                            ))}
                            {(!techInsights?.browsers || techInsights.browsers.length === 0) && (
                                <p className="text-xs text-slate-400">No browser data recorded yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Operating Systems */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-bold text-slate-900">Operating Systems</h2>
                        <p className="text-xs text-slate-500">Client platform families</p>
                        <div className="mt-4 space-y-3">
                            {(techInsights?.os || []).map((o) => (
                                <div key={o.os} className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-slate-700">{o.os}</span>
                                    <span className="font-bold text-slate-900">{formatNumber(o.count)}</span>
                                </div>
                            ))}
                            {(!techInsights?.os || techInsights.os.length === 0) && (
                                <p className="text-xs text-slate-400">No OS data recorded yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Cities, Towns & Regions */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-bold text-slate-900">Cities, Towns &amp; Regions</h2>
                        <p className="text-xs text-slate-500">Visitor city/town via IP geo headers (privacy-safe)</p>
                        <div className="mt-4 space-y-2.5">
                            {(techInsights?.cities || []).length > 0 ? (
                                (techInsights?.cities || []).map((c) => (
                                    <div
                                        key={`${c.city}-${c.region}-${c.country}`}
                                        className="flex items-center justify-between text-xs"
                                    >
                                        <span className="font-medium text-slate-700">
                                            📍 {c.city}
                                            {c.region ? `, ${c.region}` : ""} ({c.country || "IN"})
                                        </span>
                                        <span className="font-bold text-slate-900">
                                            {formatNumber(c.visitors || c.count)} visitors ({formatNumber(c.count)})
                                        </span>
                                    </div>
                                ))
                            ) : (techInsights?.regions || []).length > 0 ? (
                                (techInsights?.regions || []).map((r) => (
                                    <div
                                        key={`${r.region}-${r.country}`}
                                        className="flex items-center justify-between text-xs"
                                    >
                                        <span className="font-medium text-slate-700">
                                            {r.region || "Unknown"} ({r.country || "IN"})
                                        </span>
                                        <span className="font-bold text-slate-900">
                                            {formatNumber(r.visitors || r.count)} ({formatNumber(r.count)})
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400">
                                    City/region geolocation headers populate automatically in production on Vercel.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            )}

            {/* TAB 4: GOOGLE SEARCH CONSOLE */}
            {activeTab === "gsc" && (
                <div className="max-w-4xl space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-start justify-between">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">
                                    Google Search Console Integration
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Official search performance metrics from Google Organic SERP
                                </p>
                            </div>
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    gscStatus?.configured
                                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                        : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                                }`}
                            >
                                {gscStatus?.configured ? "Connected" : "Pending Credentials"}
                            </span>
                        </div>

                        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                            <p className="font-semibold text-slate-800">
                                Critical Distinction: Google Search vs Website Analytics
                            </p>
                            <ul className="mt-2 space-y-1 text-slate-600">
                                {(gscStatus?.setupGuide?.metricsDistinction || []).map((m, idx) => (
                                    <li key={idx}>{m}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="mt-6">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                How to configure Google Search Console
                            </h3>
                            <ol className="mt-3 space-y-2 text-xs text-slate-600">
                                {(gscStatus?.setupGuide?.steps || []).map((s, idx) => (
                                    <li key={idx} className="flex gap-2">
                                        <span className="font-bold text-blue-600">{idx + 1}.</span>
                                        <span>{s.slice(3)}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 5: SOCIAL PROOF & LIFETIME VIEWS CONTROL */}
            {activeTab === "social_proof" && (
                <div className="max-w-5xl space-y-6">
                    {/* Status Feedback Banners */}
                    {metricsSuccessMsg && (
                        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 shadow-sm">
                            <span className="text-base">✓</span>
                            <span>{metricsSuccessMsg}</span>
                        </div>
                    )}
                    {metricsErrorMsg && (
                        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800 shadow-sm">
                            <span className="text-base">⚠</span>
                            <span>{metricsErrorMsg}</span>
                        </div>
                    )}

                    {/* Section Header Card */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-base font-extrabold text-slate-900">
                                        Platform Lifetime Views &amp; Social Proof Control
                                    </h2>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Live Production Counter
                                    </span>
                                </div>
                                <p className="mt-1 text-xs text-slate-500">
                                    Manage public trust metrics shown on the homepage. Combine authentic real traffic tracking with an optional baseline offset.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleSyncMetrics}
                                disabled={savingMetrics}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-60"
                                title="Recalculate real views, searches, and inquiries directly from analytics event collection"
                            >
                                <span>↻ Recalculate from Event Logs</span>
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSaveMetrics} className="space-y-6">
                        {/* Display Mode Selection */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                1. Display Strategy &amp; Calculation Mode
                            </h3>
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <label
                                    className={`relative flex cursor-pointer flex-col rounded-xl border p-4 transition ${
                                        metricsForm.mode === "baseline_plus_real"
                                            ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
                                            : "border-slate-200 hover:border-slate-300"
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="metricsMode"
                                            value="baseline_plus_real"
                                            checked={metricsForm.mode === "baseline_plus_real"}
                                            onChange={() =>
                                                setMetricsForm((prev) => ({ ...prev, mode: "baseline_plus_real" }))
                                            }
                                            className="h-4 w-4 text-blue-600"
                                        />
                                        <span className="text-xs font-bold text-slate-900">
                                            Baseline Offset + Real Views (Recommended)
                                        </span>
                                    </div>
                                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                                        Displays <strong>Configured Baseline + Real Organic Views</strong>. Perfect for initial launch social proof so local merchants and visitors immediately trust the platform, while every single real visitor organically grows the counter.
                                    </p>
                                </label>

                                <label
                                    className={`relative flex cursor-pointer flex-col rounded-xl border p-4 transition ${
                                        metricsForm.mode === "pure_real"
                                            ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
                                            : "border-slate-200 hover:border-slate-300"
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="metricsMode"
                                            value="pure_real"
                                            checked={metricsForm.mode === "pure_real"}
                                            onChange={() =>
                                                setMetricsForm((prev) => ({ ...prev, mode: "pure_real" }))
                                            }
                                            className="h-4 w-4 text-blue-600"
                                        />
                                        <span className="text-xs font-bold text-slate-900">
                                            100% Pure Real Data Only
                                        </span>
                                    </div>
                                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                                        Displays <strong>strictly real recorded views</strong> from user activity. Baseline offsets are ignored completely. The numbers will grow strictly from organic visits.
                                    </p>
                                </label>
                            </div>

                            {/* Public Visibility Toggle */}
                            <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-50 p-4">
                                <div>
                                    <span className="text-xs font-bold text-slate-800">
                                        Show on Public Homepage
                                    </span>
                                    <p className="text-[11px] text-slate-500">
                                        When enabled, the social proof pill beneath search and the platform impact showcase section appear on the public homepage.
                                    </p>
                                </div>
                                <label className="relative inline-flex cursor-pointer items-center">
                                    <input
                                        type="checkbox"
                                        checked={metricsForm.isVisible}
                                        onChange={(e) =>
                                            setMetricsForm((prev) => ({ ...prev, isVisible: e.target.checked }))
                                        }
                                        className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Baseline & Real Breakdown Cards */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                2. Metric Values &amp; Real Counts Breakdown
                            </h3>
                            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {/* CARD 1: LIFETIME PLATFORM VIEWS */}
                                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-700">👁️ Lifetime Views</span>
                                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                            Real: {formatNumber(platformMetrics?.realViews || 0)}
                                        </span>
                                    </div>
                                    <div className="mt-3">
                                        <label className="text-[11px] font-medium text-slate-500">
                                            Baseline Offset:
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            disabled={metricsForm.mode === "pure_real"}
                                            value={metricsForm.baselineViews}
                                            onChange={(e) =>
                                                setMetricsForm((prev) => ({
                                                    ...prev,
                                                    baselineViews: Math.max(0, parseInt(e.target.value, 10) || 0),
                                                }))
                                            }
                                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                    <div className="mt-3 border-t border-slate-200 pt-2 flex items-center justify-between">
                                        <span className="text-[11px] font-medium text-slate-500">Public Display:</span>
                                        <span className="text-sm font-extrabold text-slate-900">
                                            {formatNumber(
                                                metricsForm.mode === "pure_real"
                                                    ? (platformMetrics?.realViews || 0)
                                                    : (metricsForm.baselineViews + (platformMetrics?.realViews || 0))
                                            )}+
                                        </span>
                                    </div>
                                </div>

                                {/* CARD 2: LOCAL SEARCHES */}
                                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-700">🔍 Local Searches</span>
                                        <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                                            Real: {formatNumber(platformMetrics?.realSearches || 0)}
                                        </span>
                                    </div>
                                    <div className="mt-3">
                                        <label className="text-[11px] font-medium text-slate-500">
                                            Baseline Offset:
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            disabled={metricsForm.mode === "pure_real"}
                                            value={metricsForm.baselineSearches}
                                            onChange={(e) =>
                                                setMetricsForm((prev) => ({
                                                    ...prev,
                                                    baselineSearches: Math.max(0, parseInt(e.target.value, 10) || 0),
                                                }))
                                            }
                                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                    <div className="mt-3 border-t border-slate-200 pt-2 flex items-center justify-between">
                                        <span className="text-[11px] font-medium text-slate-500">Public Display:</span>
                                        <span className="text-sm font-extrabold text-slate-900">
                                            {formatNumber(
                                                metricsForm.mode === "pure_real"
                                                    ? (platformMetrics?.realSearches || 0)
                                                    : (metricsForm.baselineSearches + (platformMetrics?.realSearches || 0))
                                            )}+
                                        </span>
                                    </div>
                                </div>

                                {/* CARD 3: CUSTOMER INQUIRIES */}
                                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-700">📞 Customer Inquiries</span>
                                        <span className="rounded bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                                            Real: {formatNumber(platformMetrics?.realInquiries || 0)}
                                        </span>
                                    </div>
                                    <div className="mt-3">
                                        <label className="text-[11px] font-medium text-slate-500">
                                            Baseline Offset:
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            disabled={metricsForm.mode === "pure_real"}
                                            value={metricsForm.baselineInquiries}
                                            onChange={(e) =>
                                                setMetricsForm((prev) => ({
                                                    ...prev,
                                                    baselineInquiries: Math.max(0, parseInt(e.target.value, 10) || 0),
                                                }))
                                            }
                                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                    <div className="mt-3 border-t border-slate-200 pt-2 flex items-center justify-between">
                                        <span className="text-[11px] font-medium text-slate-500">Public Display:</span>
                                        <span className="text-sm font-extrabold text-slate-900">
                                            {formatNumber(
                                                metricsForm.mode === "pure_real"
                                                    ? (platformMetrics?.realInquiries || 0)
                                                    : (metricsForm.baselineInquiries + (platformMetrics?.realInquiries || 0))
                                            )}+
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Verified Businesses Information Note */}
                            <div className="mt-4 flex items-center justify-between rounded-xl bg-amber-50/60 border border-amber-200/60 p-3 text-xs text-amber-900">
                                <div className="flex items-center gap-2">
                                    <span>🏪 Verified Local Businesses:</span>
                                    <span className="font-bold">{formatNumber(platformMetrics?.publishedBusinesses || 0)} Active Listings</span>
                                </div>
                                <span className="text-[11px] text-amber-700">
                                    (Automatically counted directly from published business records in MongoDB)
                                </span>
                            </div>
                        </div>

                        {/* Live Homepage Preview Card */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                3. Live Public Appearance Preview
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Exactly what visitors see beneath the hero search on the homepage:
                            </p>
                            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#fbfaf7] p-6 text-center">
                                {metricsForm.isVisible ? (
                                    <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#d5e2cf] bg-white px-4 py-2 text-xs text-[#2b4535] shadow-sm">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <strong className="text-slate-900">
                                            {formatNumber(
                                                metricsForm.mode === "pure_real"
                                                    ? (platformMetrics?.realViews || 0)
                                                    : (metricsForm.baselineViews + (platformMetrics?.realViews || 0))
                                            )}+
                                        </strong>
                                        <span>Lifetime Views</span>
                                        <span className="opacity-40">·</span>
                                        <strong className="text-slate-900">
                                            {formatNumber(
                                                metricsForm.mode === "pure_real"
                                                    ? (platformMetrics?.realSearches || 0)
                                                    : (metricsForm.baselineSearches + (platformMetrics?.realSearches || 0))
                                            )}+
                                        </strong>
                                        <span>Searches Handled</span>
                                        <span className="opacity-40">·</span>
                                        <strong className="text-slate-900">
                                            {formatNumber(platformMetrics?.publishedBusinesses || 0)}+
                                        </strong>
                                        <span>Verified Businesses</span>
                                    </div>
                                ) : (
                                    <div className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-500">
                                        Counter is currently HIDDEN from public view
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={savingMetrics}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                            >
                                {savingMetrics ? (
                                    <>
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        <span>Saving &amp; Purging Cache…</span>
                                    </>
                                ) : (
                                    <span>Save Configuration &amp; Update Live Homepage</span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* TAB 7: TOOLS USAGE (SAFEDOCS PDF TOOLKIT) */}
            {activeTab === "tools" && <ToolsAnalyticsTab />}

            {/* TAB 8: ZAPIYA ATS RESUME BUILDER (zapiya.com) */}
            {activeTab === "zapiya" && <ZapiyaAnalyticsTab />}

            {/* TAB 8B: FITLEDGER GYM BILLING OS (fitledger.gaavconnect.in) */}
            {activeTab === "fitledger" && <FitLedgerAnalyticsTab />}

            {/* TAB 9: OM SHINDE PORTFOLIO (omshinde.site) */}
            {activeTab === "portfolio" && <PortfolioAnalyticsTab />}

            {/* Merchant Performance Snapshot & WhatsApp Share Modal */}
            {merchantReportModal.isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-150"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setMerchantReportModal((prev) => ({ ...prev, isOpen: false }))}
                >
                    <div
                        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-lg text-emerald-700 shadow-sm">
                                    📊
                                </span>
                                <div>
                                    <h3 className="text-base font-extrabold text-slate-900">
                                        Merchant Performance Snapshot
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        {merchantReportModal.data?.business?.name || merchantReportModal.slug} · Tangible ROI Proof for Owner
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMerchantReportModal((prev) => ({ ...prev, isOpen: false }))}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Period Selector Tabs */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <div className="text-xs font-semibold text-slate-700">Snapshot Timeframe:</div>
                                <div className="inline-flex rounded-xl bg-slate-100 p-1">
                                    <button
                                        type="button"
                                        onClick={() => openMerchantReport(merchantReportModal.slug, "7d")}
                                        className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                                            merchantReportModal.range === "7d"
                                                ? "bg-white text-emerald-700 shadow-sm"
                                                : "text-slate-600 hover:text-slate-900"
                                        }`}
                                    >
                                        Last 7 Days (Weekly)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openMerchantReport(merchantReportModal.slug, "30d")}
                                        className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                                            merchantReportModal.range === "30d"
                                                ? "bg-white text-emerald-700 shadow-sm"
                                                : "text-slate-600 hover:text-slate-900"
                                        }`}
                                    >
                                        Last 30 Days (Monthly)
                                    </button>
                                </div>
                            </div>

                            {merchantReportModal.loading ? (
                                <div className="flex h-48 flex-col items-center justify-center gap-3">
                                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
                                    <p className="text-xs font-semibold text-slate-500">
                                        Aggregating verified customer inquiries &amp; impressions…
                                    </p>
                                </div>
                            ) : merchantReportModal.error ? (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
                                    {merchantReportModal.error}
                                </div>
                            ) : merchantReportModal.data ? (
                                <>
                                    {/* Highlights Grid */}
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-center col-span-2 sm:col-span-1 shadow-sm">
                                            <span className="text-[11px] font-bold text-emerald-800">🌟 Lifetime Views</span>
                                            <p className="mt-1 text-2xl font-black text-emerald-950">
                                                {formatNumber(merchantReportModal.data.metrics.lifetimeViews)}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5 text-center">
                                            <span className="text-[11px] font-bold text-slate-500">👁️ Period Views</span>
                                            <p className="mt-1 text-2xl font-black text-slate-900">
                                                {formatNumber(merchantReportModal.data.metrics.views)}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-3.5 text-center">
                                            <span className="text-[11px] font-bold text-blue-600">📞 Phone Calls</span>
                                            <p className="mt-1 text-2xl font-black text-blue-900">
                                                {formatNumber(merchantReportModal.data.metrics.phoneClicks)}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3.5 text-center">
                                            <span className="text-[11px] font-bold text-emerald-600">💬 WhatsApp Leads</span>
                                            <p className="mt-1 text-2xl font-black text-emerald-900">
                                                {formatNumber(merchantReportModal.data.metrics.whatsappClicks)}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-3.5 text-center col-span-2 sm:col-span-1">
                                            <span className="text-[11px] font-bold text-amber-600">📍 Directions Map</span>
                                            <p className="mt-1 text-2xl font-black text-amber-900">
                                                {formatNumber(merchantReportModal.data.metrics.directionsClicks)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Conversion Proof Banner */}
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                            <div>
                                                <div className="text-xs font-bold text-emerald-900">
                                                    Direct Customer Leads: {formatNumber(merchantReportModal.data.metrics.totalInquiries)}
                                                </div>
                                                <p className="text-[11px] text-emerald-700">
                                                    Lead conversion rate: {merchantReportModal.data.metrics.engagementRate}% of unique local visitors.
                                                </p>
                                            </div>
                                            <span className="rounded-full bg-emerald-200/80 px-2.5 py-1 text-[11px] font-extrabold text-emerald-900">
                                                Top: {merchantReportModal.data.metrics.topChannel}
                                            </span>
                                        </div>
                                    </div>

                                    {/* WhatsApp Message Preview */}
                                    <div>
                                        {/* Editable WhatsApp Recipient Phone */}
                                        <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 shadow-sm">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                                <div>
                                                    <label className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                                                        <span>📲</span> Recipient WhatsApp Number (Business Owner):
                                                    </label>
                                                    <p className="text-[11px] text-emerald-700 mt-0.5">
                                                        Verify or edit the 10-digit number before sending.
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-500">+91</span>
                                                    <input
                                                        type="tel"
                                                        value={merchantReportModal.recipientPhone ?? ""}
                                                        onChange={(e) => {
                                                            const clean = e.target.value.replace(/\D/g, "").slice(0, 10);
                                                            setMerchantReportModal((prev) => ({ ...prev, recipientPhone: clean }));
                                                        }}
                                                        placeholder="10-digit number"
                                                        className="w-36 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 font-mono"
                                                    />
                                                    {merchantReportModal.recipientPhone &&
                                                        merchantReportModal.recipientPhone !== (merchantReportModal.data.business?.cleanPhone || "") &&
                                                        merchantReportModal.recipientPhone.length === 10 && (
                                                            <button
                                                                type="button"
                                                                onClick={handleSaveRecipientPhone}
                                                                disabled={merchantReportModal.savingPhone}
                                                                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
                                                                title="Update this number in the business profile"
                                                            >
                                                                {merchantReportModal.savingPhone ? "Saving..." : "💾 Update Profile"}
                                                            </button>
                                                        )}
                                                    {merchantReportModal.phoneSaved && (
                                                        <span className="text-[11px] font-bold text-emerald-700">✓ Saved!</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-xs font-bold text-slate-800">
                                                📱 Ready-to-Send WhatsApp Report (Marathi &amp; English):
                                            </label>
                                            <span className="text-[10px] text-slate-400">
                                                Profile Phone: {merchantReportModal.data.business.whatsapp || merchantReportModal.data.business.phone || "Not set in profile"}
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-900 p-4 text-[11px] leading-relaxed text-emerald-300 font-sans shadow-inner">
                                                {merchantReportModal.data.whatsappMessage}
                                            </pre>
                                        </div>
                                    </div>
                                </>
                            ) : null}
                        </div>

                        {/* Modal Footer Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
                            <button
                                type="button"
                                onClick={copyMerchantReportText}
                                disabled={!merchantReportModal.data}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                {merchantReportModal.copied ? "✓ Copied to Clipboard!" : "📋 Copy Report Text"}
                            </button>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setMerchantReportModal((prev) => ({ ...prev, isOpen: false }))}
                                    className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60"
                                >
                                    Close
                                </button>
                                {(() => {
                                    const cleanDigits = (merchantReportModal.recipientPhone || "").replace(/\D/g, "").slice(-10);
                                    const sendUrl = cleanDigits
                                        ? `https://api.whatsapp.com/send/?phone=91${cleanDigits}&text=${encodeURIComponent(merchantReportModal.data?.whatsappMessage || "")}`
                                        : `https://api.whatsapp.com/send/?text=${encodeURIComponent(merchantReportModal.data?.whatsappMessage || "")}`;

                                    return (
                                        <a
                                            href={sendUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                                        >
                                            <span>📲 Share via WhatsApp</span>
                                        </a>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
