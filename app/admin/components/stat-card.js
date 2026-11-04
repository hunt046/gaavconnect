const themes = {
    blue: {
        pill: "bg-blue-50 text-blue-700 ring-blue-200/70",
        iconBg: "bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600 ring-blue-200/80 shadow-blue-500/5",
        accent: "from-blue-500 via-indigo-500 to-blue-600",
        sparklineStroke: "#3b82f6",
        badge: "bg-blue-50 text-blue-700 ring-blue-200/60",
    },
    green: {
        pill: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
        iconBg: "bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-600 ring-emerald-200/80 shadow-emerald-500/5",
        accent: "from-emerald-500 via-teal-500 to-emerald-600",
        sparklineStroke: "#10b981",
        badge: "bg-emerald-50 text-emerald-700 ring-emerald-200/60",
    },
    amber: {
        pill: "bg-amber-50 text-amber-700 ring-amber-200/70",
        iconBg: "bg-gradient-to-br from-amber-50 to-yellow-100 text-amber-600 ring-amber-200/80 shadow-amber-500/5",
        accent: "from-amber-500 via-orange-500 to-amber-600",
        sparklineStroke: "#f59e0b",
        badge: "bg-amber-50 text-amber-700 ring-amber-200/60",
    },
    violet: {
        pill: "bg-violet-50 text-violet-700 ring-violet-200/70",
        iconBg: "bg-gradient-to-br from-violet-50 to-purple-100 text-violet-600 ring-violet-200/80 shadow-violet-500/5",
        accent: "from-violet-500 via-purple-500 to-violet-600",
        sparklineStroke: "#8b5cf6",
        badge: "bg-violet-50 text-violet-700 ring-violet-200/60",
    },
    slate: {
        pill: "bg-slate-100 text-slate-700 ring-slate-200",
        iconBg: "bg-gradient-to-br from-slate-50 to-slate-200 text-slate-700 ring-slate-200/80 shadow-slate-500/5",
        accent: "from-slate-500 via-slate-600 to-slate-700",
        sparklineStroke: "#64748b",
        badge: "bg-slate-100 text-slate-700 ring-slate-200/60",
    },
    red: {
        pill: "bg-rose-50 text-rose-700 ring-rose-200/70",
        iconBg: "bg-gradient-to-br from-rose-50 to-red-100 text-rose-600 ring-rose-200/80 shadow-rose-500/5",
        accent: "from-rose-500 via-red-500 to-rose-600",
        sparklineStroke: "#f43f5e",
        badge: "bg-rose-50 text-rose-700 ring-rose-200/60",
    },
};

const icons = {
    businesses: (
        <>
            <rect x="3" y="7" width="18" height="14" rx="2" />
            <path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" />
        </>
    ),
    published: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="m8 12 2.5 2.5L16 9" />
        </>
    ),
    drafts: (
        <>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
            <path d="M14 2v6h6M8 13h8M8 17h6" />
        </>
    ),
    categories: (
        <>
            <path d="m12 3 9 5-9 5-9-5 9-5Z" />
            <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </>
    ),
    locations: (
        <>
            <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
        </>
    ),
    places: (
        <>
            <path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h1m4 0h1M9 14h1m4 0h1" />
        </>
    ),
    guides: (
        <>
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
            <path d="M6 6h10M6 10h10M6 14h6" />
        </>
    ),
    events: (
        <>
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
            <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
        </>
    ),
    pending: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),
    spark: (
        <>
            <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
        </>
    ),
    badgeCheck: (
        <>
            <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
            <path d="m9 12 2 2 4-4" />
        </>
    ),
};

function MiniSparkline({ data, stroke }) {
    if (!data || data.length < 2) return null;

    const width = 68;
    const height = 26;
    const padding = 2;
    const max = Math.max(...data, 1);
    const min = Math.min(...data, 0);
    const range = max - min || 1;

    const points = data.map((val, idx) => {
        const x = padding + (idx / (data.length - 1)) * (width - padding * 2);
        const y = height - padding - ((val - min) / range) * (height - padding * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="overflow-visible"
            aria-hidden="true"
        >
            <polyline
                fill="none"
                stroke={stroke}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points.join(" ")}
            />
        </svg>
    );
}

export default function StatCard({
    title,
    value,
    description,
    icon = "businesses",
    tone = "blue",
    badge = null,
    sparkline = null,
    loading = false,
}) {
    const config = themes[tone] || themes.blue;

    return (
        <article className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_12px_28px_-6px_rgba(15,23,42,0.07)] sm:p-6">
            {/* Ambient Top Glow Line on Hover */}
            <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${config.accent}`}
            />

            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <p className="text-[12px] font-semibold tracking-wide text-slate-500 uppercase">
                            {title}
                        </p>
                        {badge && (
                            <span
                                className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ${config.badge}`}
                            >
                                {badge}
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div className="mt-3.5 h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
                    ) : (
                        <div className="mt-2 flex items-baseline gap-2">
                            <p className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
                                {Number(value ?? 0).toLocaleString("en-IN")}
                            </p>
                        </div>
                    )}
                </div>

                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1 ${config.iconBg}`}
                >
                    <svg
                        viewBox="0 0 24 24"
                        width="22"
                        height="22"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        {icons[icon] || icons.businesses}
                    </svg>
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <p className="truncate text-xs font-medium text-slate-500">
                    {description}
                </p>

                {sparkline && !loading && (
                    <div className="ml-2 shrink-0 opacity-80 transition-opacity duration-300 group-hover:opacity-100">
                        <MiniSparkline data={sparkline} stroke={config.sparklineStroke} />
                    </div>
                )}
            </div>
        </article>
    );
}
