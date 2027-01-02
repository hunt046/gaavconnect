"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Crown, CheckCircle2, X, Loader2, ShieldCheck } from "lucide-react";

const PRO_STORAGE_KEY = "gc_tool_pro_token_v1";
const PRO_SESSION_VERIFIED_KEY = "gc_tool_pro_verified_v1";
const QUOTA_DAY_CACHE_KEY = "gc_tool_quota_day_v1";
const FREE_LIMIT = 1;

function getClientDateKey() {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function hasValidLocalTokenFormat(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const expMs = Number(parts[1]);
  return Boolean(parts[0]) && Number.isFinite(expMs) && expMs > Date.now();
}

function readDailyCache() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(QUOTA_DAY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.dateKey === getClientDateKey()) {
      return parsed;
    }
    window.localStorage.removeItem(QUOTA_DAY_CACHE_KEY);
  } catch {}
  return null;
}

function writeDailyCache(used, limitReached) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      QUOTA_DAY_CACHE_KEY,
      JSON.stringify({
        dateKey: getClientDateKey(),
        used,
        limitReached: Boolean(limitReached),
      })
    );
  } catch {}
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function useToolProGate() {
  const [isPro, setIsPro] = useState(false);
  const [remaining, setRemaining] = useState(FREE_LIMIT);
  const [limit] = useState(FREE_LIMIT);
  const [showModal, setShowModal] = useState(false);
  const [modalReason, setModalReason] = useState("limit_reached"); // "limit_reached" | "upgrade"
  const checkingRef = useRef(false);

  // Zero-network mount initialization: only checks localStorage token & daily cache
  // Never calls Vercel /api/tools/quota on passive page loads
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedToken = window.localStorage.getItem(PRO_STORAGE_KEY) || "";
      if (hasValidLocalTokenFormat(savedToken)) {
        setIsPro(true);
        setRemaining(999);
        return;
      } else if (savedToken) {
        window.localStorage.removeItem(PRO_STORAGE_KEY);
        window.sessionStorage.removeItem(PRO_SESSION_VERIFIED_KEY);
      }

      const cachedDay = readDailyCache();
      if (cachedDay) {
        const rem = Math.max(0, FREE_LIMIT - Number(cachedDay.used || 0));
        setRemaining(rem);
      }
    } catch {}
  }, []);

  const openUpgradeModal = useCallback(() => {
    setModalReason("upgrade");
    setShowModal(true);
  }, []);

  const checkAndConsumeQuota = useCallback(async () => {
    if (checkingRef.current) return false;
    checkingRef.current = true;
    try {
      const savedToken =
        typeof window !== "undefined" ? window.localStorage.getItem(PRO_STORAGE_KEY) || "" : "";

      // If this Pro token was already verified server-side in this browser session, skip extra Vercel invocation
      if (
        typeof window !== "undefined" &&
        hasValidLocalTokenFormat(savedToken) &&
        window.sessionStorage.getItem(PRO_SESSION_VERIFIED_KEY) === savedToken
      ) {
        setIsPro(true);
        setRemaining(999);
        return true;
      }

      // If local cache already knows this browser hit the daily limit today, open modal in 0ms without a Vercel call
      if (!savedToken) {
        const cachedDay = readDailyCache();
        if (cachedDay?.limitReached) {
          setRemaining(0);
          setModalReason("limit_reached");
          setShowModal(true);
          return false;
        }
      }

      const res = await fetch("/api/tools/quota", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(savedToken ? { "x-tool-pro-token": savedToken } : {}),
        },
      });
      const data = await res.json();

      if (data.isPro) {
        setIsPro(true);
        setRemaining(999);
        if (typeof window !== "undefined" && savedToken) {
          window.sessionStorage.setItem(PRO_SESSION_VERIFIED_KEY, savedToken);
        }
        return true;
      }

      // Server rejected saved token (expired/invalid)
      if (savedToken && typeof window !== "undefined") {
        window.localStorage.removeItem(PRO_STORAGE_KEY);
        window.sessionStorage.removeItem(PRO_SESSION_VERIFIED_KEY);
      }

      setIsPro(false);
      const nextRemaining = typeof data.remaining === "number" ? data.remaining : 0;
      const nextUsed = typeof data.used === "number" ? data.used : FREE_LIMIT - nextRemaining;
      setRemaining(nextRemaining);
      writeDailyCache(nextUsed, data.limitReached || data.allowed === false);

      if (data.limitReached || data.allowed === false) {
        setModalReason("limit_reached");
        setShowModal(true);
        return false;
      }
      return true;
    } catch {
      return true;
    } finally {
      checkingRef.current = false;
    }
  }, []);

  const handleUnlocked = useCallback((token) => {
    if (token && typeof window !== "undefined") {
      window.localStorage.setItem(PRO_STORAGE_KEY, token);
      window.sessionStorage.setItem(PRO_SESSION_VERIFIED_KEY, token);
      window.localStorage.removeItem(QUOTA_DAY_CACHE_KEY);
    }
    setIsPro(true);
    setRemaining(999);
    setShowModal(false);
  }, []);

  return {
    isPro,
    remaining,
    limit,
    showModal,
    modalReason,
    setShowModal,
    openUpgradeModal,
    checkAndConsumeQuota,
    handleUnlocked,
  };
}

export function ToolProStatusStrip({ isPro, remaining, limit = FREE_LIMIT, onUpgradeClick }) {
  if (isPro) {
    return (
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
        <Crown className="h-3.5 w-3.5 text-emerald-600" />
        <span>Tools Pro Active · Unlimited Downloads</span>
      </div>
    );
  }

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2 text-xs">
      <div className="flex items-center gap-2 text-amber-950 font-semibold">
        <Crown className="h-3.5 w-3.5 text-amber-600 shrink-0" />
        <span>
          Free Plan: <strong>{remaining} / {limit}</strong> free download{limit === 1 ? "" : "s"} left today
        </span>
      </div>
      <button
        type="button"
        onClick={onUpgradeClick}
        className="rounded-lg bg-[#10261b] px-2.5 py-1 text-[11px] font-extrabold text-[#d8ed91] hover:bg-[#193b2a] transition cursor-pointer"
      >
        Unlock Unlimited · From ₹15
      </button>
    </div>
  );
}

const PASS_PLANS = {
  day_15: {
    id: "day_15",
    priceInr: 15,
    pricePaise: 1500,
    purpose: "tools_pro_pass_1d",
    title: "Today Pass",
    durationLabel: "24 Hours Unlimited",
    badge: "QUICK USE",
    desc: "Need 2–3 files urgently today",
    rzpDesc: "Unlimited Downloads for 24 Hours (₹15)",
    ctaLabel: "Pay ₹15 & Unlock 24 Hours",
  },
  month_49: {
    id: "month_49",
    priceInr: 49,
    pricePaise: 4900,
    purpose: "tools_pro_pass_30d",
    title: "Monthly Pro Pass",
    durationLabel: "30 Days Unlimited",
    badge: "BEST VALUE · SAVE 89%",
    desc: "Just ₹1.6/day · Ideal for frequent use & CSCs",
    rzpDesc: "Unlimited Downloads for 30 Days (₹49)",
    ctaLabel: "Pay ₹49 & Unlock 30 Days Pro",
  },
};

export function ToolProPassModal({
  open,
  onClose,
  onUnlocked,
  reason = "limit_reached",
}) {
  const [mode, setMode] = useState("buy");
  const [selectedPlanId, setSelectedPlanId] = useState("month_49");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const activePlan = PASS_PLANS[selectedPlanId] || PASS_PLANS.month_49;

  const handlePay = async (e) => {
    e.preventDefault();
    setError("");
    if (!phone.trim() && !email.trim()) {
      setError("Please enter your mobile number or email.");
      return;
    }

    setLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Unable to load Razorpay checkout. Please try again.");
        setLoading(false);
        return;
      }

      const orderRes = await fetch("/api/tools/pro-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create-order",
          planId: activePlan.id,
          phone,
          email,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || "Failed to start payment.");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "GaavConnect Tools Pro",
        description: activePlan.rzpDesc,
        order_id: orderData.order_id,
        prefill: {
          contact: phone.replace(/\D/g, "").slice(-10),
          email: email.trim(),
        },
        theme: { color: "#10261b" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/tools/pro-pass", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "verify",
                planId: activePlan.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                phone,
                email,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.ok) {
              setError(verifyData.error || "Payment verification failed.");
              setLoading(false);
              return;
            }
            setLoading(false);
            onUnlocked?.(verifyData.token);
          } catch {
            setError("Verification error. Please use Restore Pass if debited.");
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            try {
              const payload = JSON.stringify({
                event: "checkout_dismissed",
                businessName: activePlan.title,
                phone,
                email,
                planCode: activePlan.purpose,
                amountPaise: orderData.amount || activePlan.pricePaise,
                razorpayOrderId: orderData.order_id,
              });
              navigator.sendBeacon?.("/api/payment-events", new Blob([payload], { type: "application/json" }));
            } catch {}
          },
        },
      });
      rzp.on?.("payment.failed", (resp) => {
        try {
          const payload = JSON.stringify({
            event: "payment_failed",
            businessName: activePlan.title,
            phone,
            email,
            planCode: activePlan.purpose,
            amountPaise: orderData.amount || activePlan.pricePaise,
            razorpayOrderId: orderData.order_id,
            razorpayPaymentId: resp?.error?.metadata?.payment_id || "",
            errorCode: resp?.error?.code || "",
            errorReason: resp?.error?.reason || "",
            errorDescription: resp?.error?.description || "Payment failed in Razorpay modal.",
          });
          navigator.sendBeacon?.("/api/payment-events", new Blob([payload], { type: "application/json" }));
        } catch {}
      });
      rzp.open();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleRestore = async (e) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim()) {
      setError("Enter your mobile number or email.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/tools/pro-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", identifier }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "No active pass found.");
        setLoading(false);
        return;
      }
      setLoading(false);
      onUnlocked?.(data.token);
    } catch {
      setError("Unable to restore pass right now.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
          <Crown className="h-3.5 w-3.5" />
          <span>
            {reason === "upgrade"
              ? "GaavConnect Tools Pro Pass"
              : `Daily Free Limit Reached (${FREE_LIMIT} / ${FREE_LIMIT})`}
          </span>
        </div>

        <h3 className="mt-3 text-xl font-black text-slate-950 leading-tight">
          Unlock Unlimited Downloads
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Pick a quick ₹15 24-hour pass or save 89% with ₹49 for 30 full days. Zero auto-debit.
        </p>

        {/* Decoy Pricing Plan Selector */}
        {mode === "buy" && (
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            {["day_15", "month_49"].map((pid) => {
              const plan = PASS_PLANS[pid];
              const isSelected = selectedPlanId === pid;
              const isBest = pid === "month_49";
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => setSelectedPlanId(pid)}
                  className={`relative rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                    isSelected
                      ? isBest
                        ? "border-emerald-700 bg-emerald-50/70 shadow-sm"
                        : "border-slate-900 bg-slate-50 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                      isBest
                        ? "bg-emerald-700 text-[#d8ed91]"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {plan.badge}
                  </span>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <span className="text-xl font-black text-slate-950">₹{plan.priceInr}</span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      / {pid === "day_15" ? "24 hrs" : "30 days"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5">{plan.title}</div>
                  <div className="text-[10px] leading-snug text-slate-500 mt-0.5">{plan.desc}</div>
                </button>
              );
            })}
          </div>
        )}

        <ul className="mt-3 space-y-1 text-[11px] text-slate-700">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>Unlimited ID Card, Passport Photo, PDF &amp; Resizer downloads</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>Works across all devices via Mobile / Email restore</span>
          </li>
        </ul>

        <div className="mt-3.5 flex gap-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("buy");
              setError("");
            }}
            className={`flex-1 rounded-lg py-2 transition cursor-pointer ${
              mode === "buy" ? "bg-white text-slate-950 shadow-2xs" : "text-slate-600"
            }`}
          >
            Buy ₹{activePlan.priceInr} Pass
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("restore");
              setError("");
            }}
            className={`flex-1 rounded-lg py-2 transition cursor-pointer ${
              mode === "restore" ? "bg-white text-slate-950 shadow-2xs" : "text-slate-600"
            }`}
          >
            Already Paid? Restore
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {mode === "buy" ? (
          <form onSubmit={handlePay} className="mt-4 space-y-3">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile / WhatsApp Number (e.g. 9876543210)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optional, for backup restore)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#10261b] text-sm font-black text-white shadow-md hover:bg-[#193b2a] disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-[#d8ed91]" />}
              <span>{loading ? "Opening Razorpay..." : activePlan.ctaLabel}</span>
            </button>
            <p className="text-center text-[11px] font-medium text-slate-500">
              🔒 Instant UPI (PhonePe, GPay, Paytm) · Zero Auto-Debit · {activePlan.durationLabel}
            </p>
          </form>
        ) : (
          <form onSubmit={handleRestore} className="mt-4 space-y-3">
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter Mobile Number or Email used to pay"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-black text-white shadow-md hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? "Checking..." : "Restore My Pro Pass"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
