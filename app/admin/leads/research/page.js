"use client";

import { useState } from "react";
import LeadsNav from "../components/leads-nav";
import { MONITORED_SERVICES } from "@/lib/leads/intelligence";

export default function ResearchCentrePage() {
  const [city, setCity] = useState("Nashik");
  const [state, setState] = useState("Maharashtra");
  const [services, setServices] = useState(["Website Development", "E-commerce Development"]);
  const [keywords, setKeywords] = useState("website, developer, ecommerce, app, seo");
  const [maxResults, setMaxResults] = useState(15);
  const [minScore, setMinScore] = useState(20);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [savedUrls, setSavedUrls] = useState({});

  const toggleService = (s) => {
    setServices((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const handleStart = async (e) => {
    e.preventDefault();
    setRunning(true);
    setResult(null);
    setSavedUrls({});
    try {
      const res = await fetch("/api/admin/leads/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetCity: city,
          targetState: state,
          targetCountry: "India",
          selectedServices: services,
          searchKeywords: keywords.split(",").map((k) => k.trim()).filter(Boolean),
          maxResults,
          minScore,
        }),
      });
      const json = await res.json();
      if (json.success) setResult(json.data || json);
    } finally {
      setRunning(false);
    }
  };

  const handleSaveLead = async (lead) => {
    const res = await fetch("/api/admin/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
    });
    if (res.ok) {
      setSavedUrls((prev) => ({ ...prev, [lead.sourceUrl]: true }));
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <LeadsNav title="Research Centre" subtitle="Run free public-source discovery across permitted RSS & community feeds (0 AI credits)." />

      <form onSubmit={handleStart} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <label className="block">
            <span className="font-bold text-slate-700">Target City</span>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
          </label>
          <label className="block">
            <span className="font-bold text-slate-700">Target State</span>
            <input value={state} onChange={(e) => setState(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
          </label>
          <label className="block">
            <span className="font-bold text-slate-700">Max Results</span>
            <input type="number" min={1} max={30} value={maxResults} onChange={(e) => setMaxResults(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
          </label>
          <label className="block">
            <span className="font-bold text-slate-700">Min Lead Score</span>
            <input type="number" min={0} max={100} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
          </label>
        </div>

        <div>
          <span className="font-bold text-slate-700 block mb-2">Services to Monitor</span>
          <div className="flex flex-wrap gap-2">
            {MONITORED_SERVICES.map((s) => {
              const active = services.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleService(s)}
                  className={`rounded-xl border px-3 py-1.5 font-semibold cursor-pointer ${
                    active ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <label className="block">
          <span className="font-bold text-slate-700">Search Keywords (comma-separated)</span>
          <input value={keywords} onChange={(e) => setKeywords(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <button type="submit" disabled={running} className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-60">
          {running ? "Scanning Public Sources..." : "Start Research"}
        </button>
      </form>

      {result && (
        <div className="space-y-4 text-xs">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 flex flex-wrap gap-4 justify-between">
            <div>
              Run <strong>{result.run?.researchId}</strong>: Discovered <strong>{result.previewLeads?.length || 0}</strong> · Duplicates <strong>{result.run?.duplicateRecords || 0}</strong>
            </div>
            <div>
              Sources Checked: {(result.sourcesChecked || []).join(", ") || "None"}
            </div>
          </div>

          {result.failedSources?.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              Failed sources: {result.failedSources.map((f) => `${f.source} (${f.reason})`).join(", ")}
            </div>
          )}

          <div className="space-y-3">
            {(result.previewLeads || []).map((lead, idx) => {
              const saved = savedUrls[lead.sourceUrl];
              return (
                <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900">{lead.originalPostTitle}</div>
                    <div className="text-slate-500">
                      {lead.sourcePlatform} · {lead.requiredService} · Score: <strong>{lead.leadScore}/100 ({lead.leadQuality})</strong> · {lead.intentType}
                      {lead.isDuplicate && <span className="ml-2 text-orange-600 font-bold">(Already in DB)</span>}
                    </div>
                    <a href={lead.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-block">
                      Inspect Source ↗
                    </a>
                  </div>
                  <button
                    type="button"
                    disabled={saved || lead.isDuplicate}
                    onClick={() => handleSaveLead(lead)}
                    className="rounded-xl bg-slate-900 px-4 py-2 font-bold text-white disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    {saved ? "Saved ✓" : lead.isDuplicate ? "Duplicate" : "Approve & Save"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
