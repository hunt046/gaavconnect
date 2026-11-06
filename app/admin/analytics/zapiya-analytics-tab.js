"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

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

export default function ZapiyaAnalyticsTab() {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [data, setData] = useState({
        totals: { totalViews: 0, totalDownloads: 0, totalEdits: 0 },
        recent: [],
    });
    const [error, setError] = useState("");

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

    const { totals, recent } = data;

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
            <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-900 via-slate-900 to-violet-950 p-6 text-white shadow-xl shadow-indigo-950/20 sm:p-8">
                {/* Subtle ambient lighting */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />

                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/40">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                                Zapiya Product Engine Active
                            </span>
                            <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-300 ring-1 ring-slate-700/60">
                                zapiya.com
                            </span>
                            <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-300 ring-1 ring-violet-500/40">
                                100% Free ATS Resume Builder
                            </span>
                        </div>

                        <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                            Zapiya Real-Time Intelligence
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                            Live telemetry of candidate visitors, resume creations, and ATS-compliant vector PDF downloads from{" "}
                            <span className="font-semibold text-indigo-300">zapiya.com</span>.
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
            </div>

            {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
                    ⚠ {error}
                </div>
            )}

            {/* Time-Series Activity Curve */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02] sm:p-7">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            Recent Daily Activity Trajectory
                        </h3>
                        <p className="text-xs text-slate-500">
                            Visits vs Vector PDF downloads recorded by Zapiya telemetry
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
                )}
            </div>

            {/* Template Features & Architecture Guarantee */}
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
