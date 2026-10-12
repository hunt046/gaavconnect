"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const PROMOTION_PLANS = [
    {
        id: "starter_7",
        name: "7-Day Starter",
        days: 7,
        priority: 10,
        badge: "WEEKEND BOOST",
        desc: "Ideal for short-term festival promos or weekend highway crowds.",
    },
    {
        id: "growth_14",
        name: "14-Day Growth",
        days: 14,
        priority: 15,
        badge: "RECOMMENDED",
        desc: "Top placement across category and city with verified lead buttons.",
    },
    {
        id: "spotlight_30",
        name: "30-Day Prime",
        days: 30,
        priority: 25,
        badge: "MAX VISIBILITY",
        desc: "Maximum priority ranking and permanent sponsored showcase placement.",
    },
    {
        id: "custom",
        name: "Custom Duration",
        days: 14,
        priority: 15,
        badge: "FLEXIBLE",
        desc: "Set custom active duration and ranking priority.",
    },
];

const BADGE_PRESETS = [
    "✦ Sponsored",
    "Top Pick",
    "Verified Partner",
    "Highway Spotlight",
    "Local Favorite",
];

const CTA_OPTIONS = [
    { id: "call_now", label: "Direct Phone Call" },
    { id: "whatsapp", label: "WhatsApp Chat" },
    { id: "details", label: "View Business Profile" },
    { id: "directions", label: "Get Directions (Map)" },
];

export default function PromoteBusinessModal({ business, isOpen, onClose, onSuccess }) {
    const [plan, setPlan] = useState("growth_14");
    const [status, setStatus] = useState("active");
    const [customDays, setCustomDays] = useState(14);
    const [headline, setHeadline] = useState(
        business?.sponsoredTagline || business?.tagline || ""
    );
    const [badge, setBadge] = useState(business?.sponsoredBadge || "✦ Sponsored");
    const [priority, setPriority] = useState(
        business?.sponsoredPriority && business.sponsoredPriority > 0
            ? business.sponsoredPriority
            : 15
    );
    const [preferredCta, setPreferredCta] = useState("call_now");
    const [adminNotes, setAdminNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const effectiveDays = useMemo(() => {
        if (plan === "starter_7") return 7;
        if (plan === "growth_14") return 14;
        if (plan === "spotlight_30") return 30;
        return Number(customDays) || 14;
    }, [plan, customDays]);

    const previewEndDate = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + effectiveDays);
        return new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(d);
    }, [effectiveDays]);

    if (!isOpen || !business) return null;

    const handlePlanSelect = (selectedPlan) => {
        setPlan(selectedPlan.id);
        if (selectedPlan.id !== "custom") {
            setPriority(selectedPlan.priority);
            setCustomDays(selectedPlan.days);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            const payload = {
                businessId: business._id,
                businessName: business.name,
                contactName: business.contact?.name || business.name,
                email: business.contact?.email || "owner@gaavconnect.in",
                phone: business.contact?.phone || "9373545169",
                whatsapp: business.contact?.whatsapp || business.contact?.phone || "",
                plan,
                status,
                durationDays: effectiveDays,
                promotionalHeadline: headline.trim(),
                sponsoredBadge: badge.trim(),
                priority: Number(priority) || 10,
                preferredCta,
                adminNotes: adminNotes.trim(),
                targetCategory: business.category?._id ? String(business.category._id) : (business.category ? String(business.category) : undefined),
                targetLocation: business.location?._id ? String(business.location._id) : (business.location ? String(business.location) : undefined),
            };

            const response = await fetch("/api/admin/promotions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await response.json().catch(() => null);
            if (!response.ok || !data?.success) {
                const message =
                    data?.message ||
                    (Array.isArray(data?.details)
                        ? data.details.map((d) => `${d.path?.join(".")}: ${d.message}`).join(", ")
                        : "Failed to launch promotion.");
                throw new Error(message);
            }

            onSuccess?.(
                status === "active"
                    ? `🎉 Promotion launched! "${business.name}" is now live as a Sponsored Ad on GaavConnect.`
                    : `Promotion request created for "${business.name}" and sent to the Promote board under Review.`
            );
            onClose();
        } catch (err) {
            setError(err.message || "An error occurred while launching promotion.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200"
            role="dialog"
            aria-modal="true"
        >
            <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10">
                {/* Modal Header */}
                <header className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                    <div>
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-purple-600">
                            <span>✦ DIRECT SPONSORSHIP LAUNCHER</span>
                        </div>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">
                            Promote &amp; Sponsor: {business.name}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Take this business directly to the Promotions &amp; Ads board and boost its placement on GaavConnect.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </header>

                <form onSubmit={handleSubmit} className="max-h-[calc(85vh-130px)] overflow-y-auto px-6 py-5 space-y-5">
                    {/* Active Sponsorship Banner if already sponsored */}
                    {business.isSponsored && (
                        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
                            <div className="flex items-center gap-2">
                                <span className="text-base">✦</span>
                                <div>
                                    <p className="font-semibold">This business is currently Sponsored</p>
                                    <p className="text-[11px] text-amber-700">
                                        Badge: &quot;{business.sponsoredBadge || "Sponsored"}&quot; · Priority: {business.sponsoredPriority || 0}
                                        {business.sponsoredUntil && ` · Ends ${new Date(business.sponsoredUntil).toLocaleDateString("en-IN")}`}
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/promotions"
                                className="font-semibold underline hover:text-amber-950"
                                target="_blank"
                            >
                                View in Promotions Board ↗
                            </Link>
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                            ⚠️ {error}
                        </div>
                    )}

                    {/* Business Context Mini-card */}
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                        {business.logo?.url ? (
                            <img
                                src={business.logo.url}
                                alt={business.name}
                                className="h-11 w-11 rounded-xl border border-slate-200 object-cover"
                            />
                        ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-sm font-bold text-purple-700">
                                {business.name.slice(0, 2).toUpperCase()}
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-slate-800">{business.name}</p>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                <span>📁 {business.category?.name || "General"}</span>
                                <span>•</span>
                                <span>📍 {business.location?.name || "Nashik"}</span>
                                {business.contact?.phone && (
                                    <>
                                        <span>•</span>
                                        <span>📞 {business.contact.phone}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Step 1: Plan Selection */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            1. Select Promotion Plan
                        </label>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {PROMOTION_PLANS.map((p) => {
                                const isSelected = plan === p.id;
                                return (
                                    <button
                                        type="button"
                                        key={p.id}
                                        onClick={() => handlePlanSelect(p)}
                                        className={`flex flex-col text-left rounded-xl border p-3 transition ${
                                            isSelected
                                                ? "border-purple-600 bg-purple-50/60 ring-2 ring-purple-600/20"
                                                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span className="text-xs font-bold text-slate-800">{p.name}</span>
                                            <span
                                                className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                                    isSelected
                                                        ? "bg-purple-200 text-purple-800"
                                                        : "bg-slate-100 text-slate-600"
                                                }`}
                                            >
                                                {p.badge}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-[11px] text-slate-500 leading-snug">{p.desc}</p>
                                        <span className="mt-2 text-[10px] font-semibold text-purple-700">
                                            {p.id === "custom" ? "Custom Days" : `${p.days} Days Active`}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {plan === "custom" && (
                            <div className="mt-2.5 flex items-center gap-2">
                                <label className="text-xs text-slate-600 font-medium">Custom duration in days:</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="365"
                                    value={customDays}
                                    onChange={(e) => setCustomDays(Number(e.target.value) || 1)}
                                    className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold focus:border-purple-600 focus:outline-none"
                                />
                            </div>
                        )}
                    </div>

                    {/* Step 2: Promotional Headline / Special Offer */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-bold text-slate-700">
                                2. Promotional Headline / Offer
                            </label>
                            <span className="text-[10px] text-slate-400">{headline.length}/200</span>
                        </div>
                        <input
                            type="text"
                            maxLength={200}
                            value={headline}
                            onChange={(e) => setHeadline(e.target.value)}
                            placeholder="e.g., Weekend Special 20% off for highway travelers on NH-160"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-600/20"
                        />
                        <p className="mt-1 text-[11px] text-slate-400">
                            This banner text will appear on the business card and search results on GaavConnect.
                        </p>
                    </div>

                    {/* Step 3: Badge & Priority */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                3. Sponsored Badge
                            </label>
                            <input
                                type="text"
                                maxLength={50}
                                value={badge}
                                onChange={(e) => setBadge(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-purple-600 focus:outline-none"
                            />
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {BADGE_PRESETS.map((bp) => (
                                    <button
                                        type="button"
                                        key={bp}
                                        onClick={() => setBadge(bp)}
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                                            badge === bp
                                                ? "bg-purple-600 text-white"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        }`}
                                    >
                                        {bp}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs font-bold text-slate-700">
                                    Priority Ranking (1–50)
                                </label>
                                <span className="text-xs font-bold text-purple-700">{priority}</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="50"
                                value={priority}
                                onChange={(e) => setPriority(Number(e.target.value))}
                                className="w-full accent-purple-600"
                            />
                            <p className="mt-1 text-[11px] text-slate-400">
                                Higher priority puts this business at the very top of its category.
                            </p>
                        </div>
                    </div>

                    {/* Step 4: Status & CTA */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                4. Launch Status
                            </label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-purple-600 focus:outline-none"
                            >
                                <option value="active">🟢 Active Immediately (Live on website now)</option>
                                <option value="reviewing">🔵 Under Review (Draft in Promotions board)</option>
                                <option value="pending">🟡 Pending Payment / Customer confirmation</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Primary Lead CTA
                            </label>
                            <select
                                value={preferredCta}
                                onChange={(e) => setPreferredCta(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-purple-600 focus:outline-none"
                            >
                                {CTA_OPTIONS.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Step 5: Admin Notes */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            5. Internal Admin Notes (Optional)
                        </label>
                        <input
                            type="text"
                            maxLength={500}
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            placeholder="e.g., Paid ₹1,799 via GPay on 12-Oct. Follow-up after 14 days."
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-800 focus:border-purple-600 focus:outline-none"
                        />
                    </div>

                    {/* Live Duration Summary Box */}
                    <div className="flex items-center justify-between rounded-xl bg-purple-50/70 border border-purple-100 p-3 text-xs text-purple-900">
                        <div className="flex items-center gap-2">
                            <span>📅</span>
                            <div>
                                <span className="font-semibold">Schedule:</span>{" "}
                                <span>Starts today · Runs for <strong>{effectiveDays} days</strong> until <strong>{previewEndDate}</strong></span>
                            </div>
                        </div>
                        <span className="rounded-full bg-purple-200/80 px-2.5 py-0.5 text-[10px] font-bold text-purple-800">
                            {status === "active" ? "Goes Live Instantly" : "Draft Mode"}
                        </span>
                    </div>
                </form>

                {/* Modal Footer */}
                <footer className="flex items-center justify-end gap-2.5 border-t border-slate-100 px-6 py-4 bg-slate-50/60 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-purple-500/20 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50"
                    >
                        {submitting ? (
                            <>
                                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                <span>Launching…</span>
                            </>
                        ) : (
                            <>
                                <span>🚀</span>
                                <span>Launch &amp; Sync to Promote Board</span>
                            </>
                        )}
                    </button>
                </footer>
            </div>
        </div>
    );
}
