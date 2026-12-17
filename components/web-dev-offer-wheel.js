"use client";

import { useState, useEffect, useRef } from "react";
import { Gift, X, Sparkles, MessageSquare, Phone, CheckCircle2, Loader2 } from "lucide-react";

const WHATSAPP_NUMBER = "919373545169";
const PHONE_1 = "+919373545169";
const STORAGE_KEY = "gc_webdev_wheel_claimed_v1";

const SLICES = [
  { label: "₹1,500 OFF", full: "₹1,500 OFF Website Build", color: "#07120c", text: "#d8ed91" },
  { label: "Free .in Domain", full: "Free 1-Year .in Domain", color: "#14532d", text: "#ffffff" },
  { label: "₹2,500 OFF", full: "₹2,500 OFF Portal / App", color: "#d8ed91", text: "#07120c" },
  { label: "Free AI SEO", full: "Free Google + AI SEO Setup", color: "#0f2e1f", text: "#ffffff" },
  { label: "72-Hr Demo", full: "Free 72-Hr Live Demo", color: "#10b981", text: "#052e16" },
];

const PACKAGE_OPTIONS = [
  { id: "business", label: "Business Website (₹14,999+)", service: "Website Development" },
  { id: "ecommerce", label: "Booking / E-Commerce Store (₹24,999)", service: "E-commerce Development" },
  { id: "realestate", label: "Real Estate / Plot Portal (₹29,999)", service: "Website Development" },
  { id: "mobile", label: "Mobile / SaaS App (₹55,000+)", service: "Mobile Application Development" },
  { id: "custom", label: "Custom Budget / Flexible Scope", service: "Custom Budget" },
];

export default function WebDevOfferWheel() {
  const audioCtxRef = useRef(null);

  const getAudioContext = () => {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  };

  const playSpinTicks = (ctx) => {
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // 24 ticks with easing slowdown over ~3.8s matching CSS cubic-bezier
      const totalTicks = 24;
      for (let i = 0; i < totalTicks; i++) {
        const progress = i / (totalTicks - 1);
        const offset = Math.pow(progress, 1.85) * 3.85;
        const t = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(680 - progress * 220, t);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.04);
      }
    } catch {
      // Ignore Web Audio errors
    }
  };

  const playWinSound = (ctx) => {
    if (!ctx) return;
    try {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      // Bright celebratory fanfare chord arpeggio (C5 -> E5 -> G5 -> C6)
      const notes = [
        { freq: 523.25, delay: 0, dur: 0.28 },
        { freq: 659.25, delay: 0.09, dur: 0.28 },
        { freq: 783.99, delay: 0.18, dur: 0.32 },
        { freq: 1046.5, delay: 0.28, dur: 0.75 },
      ];
      notes.forEach(({ freq, delay, dur }) => {
        const t = now + delay;
        const osc = ctx.createOscillator();
        const harmonic = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        harmonic.type = "sine";
        harmonic.frequency.setValueAtTime(freq * 2, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

        osc.connect(gain);
        harmonic.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        harmonic.start(t);
        osc.stop(t + dur + 0.02);
        harmonic.stop(t + dur + 0.02);
      });
    } catch {
      // Ignore Web Audio errors
    }
  };
  const [open, setOpen] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedPackageId, setSelectedPackageId] = useState("business");
  const selectedPackage =
    PACKAGE_OPTIONS.find((opt) => opt.id === selectedPackageId) || PACKAGE_OPTIONS[0];
  const service = selectedPackage.service;
  const [customBudget, setCustomBudget] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [wonPrize, setWonPrize] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setClaimed(true);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const timer = setTimeout(() => {
      setOpen(true);
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit mobile / WhatsApp number.");
      return;
    }

    const audioCtx = getAudioContext();
    setSubmitting(true);
    try {
      const res = await fetch("/api/web-dev-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: digits,
          service: selectedPackage.service,
          packageLabel: selectedPackage.label,
          customBudget: customBudget.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to submit request. Please try again.");
        setSubmitting(false);
        return;
      }

      if (typeof window !== "undefined" && typeof window.gtag === "function") {
        window.gtag("event", "conversion", {
          send_to: "AW-18636721336/mtiyCPWj184dELiZ17ZF",
          value: 1.0,
          currency: "INR",
        });
      }

      const idx = Number(data.prizeIndex || 0) % SLICES.length;
      setSubmitting(false);
      setWonPrize(data.prize || { label: SLICES[idx].full, code: "STUDIO" });
      setClaimed(true);
      playWinSound(audioCtx);
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  const whatsappBudgetText = customBudget.trim()
    ? `Custom Budget (${customBudget.trim()})`
    : selectedPackage.label;

  const whatsappUrl = wonPrize
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hi Om! I requested a project quote on GaavConnect Studio (Launch Bonus: *${wonPrize.label}*, Code: ${wonPrize.code}).\nName: ${name}\nPhone: ${phone}\nPackage / Budget: ${whatsappBudgetText}`
      )}`
    : `https://wa.me/${WHATSAPP_NUMBER}`;

  return (
    <>
      {/* Floating Trigger Pill (shown when modal is closed & not yet claimed) */}
      {!open && !claimed && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-16 lg:bottom-6 left-4 z-40 inline-flex items-center gap-2 rounded-full border border-[#d8ed91]/40 bg-[#07120c] px-4 py-2.5 text-xs font-extrabold text-[#d8ed91] shadow-2xl transition hover:scale-105 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>Get Project Quote (₹14,999+)</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Get Website & App Project Quote"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-emerald-900/40 bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close quote modal"
              className="absolute right-4 top-4 z-10 rounded-full bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left: High-Trust Value Panel */}
              <div className="md:col-span-5 flex flex-col justify-between bg-[#07120c] p-6 text-white relative overflow-hidden">
                <div>
                  <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#d8ed91]">
                    <Sparkles className="h-3 w-3" />
                    <span>GaavConnect Studio</span>
                  </div>

                  <h3 className="text-lg font-extrabold leading-snug text-white">
                    Fixed-Price Websites &amp; Apps Built to Bring Clients
                  </h3>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    Transparent packages starting at <strong className="text-[#d8ed91]">₹14,999</strong> with zero hidden agency retainers.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91] mt-0.5" />
                      <span>72-Hour Live Preview before final payment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91] mt-0.5" />
                      <span>WhatsApp &amp; Google SEO lead capture built in</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91] mt-0.5" />
                      <span>Direct work with Lead Architect Om Shinde</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-950/50 p-3 text-[11px] text-slate-200">
                  <span className="font-bold text-[#d8ed91]">Launch Bonus Included:</span> Submit your project scope to unlock ₹1,500–₹2,500 OFF or Free 1-Yr .in Domain.
                </div>
              </div>

              {/* Right: High-Intent Quote Form */}
              <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
                {!wonPrize ? (
                  <>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 leading-tight">
                      Get Instant Website / App Quote
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600">
                      For business owners ready to launch (projects start at ₹14,999). Get your estimate &amp; launch bonus on WhatsApp.
                    </p>

                    {error && (
                      <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleQuoteSubmit} className="mt-4 space-y-3 text-xs">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Full Name *"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                      />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-Digit Business WhatsApp Number *"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                      />
                      <select
                        value={selectedPackageId}
                        onChange={(e) => setSelectedPackageId(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                      >
                        {PACKAGE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {service === "Custom Budget" && (
                        <input
                          type="text"
                          value={customBudget}
                          onChange={(e) => setCustomBudget(e.target.value)}
                          placeholder="Enter your budget (e.g. ₹12,000 or ₹1,00,000)"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-700 focus:bg-white focus:outline-none"
                        />
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#07120c] text-sm font-extrabold text-[#d8ed91] shadow-lg transition hover:bg-[#10261b] disabled:opacity-60 cursor-pointer"
                      >
                        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        <span>
                          {submitting
                            ? "Submitting Request..."
                            : "Get Project Quote & Bonus →"}
                        </span>
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="space-y-4 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      <span>Quote Request Received, {name}!</span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-950">
                      Unlocked: <span className="text-emerald-700">{wonPrize.label}</span>
                    </h2>
                    <div className="rounded-xl border border-dashed border-emerald-400 bg-emerald-50/70 p-3 text-xs text-slate-700">
                      Bonus Code: <strong className="font-mono text-emerald-950">{wonPrize.code}</strong> · Package: <strong>{whatsappBudgetText}</strong>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-black text-[#052e16] shadow-md hover:brightness-105"
                        style={{ textDecoration: "none" }}
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>Send on WhatsApp</span>
                      </a>
                      <a
                        href={`tel:${PHONE_1}`}
                        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#07120c] px-4 text-sm font-bold text-[#d8ed91]"
                        style={{ textDecoration: "none" }}
                      >
                        <Phone className="h-4 w-4" />
                        <span>Call Om Now</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
