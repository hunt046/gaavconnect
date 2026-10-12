"use client";

import { useEffect, useMemo, useState } from "react";

const PROMOTION_PLANS = [
    {
        id: "starter_7",
        name: "7-Day Starter",
        days: 7,
        priority: 10,
        badge: "WEEKEND BOOST",
        desc: "Ideal for short-term promos, weekend dhabas & roadside travelers.",
    },
    {
        id: "growth_14",
        name: "14-Day Growth",
        days: 14,
        priority: 15,
        badge: "RECOMMENDED",
        desc: "High footfall across category & town with verified inquiry buttons.",
    },
    {
        id: "spotlight_30",
        name: "30-Day Prime",
        days: 30,
        priority: 25,
        badge: "MAX VISIBILITY",
        desc: "Top placement across all searches & permanent sponsored spot.",
    },
    {
        id: "custom",
        name: "Custom Duration",
        days: 14,
        priority: 15,
        badge: "FLEXIBLE",
        desc: "Set custom duration and priority rank.",
    },
];

const CTA_OPTIONS = [
    { id: "call_now", label: "Direct Phone Call" },
    { id: "whatsapp", label: "WhatsApp Inquiry" },
    { id: "details", label: "View Profile & Details" },
    { id: "directions", label: "Get Directions" },
];

export default function CreateCampaignModal({ isOpen, onClose, onSuccess }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [selectedBusiness, setSelectedBusiness] = useState(null);

    const [businessName, setBusinessName] = useState("");
    const [contactName, setContactName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [plan, setPlan] = useState("growth_14");
    const [status, setStatus] = useState("active");
    const [customDays, setCustomDays] = useState(14);
    const [headline, setHeadline] = useState("");
    const [badge, setBadge] = useState("✦ Sponsored");
    const [priority, setPriority] = useState(15);
    const [preferredCta, setPreferredCta] = useState("call_now");
    const [adminNotes, setAdminNotes] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Live business search with debounce
    useEffect(() => {
        const query = searchQuery.trim();
        if (!query || query.length < 2) {
            const resetTimer = setTimeout(() => {
                setSearchResults([]);
            }, 0);
            return () => clearTimeout(resetTimer);
        }

        const timer = setTimeout(async () => {
            setSearching(true);
            try {
                const res = await fetch(`/api/admin/businesses?q=${encodeURIComponent(query)}&limit=8`, {
                    cache: "no-store",
                });
                const data = await res.json().catch(() => null);
                if (res.ok && data?.items) {
                    setSearchResults(data.items);
                }
            } catch {
                setSearchResults([]);
            } finally {
                setSearching(false);
            }
        }, 250);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleSelectBusiness = (b) => {
        setSelectedBusiness(b);
        setBusinessName(b.name || "");
        setContactName(b.contact?.name || b.name || "");
        setPhone(b.contact?.phone || "");
        setEmail(b.contact?.email || "");
        setHeadline(b.sponsoredTagline || b.tagline || "");
        if (b.sponsoredBadge) setBadge(b.sponsoredBadge);
        if (b.sponsoredPriority && b.sponsoredPriority > 0) setPriority(b.sponsoredPriority);
        setSearchResults([]);
        setSearchQuery("");
    };

    const handleClearSelectedBusiness = () => {
        setSelectedBusiness(null);
        setBusinessName("");
        setContactName("");
        setPhone("");
        setEmail("");
        setHeadline("");
    };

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

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            if (!businessName.trim()) {
                throw new Error("Business name is required.");
            }
            if (!phone.trim()) {
                throw new Error("Contact phone number is required.");
            }

            const payload = {
                businessId: selectedBusiness?._id || undefined,
                businessName: businessName.trim(),
                contactName: contactName.trim() || businessName.trim(),
                email: email.trim() || "owner@gaavconnect.in",
                phone: phone.trim(),
                whatsapp: phone.trim(),
                plan,
                status,
                durationDays: effectiveDays,
                promotionalHeadline: headline.trim(),
                sponsoredBadge: badge.trim(),
                priority: Number(priority) || 10,
                preferredCta,
                adminNotes: adminNotes.trim(),
                targetCategory: selectedBusiness?.category?._id ? String(selectedBusiness.category._id) : (selectedBusiness?.category ? String(selectedBusiness.category) : undefined),
                targetLocation: selectedBusiness?.location?._id ? String(selectedBusiness.location._id) : (selectedBusiness?.location ? String(selectedBusiness.location) : undefined),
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
                        : "Failed to create campaign.");
                throw new Error(message);
            }

            onSuccess?.(
                status === "active"
                    ? `🎉 New Campaign launched! "${businessName}" is now active as a Sponsored Ad.`
                    : `Campaign draft created for "${businessName}".`
            );
            onClose();
        } catch (err) {
            setError(err.message || "Failed to create promotion campaign.");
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
                {/* Header */}
                <header className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                            ✦ NEW SPONSORED CAMPAIGN
                        </span>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">
                            Launch Promotion Campaign
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Link an existing business from the directory or create a direct sponsor campaign.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                        ✕
                    </button>
                </header>

                <form onSubmit={handleSubmit} className="max-h-[calc(85vh-130px)] overflow-y-auto px-6 py-5 space-y-5">
                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                            ⚠️ {error}
                        </div>
                    )}

                    {/* Step 1: Select Existing Business */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            1. Link Existing Directory Business (Recommended)
                        </label>
                        {selectedBusiness ? (
                            <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white shrink-0">
                                        ✓
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold text-blue-950">{selectedBusiness.name}</p>
                                        <p className="text-[11px] text-blue-700 truncate">
                                            {selectedBusiness.category?.name || "General"} · {selectedBusiness.location?.name || "Nashik"}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleClearSelectedBusiness}
                                    className="rounded-lg border border-blue-300 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                >
                                    Change
                                </button>
                            </div>
                        ) : (
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search business by name (e.g. Shree Swami Samartha, Dhaba...)"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                                />
                                {searching && (
                                    <div className="absolute right-3 top-3 text-xs text-slate-400">Searching…</div>
                                )}
                                {searchResults.length > 0 && (
                                    <ul className="absolute left-0 right-0 z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                                        {searchResults.map((b) => (
                                            <li key={b._id}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectBusiness(b)}
                                                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-blue-50 transition"
                                                >
                                                    <span className="font-semibold text-slate-800">{b.name}</span>
                                                    <span className="text-[11px] text-slate-400">
                                                        {b.category?.name || ""} · {b.location?.name || ""}
                                                    </span>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Business Details (Pre-filled or Manual) */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Business Name *</label>
                            <input
                                type="text"
                                required
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                            <input
                                type="text"
                                required
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Step 2: Plan Selection */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            2. Select Promotion Plan
                        </label>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {PROMOTION_PLANS.map((p) => {
                                const isSelected = plan === p.id;
                                return (
                                    <button
                                        type="button"
                                        key={p.id}
                                        onClick={() => {
                                            setPlan(p.id);
                                            if (p.id !== "custom") {
                                                setPriority(p.priority);
                                                setCustomDays(p.days);
                                            }
                                        }}
                                        className={`flex flex-col text-left rounded-xl border p-3 transition ${
                                            isSelected
                                                ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20"
                                                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span className="text-xs font-bold text-slate-800">{p.name}</span>
                                            <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                                isSelected ? "bg-blue-200 text-blue-800" : "bg-slate-100 text-slate-600"
                                            }`}>
                                                {p.badge}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-[11px] text-slate-500 leading-snug">{p.desc}</p>
                                        <span className="mt-2 text-[10px] font-semibold text-blue-700">
                                            {p.id === "custom" ? "Custom Days" : `${p.days} Days Active`}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Step 3: Promotional Headline */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            3. Promotional Offer Headline
                        </label>
                        <input
                            type="text"
                            maxLength={200}
                            value={headline}
                            onChange={(e) => setHeadline(e.target.value)}
                            placeholder="e.g., Weekend Special 20% off for highway travelers on NH-160"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                    </div>

                    {/* Step 4: Badge, Priority, Status */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Badge Text</label>
                            <input
                                type="text"
                                value={badge}
                                onChange={(e) => setBadge(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Priority Rank (1–50)</label>
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={priority}
                                onChange={(e) => setPriority(Number(e.target.value) || 10)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                            >
                                <option value="active">Active Immediately</option>
                                <option value="reviewing">Under Review</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>
                    </div>

                    {/* Step 5: Notes & Duration Summary */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Admin / Payment Notes</label>
                        <input
                            type="text"
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            placeholder="e.g. Received ₹1,800 via GPay from owner."
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-blue-50/70 border border-blue-100 p-3 text-xs text-blue-900">
                        <span>📅 Runs for <strong>{effectiveDays} days</strong> until <strong>{previewEndDate}</strong></span>
                        <span className="rounded-full bg-blue-200/80 px-2.5 py-0.5 text-[10px] font-bold text-blue-800">
                            {status === "active" ? "Goes Live Instantly" : "Draft"}
                        </span>
                    </div>
                </form>

                {/* Footer */}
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
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50"
                    >
                        {submitting ? "Creating…" : "🚀 Launch Campaign"}
                    </button>
                </footer>
            </div>
        </div>
    );
}
