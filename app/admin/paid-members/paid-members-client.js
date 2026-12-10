"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import PaymentModal from "../businesses/payment-modal";
import PageHeader from "../components/page-header";

function cleanPhone(raw) {
    if (!raw) return "";
    let digits = String(raw).replace(/\D/g, "");
    if (digits.length === 10) return "91" + digits;
    if (digits.length === 11 && digits.startsWith("0")) return "91" + digits.slice(1);
    if (digits.length === 12 && digits.startsWith("91")) return digits;
    return digits;
}

export default function PaidMembersClient({ user }) {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalPaid: 0,
        targetGoal: 100,
        progressPercentage: 0,
        remainingToGoal: 100,
        averageRevenue: 0,
        totalBusinesses: 0,
        unpaidBusinesses: 0,
    });
    const [items, setItems] = useState([]);
    const [unpaidEligible, setUnpaidEligible] = useState([]);
    const [unpaidCheckoutLeads, setUnpaidCheckoutLeads] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedLocation, setSelectedLocation] = useState("");
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    // Modals
    const [activeBusinessForPayment, setActiveBusinessForPayment] = useState(null);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [selectedUnpaidId, setSelectedUnpaidId] = useState("");
    const [pickerSearch, setPickerSearch] = useState("");

    const loadData = async () => {
        setLoading(true);
        setError("");
        try {
            const params = new URLSearchParams();
            if (search.trim()) params.set("q", search.trim());
            if (selectedLocation) params.set("location", selectedLocation);

            const res = await fetch(`/api/admin/paid-members?${params.toString()}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || data.error?.message || "Failed to load paid members.");

            const payload = data.data || data;
            setStats(payload.stats || {});
            setItems(payload.items || []);
            setUnpaidEligible(payload.unpaidEligible || []);
            setUnpaidCheckoutLeads(payload.unpaidCheckoutLeads || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            loadData();
        }, 250);
        return () => clearTimeout(timer);
    }, [search, selectedLocation]);

    // Locations list for filter
    const locationsList = useMemo(() => {
        const set = new Map();
        items.forEach((item) => {
            if (item.location?._id && item.location?.name) {
                set.set(item.location._id, item.location.name);
            }
        });
        return Array.from(set.entries());
    }, [items]);

    // Filter unpaid businesses for Add Modal
    const filteredUnpaid = useMemo(() => {
        if (!pickerSearch.trim()) return unpaidEligible.slice(0, 30);
        const q = pickerSearch.toLowerCase();
        return unpaidEligible.filter(
            (b) =>
                b.name.toLowerCase().includes(q) ||
                (b.contact?.phone && b.contact.phone.includes(q)) ||
                (b.location?.name && b.location.name.toLowerCase().includes(q))
        );
    }, [unpaidEligible, pickerSearch]);

    // WhatsApp Message Generators
    const generateWeeklyReportUrl = (biz) => {
        const phone = cleanPhone(biz.contact?.phone);
        const name = biz.name;
        const link = `https://www.gaavconnect.in/businesses/${biz.slug}`;
        const text = `नमस्कार ${name} टीम! 🌟\n\nGaavConnect (गाव कनेक्ट) वर आपले प्रोफाइल चालू आहे. या आठवड्यात आपल्या प्रोफाइलला परिसरातील अनेक ग्राहकांनी भेट दिली आहे.\n\n🔗 आपले अधिकृत लाइव्ह प्रोफाइल बघा: ${link}\n\nग्राहकांना थेट कॉल आणि व्हॉट्सअॅपवर कनेक्ट करण्यासाठी आपले प्रोफाइल पूर्णपणे सक्रिय आहे. काही नवीन फोटो किंवा माहिती अपडेट करायची असल्यास आम्हाला सांगा.\n\n— टीम गाव कनेक्ट (GaavConnect.in)`;
        return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    };

    const generateThankYouUrl = (biz) => {
        const phone = cleanPhone(biz.contact?.phone);
        const name = biz.name;
        const amount = biz.membership?.amount || 0;
        const plan = biz.membership?.plan || "Founding Member";
        const link = `https://www.gaavconnect.in/businesses/${biz.slug}`;
        const text = `नमस्कार ${name}! 💐\n\nगाव कनेक्टच्या 'पहिले १०० संस्थापक व्यापारी क्लब' (Founding 100 Merchants) मध्ये आपले सहर्ष स्वागत!\n\n✅ अधिकृत व्हेरिफाइड बॅज: सक्रिय\n💰 सभासदत्व फी: ₹${amount} (${plan})\n🔗 आपले डिजिटल प्रोफाइल: ${link}\n\nआपल्या व्यवसायाला Google आणि स्थानिक ग्राहकांपर्यंत पोहोचवण्यासाठी आम्ही कटिबद्ध आहोत. धन्यवाद!\n\n— टीम गाव कनेक्ट`;
        return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    };

    const generateStatusStoryUrl = (biz) => {
        const phone = cleanPhone(biz.contact?.phone);
        const name = biz.name;
        const link = `https://www.gaavconnect.in/businesses/${biz.slug}`;
        const text = `दादा, तुमच्या WhatsApp स्टेटस आणि Instagram स्टोरीवर ठेवण्यासाठी हा मॅसेज वापरा:\n\n"आमचे दुकान ${name} आता GaavConnect वर अधिकृतरीत्या व्हेरिफाइड झाले आहे! 🏆\nआमचे सर्व प्रॉडक्ट्स, सेवा आणि थेट संपर्क करण्यासाठी खालील लिंकवर क्लिक करा:\n👉 ${link}"`;
        return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    };

    const openEditPayment = (biz) => {
        setActiveBusinessForPayment(biz);
        setPaymentModalOpen(true);
    };

    const handleSelectForAdd = () => {
        const target = unpaidEligible.find((b) => b._id === selectedUnpaidId);
        if (target) {
            setAddModalOpen(false);
            setActiveBusinessForPayment(target);
            setPaymentModalOpen(true);
        }
    };

    return (
        <main className="p-4 sm:p-6 lg:p-8 space-y-6">
            <PageHeader
                eyebrow="Revenue & Merchants"
                title="Paid Members (सशुल्क व्यापारी)"
                description="Manage paid business listings, track total revenue, monitor progress toward your 100-member goal, and send 1-click WhatsApp updates."
                action={
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedUnpaidId("");
                            setPickerSearch("");
                            setAddModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                    >
                        <span>+ Add Paid Member</span>
                    </button>
                }
            />

            {/* Notification alert */}
            {notice && (
                <div className="flex items-center justify-between p-3.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <span>{notice}</span>
                    <button type="button" onClick={() => setNotice("")} className="text-emerald-600 hover:text-emerald-900">
                        ✕
                    </button>
                </div>
            )}
            {error && (
                <div className="p-3.5 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl">
                    {error}
                </div>
            )}

            {/* Top Financial & Goal Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Total Revenue Card */}
                <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Revenue (एकूण महसूल)</span>
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-sm">₹</span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-slate-900">₹{stats.totalRevenue?.toLocaleString("en-IN") || 0}</span>
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Collected</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                        Avg: <span className="font-semibold text-slate-700">₹{stats.averageRevenue || 0}</span> per paid business
                    </p>
                </div>

                {/* 2. 100-Member Goal Progress Card */}
                <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Goal: 100 Paid Members</span>
                        <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                            {stats.totalPaid} / {stats.targetGoal}
                        </span>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between">
                        <span className="text-3xl font-extrabold text-slate-900">{stats.progressPercentage}%</span>
                        <span className="text-xs font-medium text-slate-500">{stats.remainingToGoal} spots left</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="mt-3 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-linear-to-r from-emerald-500 to-teal-500 transition-all duration-500 rounded-full"
                            style={{ width: `${Math.max(stats.progressPercentage, 3)}%` }}
                        />
                    </div>
                </div>

                {/* 3. Conversion Opportunity */}
                <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Directory Opportunity</span>
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Pipeline</span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-slate-900">{stats.unpaidBusinesses}</span>
                        <span className="text-xs text-slate-500">unpaid listings</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                        Total {stats.totalBusinesses} shops listed ·{" "}
                        <Link href="/admin/submissions?paymentStatus=unpaid" className="font-bold text-amber-700 hover:underline">
                            {stats.unpaidCheckoutCount || 0} unpaid checkout leads ↗
                        </Link>
                    </p>
                </div>

                {/* 4. Fast Action Tip */}
                <div className="p-5 bg-linear-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">WhatsApp ROI Tip</span>
                    <h4 className="mt-1 text-sm font-bold">Keep Paid Owners Happy</h4>
                    <p className="mt-1 text-xs text-emerald-100 leading-relaxed">
                        Send the 1-click weekly WhatsApp report every Monday. Seeing real views stops churn and gets referrals!
                    </p>
                </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 text-xs">🔍</span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search paid business by name, phone, or location..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                </div>

                {locationsList.length > 0 && (
                    <select
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                        <option value="">All Locations</option>
                        {locationsList.map(([id, name]) => (
                            <option key={id} value={id}>
                                {name}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Paid Members List Table & Mobile Cards */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">
                            Active Paid Members ({items.length})
                        </h3>
                        <p className="text-xs text-slate-400">
                            Businesses with verified paid membership on GaavConnect
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-xs text-slate-400">Loading paid members...</div>
                ) : items.length === 0 ? (
                    <div className="p-12 text-center space-y-3">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 text-xl font-bold">
                            ₹
                        </div>
                        <h4 className="text-sm font-bold text-slate-700">No Paid Members Found</h4>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            {search
                                ? "No paid businesses match your search. Try a different query."
                                : "You haven't marked any businesses as paid yet. Click '+ Add Paid Member' above to record your first 5 payments!"}
                        </p>
                        <button
                            type="button"
                            onClick={() => setAddModalOpen(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 shadow-sm"
                        >
                            + Mark First Paid Business
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Mobile Cards (sm screens) */}
                        <div className="divide-y divide-slate-100 md:hidden">
                            {items.map((biz) => {
                                const hasPhone = Boolean(biz.contact?.phone);
                                return (
                                    <div key={biz._id} className="p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                {biz.logo?.url ? (
                                                    <img src={biz.logo.url} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0" />
                                                ) : (
                                                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs shrink-0">
                                                        ₹
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <h4 className="text-xs font-bold text-slate-900 truncate">{biz.name}</h4>
                                                    <p className="text-[11px] text-slate-500 truncate">
                                                        {biz.location?.name || "Nashik"} • {biz.category?.name || "Business"}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-black text-emerald-800 bg-emerald-50 rounded-xl ring-1 ring-emerald-200 whitespace-nowrap shrink-0">
                                                <span>₹{biz.membership?.amount || 0}</span>
                                                <span className="text-[9px] font-bold text-emerald-600 uppercase">PAID ✓</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                            <span className="bg-slate-100 px-2 py-0.5 rounded-md font-medium text-slate-700 whitespace-nowrap">
                                                📋 {biz.membership?.plan || "Founding Member"}
                                            </span>
                                            {biz.contact?.phone && (
                                                <a
                                                    href={`tel:${biz.contact.phone}`}
                                                    className="font-semibold text-slate-700 hover:text-emerald-600 transition whitespace-nowrap"
                                                >
                                                    📞 {biz.contact.phone}
                                                </a>
                                            )}
                                        </div>

                                        {/* 1-Click WhatsApp Marketing Actions - 3 Responsive Buttons */}
                                        <div className="pt-2 border-t border-slate-100">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">WhatsApp 1-Click Marketing</p>
                                            {hasPhone ? (
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    <a
                                                        href={generateWeeklyReportUrl(biz)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center justify-center gap-1 py-2 px-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold rounded-xl border border-emerald-200 transition text-center shadow-2xs whitespace-nowrap"
                                                    >
                                                        <span>📊 Report</span>
                                                    </a>
                                                    <a
                                                        href={generateThankYouUrl(biz)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center justify-center gap-1 py-2 px-1.5 bg-teal-50 text-teal-700 hover:bg-teal-100 text-[11px] font-bold rounded-xl border border-teal-200 transition text-center shadow-2xs whitespace-nowrap"
                                                    >
                                                        <span>💐 VIP Note</span>
                                                    </a>
                                                    <a
                                                        href={generateStatusStoryUrl(biz)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center justify-center gap-1 py-2 px-1.5 bg-slate-50 text-slate-700 hover:bg-slate-100 text-[11px] font-bold rounded-xl border border-slate-200 transition text-center shadow-2xs whitespace-nowrap"
                                                    >
                                                        <span>📸 Status</span>
                                                    </a>
                                                </div>
                                            ) : (
                                                <span className="block text-center text-xs text-slate-400 py-1">No phone on file</span>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between gap-2 pt-1">
                                            <a
                                                href={`/businesses/${biz.slug}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-emerald-600 hover:underline"
                                            >
                                                View Live Profile ↗
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => openEditPayment(biz)}
                                                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition"
                                            >
                                                ✏️ Edit Payment
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop Table (>= md screens) */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/80 border-b border-slate-100">
                                    <tr>
                                        <th className="whitespace-nowrap px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Business</th>
                                        <th className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Category & Loc</th>
                                        <th className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Paid Amount</th>
                                        <th className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Plan & Date</th>
                                        <th className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Owner Contact</th>
                                        <th className="whitespace-nowrap px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">WhatsApp Marketing</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {items.map((biz) => {
                                        const hasPhone = Boolean(biz.contact?.phone);
                                        return (
                                            <tr key={biz._id} className="hover:bg-slate-50/60 transition">
                                                <td className="px-5 py-4 min-w-[200px]">
                                                    <div className="flex items-center gap-3">
                                                        {biz.logo?.url ? (
                                                            <img src={biz.logo.url} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0" />
                                                        ) : (
                                                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs shrink-0">
                                                                ₹
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-800">{biz.name}</p>
                                                            <a
                                                                href={`/businesses/${biz.slug}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-[11px] font-medium text-emerald-600 hover:underline"
                                                            >
                                                                /businesses/{biz.slug} ↗
                                                            </a>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">
                                                    <div>{biz.category?.name || "Uncategorized"}</div>
                                                    <div className="text-[11px] text-slate-400 font-medium">{biz.location?.name || "Nashik"}</div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4">
                                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 rounded-xl ring-1 ring-emerald-200 whitespace-nowrap shrink-0">
                                                        <span className="text-xs font-black text-emerald-800 tabular-nums">
                                                            ₹{biz.membership?.amount || 0}
                                                        </span>
                                                        <span className="text-[10px] font-bold text-emerald-600 tracking-wide uppercase">PAID ✓</span>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">
                                                    <div className="font-semibold text-slate-800">
                                                        {biz.membership?.plan || "Founding Member"}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        {biz.membership?.paidAt
                                                            ? new Date(biz.membership.paidAt).toLocaleDateString("en-IN", {
                                                                  day: "numeric",
                                                                  month: "short",
                                                                  year: "numeric",
                                                              })
                                                            : "Recently"}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-xs">
                                                    {biz.contact?.phone ? (
                                                        <a
                                                            href={`tel:${biz.contact.phone}`}
                                                            className="font-semibold text-slate-800 hover:text-emerald-600 transition"
                                                        >
                                                            📞 {biz.contact.phone}
                                                        </a>
                                                    ) : (
                                                        <span className="text-slate-400">—</span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-4 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        {hasPhone ? (
                                                            <>
                                                                <a
                                                                    href={generateWeeklyReportUrl(biz)}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-lg border border-emerald-200 hover:bg-emerald-100 transition shadow-2xs whitespace-nowrap"
                                                                    title="Send Monday Leads Report on WhatsApp"
                                                                >
                                                                    <span>📊 Report</span>
                                                                </a>
                                                                <a
                                                                    href={generateThankYouUrl(biz)}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-teal-700 bg-teal-50 rounded-lg border border-teal-200 hover:bg-teal-100 transition shadow-2xs whitespace-nowrap"
                                                                    title="Send VIP Founding Member Thank You Note"
                                                                >
                                                                    <span>💐 VIP Note</span>
                                                                </a>
                                                                <a
                                                                    href={generateStatusStoryUrl(biz)}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition shadow-2xs whitespace-nowrap"
                                                                    title="Send WhatsApp Status Text"
                                                                >
                                                                    <span>📸 Status</span>
                                                                </a>
                                                            </>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">No phone</span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditPayment(biz)}
                                                            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
                                                            title="Edit Payment Details"
                                                        >
                                                            ✏️
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>

            {/* Unpaid / Cancelled Checkout Requests from /add-business */}
            {unpaidCheckoutLeads.length > 0 && (
                <div className="bg-white rounded-2xl border border-amber-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-amber-100 bg-amber-50/70 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h3 className="text-sm font-bold text-amber-950">
                                ⏳ Unpaid / Cancelled Checkout Requests ({stats.unpaidCheckoutCount || unpaidCheckoutLeads.length})
                            </h3>
                            <p className="text-xs text-amber-800">
                                Businesses who submitted details at /add-business but did not complete Razorpay payment yet — follow up in 1 click!
                            </p>
                        </div>
                        <Link
                            href="/admin/submissions?paymentStatus=unpaid"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700 transition"
                        >
                            Open All Unpaid Leads ↗
                        </Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {unpaidCheckoutLeads.slice(0, 8).map((lead) => {
                            const waDigits = cleanPhone(lead.whatsapp || lead.phone);
                            const priceInr = lead.amountPaise ? Math.round(lead.amountPaise / 100) : 699;
                            const waReminder = `https://wa.me/${waDigits}?text=${encodeURIComponent(
                                `नमस्कार ${lead.contactName || "Sir/Madam"}! 🙏\nGaavConnect.in वर तुमच्या "${lead.businessName}" ची माहिती सेव्ह झाली आहे, फक्त ₹${priceInr}/वर्ष पेमेंट बाकी आहे. पूर्ण करण्यासाठी सांगा — टीम गाव कनेक्ट (+91 9373545169)`
                            )}`;
                            return (
                                <div key={lead._id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-amber-50/30">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-xs font-bold text-slate-900">{lead.businessName}</span>
                                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                                {lead.paymentStatus === "failed" ? "Payment Failed" : `Unpaid ₹${priceInr}`}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                            {lead.contactName} · {lead.phone} · {lead.locationName || "Nashik"} · {lead.planLabel || "Verified Annual Listing"}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {waDigits && (
                                            <a
                                                href={waReminder}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                                            >
                                                💬 WhatsApp Follow-Up
                                            </a>
                                        )}
                                        <Link
                                            href="/admin/submissions?paymentStatus=unpaid"
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
                                        >
                                            View Request →
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Modal: Quick Add Paid Member from Unpaid List */}
            {addModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-linear-to-r from-emerald-50/70 to-teal-50/40">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">Select Business to Mark as Paid</h3>
                                <p className="text-xs text-slate-500">
                                    Pick any listed business to record their payment
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAddModalOpen(false)}
                                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <input
                                type="text"
                                value={pickerSearch}
                                onChange={(e) => setPickerSearch(e.target.value)}
                                placeholder="Search by name, phone, or location..."
                                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />

                            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                                {filteredUnpaid.length === 0 ? (
                                    <div className="p-6 text-center text-xs text-slate-400">
                                        No businesses found matching &ldquo;{pickerSearch}&rdquo;
                                    </div>
                                ) : (
                                    filteredUnpaid.map((b) => (
                                        <div
                                            key={b._id}
                                            onClick={() => setSelectedUnpaidId(b._id)}
                                            className={`p-3 text-xs flex items-center justify-between cursor-pointer transition ${
                                                selectedUnpaidId === b._id
                                                    ? "bg-emerald-50 border-l-4 border-emerald-500"
                                                    : "hover:bg-slate-50"
                                            }`}
                                        >
                                            <div>
                                                <p className="font-bold text-slate-800">{b.name}</p>
                                                <p className="text-[11px] text-slate-500">
                                                    {b.location?.name || "Nashik"} • {b.contact?.phone || "No phone"}
                                                </p>
                                            </div>
                                            {selectedUnpaidId === b._id && (
                                                <span className="text-emerald-600 font-bold text-sm">✓</span>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setAddModalOpen(false)}
                                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={!selectedUnpaidId}
                                    onClick={handleSelectForAdd}
                                    className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 shadow-sm disabled:opacity-50"
                                >
                                    Continue to Enter Amount →
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Edit / Mark Payment */}
            {paymentModalOpen && (
                <PaymentModal
                    business={activeBusinessForPayment}
                    isOpen={paymentModalOpen}
                    onClose={() => {
                        setPaymentModalOpen(false);
                        setActiveBusinessForPayment(null);
                    }}
                    onSuccess={(updatedBiz) => {
                        setNotice(`Payment updated for "${updatedBiz.name}"!`);
                        loadData();
                    }}
                />
            )}
        </main>
    );
}
