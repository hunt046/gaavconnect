"use client";

import { useMemo, useState } from "react";
import { Calculator, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";

const UNIT_TO_GUNTHA = {
  guntha: 1,
  acre: 40,
  sqft: 1 / 1089,
  hectare: 98.84215,
};

const BELT_PRESETS = [
  {
    id: "walvihir",
    label: "Walvihir / Vaitarna Dam-View (₹2,80,000 / Guntha)",
    ratePerGuntha: 280000,
    note: "Verified live listing benchmark (6 Acres Dam-View parcel · NA Plotting / Resort)",
  },
  {
    id: "vaitarna_acre",
    label: "Vaitarna Dam-Front Acreage (₹45 Lakh / Acre)",
    ratePerGuntha: 112500, // 45,00,000 / 40
    note: "Verified live listing benchmark (4 Acres Dam-Front parcel · Farm / Villa Retreat)",
  },
  {
    id: "igatpuri_na",
    label: "Igatpuri / Talegaon Collector NA Plot (₹850 / sq.ft)",
    ratePerGuntha: 925650, // 850 * 1089
    note: "Indicative mid-segment Collector NA plotted layout rate (~₹300–₹2,100+/sq.ft range)",
  },
  {
    id: "custom",
    label: "Enter Custom Rate (₹ per Guntha)",
    ratePerGuntha: 150000,
    note: "Calculate total budget using your preferred per-Guntha valuation",
  },
];

function formatInrCompact(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return "₹0";
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  }
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export default function LandRateCalculator({ whatsappNumber = "919373545169" }) {
  const [areaValue, setAreaValue] = useState("20");
  const [unit, setUnit] = useState("guntha");
  const [presetId, setPresetId] = useState("walvihir");
  const [customRate, setCustomRate] = useState("150000");

  const activePreset = BELT_PRESETS.find((p) => p.id === presetId) || BELT_PRESETS[0];
  const ratePerGuntha =
    presetId === "custom"
      ? Math.max(0, Number(customRate) || 0)
      : activePreset.ratePerGuntha;

  const stats = useMemo(() => {
    const raw = Math.max(0, Number(areaValue) || 0);
    const gunthas = raw * (UNIT_TO_GUNTHA[unit] || 1);
    const acres = gunthas / 40;
    const sqft = gunthas * 1089;
    const sqm = gunthas * 101.17;
    const estimatedValue = gunthas * ratePerGuntha;
    const perSqftRate = ratePerGuntha / 1089;
    return { gunthas, acres, sqft, sqm, estimatedValue, perSqftRate };
  }, [areaValue, unit, ratePerGuntha]);

  const waHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hello GaavConnect, I calculated land requirement: ${stats.gunthas.toFixed(1)} Gunthas (${stats.acres.toFixed(2)} Acres / ${Math.round(stats.sqft).toLocaleString("en-IN")} sq.ft) under "${activePreset.label}" (~${formatInrCompact(stats.estimatedValue)}). Please share matching verified plots in Igatpuri/Vaitarna.`
  )}`;

  return (
    <section
      id="calculator"
      className="py-10 sm:py-12 px-3 sm:px-6 lg:px-8 max-w-5xl mx-auto scroll-mt-20"
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#dce5db] shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-[#1c3d2e] to-[#264f3c] px-5 py-5 sm:px-8 sm:py-6 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#d8ed91] mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>Interactive Land Estimator</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Igatpuri Land Area &amp; Budget Calculator (Guntha ↔ Acre ↔ Sq.Ft)
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-emerald-100/85">
            Convert Maharashtra 7/12 land units instantly and estimate plot budget across Igatpuri, Walvihir, Vaitarna, and Ghoti.
          </p>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Plot / Land Area
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={areaValue}
                  onChange={(e) => setAreaValue(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-bold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Measurement Unit
                </span>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-bold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                >
                  <option value="guntha">Guntha (1,089 sq.ft)</option>
                  <option value="acre">Acre (40 Gunthas)</option>
                  <option value="sqft">Square Feet (sq.ft)</option>
                  <option value="hectare">Hectare (98.84 Gunthas)</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Belt / Valuation Benchmark
              </span>
              <select
                value={presetId}
                onChange={(e) => setPresetId(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-bold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
              >
                {BELT_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            {presetId === "custom" && (
              <label className="block">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Custom Rate (₹ per Guntha)
                </span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={customRate}
                  onChange={(e) => setCustomRate(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 text-sm font-bold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </label>
            )}

            <p className="flex items-start gap-2 rounded-xl bg-emerald-50/80 border border-emerald-200/80 px-3.5 py-2.5 text-xs text-emerald-950">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{activePreset.note}</span>
            </p>
          </div>

          {/* Live Calculation Output */}
          <div className="lg:col-span-5 rounded-2xl border border-[#dce5db] bg-[#f7faf5] p-5 space-y-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 block">
                Indicative Estimated Budget
              </span>
              <div className="mt-1 text-3xl font-black text-[#1c3d2e] tracking-tight">
                {formatInrCompact(stats.estimatedValue)}
              </div>
              <span className="text-[11px] text-slate-500">
                Approx. ₹{Math.round(stats.perSqftRate).toLocaleString("en-IN")} / sq.ft (Excludes stamp duty &amp; registration)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <span className="text-slate-500 block">Gunthas (गुंठे)</span>
                <strong className="text-sm font-black text-slate-900">
                  {stats.gunthas.toFixed(2)}
                </strong>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <span className="text-slate-500 block">Acres (एकर)</span>
                <strong className="text-sm font-black text-slate-900">
                  {stats.acres.toFixed(3)}
                </strong>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <span className="text-slate-500 block">Square Feet</span>
                <strong className="text-sm font-black text-slate-900">
                  {Math.round(stats.sqft).toLocaleString("en-IN")}
                </strong>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <span className="text-slate-500 block">Sq. Meters</span>
                <strong className="text-sm font-black text-slate-900">
                  {Math.round(stats.sqm).toLocaleString("en-IN")}
                </strong>
              </div>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-xs font-black text-[#052e16] border border-[#16a34a] shadow-sm transition hover:brightness-105"
              style={{ textDecoration: "none" }}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Find Verified Plots Matching This Budget</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
