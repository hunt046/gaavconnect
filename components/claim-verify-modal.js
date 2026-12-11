"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BUSINESS_PLANS, getBusinessPlan } from "@/lib/payments/plans";
import { ensureRazorpayCheckoutLoaded } from "@/lib/payments/checkout-client";

const PLANS_LIST = [BUSINESS_PLANS.verified_annual, BUSINESS_PLANS.featured_annual];

export function ClaimVerifyModal({
  open,
  onClose,
  businessId,
  businessName,
  locationName,
  initialPlanCode = "verified_annual",
  onVerifiedSuccess,
}) {
  const [selectedPlanCode, setSelectedPlanCode] = useState(initialPlanCode);
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | creating | paying | verifying | success | error
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    setSelectedPlanCode(initialPlanCode);
  }, [initialPlanCode]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === "Escape" && !["creating", "paying", "verifying"].includes(status)) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, status]);

  if (!open) return null;

  const plan = getBusinessPlan(selectedPlanCode);

  function validateFields() {
    const errs = {};
    if (contactName.trim().length < 2) {
      errs.contactName = "Enter owner or manager name (min 2 characters).";
    }
    const digits = phone.replace(/\D/g, "");
    if (!phone.trim() || digits.length < 10) {
      errs.phone = "Enter a valid 10-digit mobile / WhatsApp number.";
    }
    const emailTrimmed = email.trim();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      errs.email = "Enter a valid email address for receipt.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleStartPayment(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!validateFields()) {
      setError("Please fill the highlighted owner contact fields to continue.");
      return;
    }

    setStatus("creating");

    try {
      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          planCode: plan.code,
          amount: plan.amountPaise,
          currency: "INR",
          contactName: contactName.trim(),
          phone: phone.trim(),
          email: email.trim().toLowerCase(),
        }),
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.success || !orderData.order_id) {
        throw new Error(orderData.message || "Unable to create Razorpay order right now.");
      }

      const sdkLoaded = await ensureRazorpayCheckoutLoaded();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout. Please check your internet connection.");
      }

      const razorpayKey = orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
      if (!razorpayKey) {
        throw new Error("Razorpay public key is missing.");
      }

      setStatus("paying");

      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "GaavConnect",
        description: `Verify ${businessName} — ${plan.label}`,
        order_id: orderData.order_id,
        prefill: {
          name: contactName.trim(),
          email: email.trim().toLowerCase(),
          contact: phone.trim(),
        },
        notes: {
          flow: "business_claim",
          businessId,
          businessName,
          planCode: plan.code,
        },
        theme: { color: "#1c3d2e" },
        modal: {
          ondismiss: () => {
            setStatus("idle");
            setNotice("Payment window was closed. Click the button below whenever you are ready to complete verification.");
            fetch("/api/payment-events", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                event: "checkout_dismissed",
                businessId,
                businessName,
                contactName: contactName.trim(),
                phone: phone.trim(),
                email: email.trim().toLowerCase(),
                planCode: plan.code,
                amountPaise: plan.amountPaise,
                razorpayOrderId: orderData.order_id,
              }),
            }).catch(() => {});
          },
        },
        handler: async (paymentResponse) => {
          try {
            setStatus("verifying");
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                businessId,
                planCode: plan.code,
                amountPaise: orderData.amount,
                contactName: contactName.trim(),
                phone: phone.trim(),
                email: email.trim().toLowerCase(),
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.success || !verifyData.verified) {
              throw new Error(verifyData.message || "Payment verification failed.");
            }

            setReceipt({
              paymentId: verifyData.payment_id,
              orderId: verifyData.order_id,
              planLabel: verifyData.planLabel || plan.label,
              priceInr: verifyData.priceInr || plan.priceInr,
            });
            setStatus("success");
            if (typeof onVerifiedSuccess === "function") {
              onVerifiedSuccess(verifyData);
            }
          } catch (verifyErr) {
            setStatus("error");
            setError(verifyErr.message || "Payment verification failed.");
          }
        },
      });

      rzp.on("payment.failed", (failedResp) => {
        const failMsg =
          failedResp?.error?.description ||
          failedResp?.error?.reason ||
          "Payment failed or declined. Please try again via UPI or Card.";
        setStatus("error");
        setError(failMsg);
        fetch("/api/payment-events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "payment_failed",
            businessId,
            businessName,
            contactName: contactName.trim(),
            phone: phone.trim(),
            email: email.trim().toLowerCase(),
            planCode: plan.code,
            amountPaise: plan.amountPaise,
            razorpayOrderId: failedResp?.error?.metadata?.order_id || orderData.order_id,
            razorpayPaymentId: failedResp?.error?.metadata?.payment_id || "",
            errorCode: failedResp?.error?.code || "",
            errorReason: failedResp?.error?.reason || "",
            errorDescription: failMsg,
          }),
        }).catch(() => {});
      });

      rzp.open();
    } catch (err) {
      setStatus("error");
      setError(err.message || "Unable to open checkout. Please try again.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center bg-slate-950/65 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !["creating", "paying", "verifying"].includes(status)) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200 max-h-[92dvh] overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 backdrop-blur-xs px-5 py-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 border border-emerald-200">
              ✓ 1-Click Business Verification
            </span>
            <h3 id="claim-modal-title" className="mt-1.5 text-lg font-extrabold text-slate-900 leading-tight">
              Verify &ldquo;{businessName}&rdquo;
            </h3>
            {locationName && <p className="text-xs text-slate-500 mt-0.5">📍 {locationName} · Instant Activation</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={["creating", "paying", "verifying"].includes(status)}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {status === "success" && receipt ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white text-xl font-bold">
                ✓
              </div>
              <h4 className="text-base font-extrabold text-emerald-950">
                Verification Activated for {businessName}!
              </h4>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Your 1-year Verified Paid Membership is now active. Your Verified Partner badge and priority ranking are live immediately.
              </p>
              <div className="rounded-xl bg-white border border-emerald-200 p-3 text-left text-[11px] text-slate-700 space-y-1">
                <div><strong>Plan:</strong> {receipt.planLabel} (₹{receipt.priceInr}/yr)</div>
                <div><strong>Payment ID:</strong> <code>{receipt.paymentId}</code></div>
                <div><strong>Order ID:</strong> <code>{receipt.orderId}</code></div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-900"
              >
                View Live Verified Listing →
              </button>
            </div>
          ) : (
            <form onSubmit={handleStartPayment} noValidate className="space-y-4">
              <div className="rounded-xl bg-emerald-950 text-white p-3.5 text-xs leading-relaxed flex flex-col gap-1">
                <span className="font-extrabold text-[#d8ed91]">
                  फक्त ₹६९९/वर्ष (₹२/दिवसापेक्षा कमी) · 0% कमिशन
                </span>
                <span className="text-emerald-100/90">
                  Customers already view your page — unlock your Verified Green Badge, Google priority &amp; direct WhatsApp/call leads instantly.
                </span>
              </div>

              {/* Plan Switcher */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PLANS_LIST.map((p) => {
                  const active = selectedPlanCode === p.code;
                  return (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => setSelectedPlanCode(p.code)}
                      className={`text-left rounded-xl p-3 border-2 transition ${
                        active
                          ? "border-emerald-800 bg-emerald-50/70 shadow-xs"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900">{p.label}</span>
                        <span className="rounded-full bg-emerald-900 text-white px-2 py-0.5 text-[9px] font-bold">
                          {p.badge}
                        </span>
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-xl font-black text-emerald-900">₹{p.priceInr}</span>
                        <span className="text-[11px] text-slate-500">/ year</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">
                        {p.code === "featured_annual"
                          ? "Top rank across town & category + Featured Spotlight badge"
                          : "Verified Green Tick + direct phone/WhatsApp + Google SEO"}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Minimal Owner Confirmation Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="claim-owner-name">
                    Owner / Authorised Name *
                  </label>
                  <input
                    id="claim-owner-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value);
                      if (fieldErrors.contactName) setFieldErrors((p) => ({ ...p, contactName: "" }));
                    }}
                    placeholder="e.g. Rajesh Patil"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                      fieldErrors.contactName
                        ? "border-2 border-red-600 bg-red-50"
                        : "border-slate-300 focus:border-emerald-700"
                    }`}
                  />
                  {fieldErrors.contactName && (
                    <p className="mt-1 text-[11px] font-bold text-red-600">⚠ {fieldErrors.contactName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="claim-owner-phone">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="claim-owner-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: "" }));
                      }}
                      placeholder="+91 98XXXXXXXX"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                        fieldErrors.phone
                          ? "border-2 border-red-600 bg-red-50"
                          : "border-slate-300 focus:border-emerald-700"
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-[11px] font-bold text-red-600">⚠ {fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="claim-owner-email">
                      Email (For Receipt) *
                    </label>
                    <input
                      id="claim-owner-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                      }}
                      placeholder="owner@shop.com"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                        fieldErrors.email
                          ? "border-2 border-red-600 bg-red-50"
                          : "border-slate-300 focus:border-emerald-700"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-[11px] font-bold text-red-600">⚠ {fieldErrors.email}</p>
                    )}
                  </div>
                </div>
              </div>

              {notice && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
                  ⏳ {notice}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={["creating", "paying", "verifying"].includes(status)}
                className="w-full rounded-xl bg-[#1c3d2e] hover:bg-[#142d21] text-white font-extrabold py-3.5 px-4 text-sm shadow-sm transition disabled:opacity-50"
              >
                {status === "creating"
                  ? "Creating Secure Order…"
                  : status === "paying"
                  ? "Complete Payment in Razorpay Window…"
                  : status === "verifying"
                  ? "Verifying Payment & Activating Badge…"
                  : `Pay ₹${plan.priceInr} & Verify Instantly ↗`}
              </button>

              <p className="text-[11px] text-center text-slate-500 leading-relaxed">
                Secured by Razorpay (UPI, GPay, PhonePe, Cards). Covered by our{" "}
                <Link href="/refund-policy" className="underline text-emerald-800 font-semibold">
                  Refund Policy
                </Link>
                . Need help?{" "}
                <a
                  href={`https://wa.me/919373545169?text=${encodeURIComponent(
                    `नमस्कार! मला गाव कनेक्टवर माझा बिझनेस "${businessName}" Verified करायचा आहे (₹${plan.priceInr}/वर्ष). कृपया मदत करा.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-emerald-800 font-semibold"
                >
                  WhatsApp Helpline
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function ClaimVerifyBusinessCard({ businessName, locationName, viewsCount = 0, onOpenModal }) {
  return (
    <div className="rounded-2xl border-2 border-[#1c3d2e]/20 bg-gradient-to-br from-[#1c3d2e] via-[#214736] to-[#153124] p-5 text-white shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d8ed91]/20 border border-[#d8ed91]/35 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#d8ed91]">
          🏢 Business Owner?
        </span>
        <span className="text-[11px] font-bold text-emerald-100/90">Under ₹2 / day</span>
      </div>

      <h4 className="mt-3 text-base font-extrabold text-white leading-snug">
        Verify &ldquo;{businessName}&rdquo; &amp; Get Direct Leads
      </h4>

      {viewsCount > 0 && (
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#d8ed91]">
          <span>🔥</span>
          <span>{viewsCount.toLocaleString("en-IN")} people already viewed this page</span>
        </div>
      )}

      <p className="mt-2.5 text-xs text-emerald-100/85 leading-relaxed">
        फक्त <strong className="text-white">₹699/वर्ष</strong> — तुमचे प्रोफाइल Verified करा आणि थेट कॉल व WhatsApp ग्राहक मिळवा (0% कमिशन).
      </p>

      <ul className="mt-3 space-y-1.5 text-xs text-emerald-50/95">
        <li className="flex items-center gap-2">
          <span className="text-[#d8ed91] font-bold">✓</span>
          <span>Official Verified Green Badge + Google Priority</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="text-[#d8ed91] font-bold">✓</span>
          <span>Direct Call &amp; WhatsApp Button (Zero Commission)</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="text-[#d8ed91] font-bold">✓</span>
          <span>Optional Top Featured Rank (₹1,499/yr)</span>
        </li>
      </ul>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => onOpenModal("verified_annual")}
          className="w-full rounded-xl bg-[#d8ed91] hover:bg-[#cbe476] px-4 py-3 text-xs sm:text-sm font-black text-[#1c3d2e] shadow-sm transition cursor-pointer"
        >
          ✓ Claim &amp; Verify Now (₹699/yr) ↗
        </button>
        <a
          href={`https://wa.me/919373545169?text=${encodeURIComponent(
            `नमस्कार! मला गाव कनेक्टवर "${businessName}"${locationName ? ` (${locationName})` : ""} हा बिझनेस Verify करायचा आहे.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full text-center rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-2 text-[11px] font-bold text-white transition"
        >
          💬 Have Questions? Chat on WhatsApp
        </a>
      </div>
    </div>
  );
}
