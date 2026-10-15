"use client";

import { useState } from "react";

const PLAN_PRESETS = [
    "Founding Member (1 Year)",
    "Standard Annual (1 Year)",
    "6 Months Starter",
    "2 Years VIP Growth",
    "Lifetime Listing",
];

const AMOUNT_PRESETS = [500, 1000, 1500, 2000, 3000, 5000];

const PAYMENT_METHODS = [
    "UPI / PhonePe / GPay",
    "Cash in Person",
    "Bank Transfer / IMPS",
    "Cheque",
    "Other",
];

export default function PaymentModal({ business, isOpen, onClose, onSuccess }) {
    if (!isOpen || !business) return null;

    const currentMembership = business.membership || {};
    const [status, setStatus] = useState(currentMembership.status === "paid" ? "paid" : "paid"); // Default to paid when opening modal
    const [amount, setAmount] = useState(currentMembership.amount || 1000);
    const [plan, setPlan] = useState(currentMembership.plan || "Founding Member (1 Year)");
    const [paymentMethod, setPaymentMethod] = useState(currentMembership.paymentMethod || "UPI / PhonePe / GPay");
    const [notes, setNotes] = useState(currentMembership.notes || "");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const res = await fetch(`/api/admin/businesses/${business._id}/membership`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status,
                    amount: status === "paid" ? Number(amount) || 0 : 0,
                    plan,
                    paymentMethod,
                    notes,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || data.error?.message || "Failed to update payment status.");
            }

            if (onSuccess) {
                onSuccess(data.business || data.data?.business || business);
            }
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="relative w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden bg-white rounded-2xl shadow-2xl border border-slate-100">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 bg-linear-to-r from-emerald-50/70 to-teal-50/40 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold text-lg shadow-sm shrink-0">
                            ₹
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-base font-bold text-slate-900">
                                {status === "paid" ? "Mark as Paid Member" : "Update Payment Status"}
                            </h3>
                            <p className="text-xs text-slate-500 truncate max-w-64 sm:max-w-72">
                                {business.name}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-white/80 transition"
                    >
                        ✕
                    </button>
                </div>

                {/* Modal Body */}
                <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto">
                    {error && (
                        <div className="p-3 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
                            {error}
                        </div>
                    )}

                    {/* Status Toggle */}
                    <div>
                        <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                            Membership Status
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setStatus("paid")}
                                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                                    status === "paid"
                                        ? "border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-400/30"
                                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                Paid Member (सशुल्क)
                            </button>
                            <button
                                type="button"
                                onClick={() => setStatus("unpaid")}
                                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                                    status === "unpaid"
                                        ? "border-rose-400 bg-rose-50 text-rose-800 ring-2 ring-rose-400/30"
                                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                                <span className="w-2 h-2 rounded-full bg-rose-400" />
                                Unpaid / Free (अशुल्क)
                            </button>
                        </div>
                    </div>

                    {status === "paid" && (
                        <>
                            {/* Paid Amount */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Paid Amount (जमा रक्कम ₹)
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 font-bold text-sm">
                                        ₹
                                    </span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="50"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                        placeholder="1000"
                                        required
                                    />
                                </div>

                                {/* Preset Amount Chips */}
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                    {AMOUNT_PRESETS.map((amt) => (
                                        <button
                                            key={amt}
                                            type="button"
                                            onClick={() => setAmount(amt)}
                                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition ${
                                                Number(amount) === amt
                                                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                                                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                                            }`}
                                        >
                                            ₹{amt}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Plan Selection */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Membership Plan
                                </label>
                                <select
                                    value={plan}
                                    onChange={(e) => setPlan(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    {PLAN_PRESETS.map((p) => (
                                        <option key={p} value={p}>
                                            {p}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Payment Method */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Payment Method (पेमेंट मार्ग)
                                </label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    {PAYMENT_METHODS.map((m) => (
                                        <option key={m} value={m}>
                                            {m}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Internal Notes (टीप / UTR / Reference)
                                </label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={2}
                                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="e.g. Paid in cash at Ghoti shop or GPay UTR: 432109..."
                                />
                            </div>
                        </>
                    )}

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 shadow-sm transition disabled:opacity-50"
                        >
                            {submitting ? "Saving..." : status === "paid" ? "Confirm Paid Member ✓" : "Update Status"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
