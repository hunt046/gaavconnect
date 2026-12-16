"use client";

import { useState, useEffect } from "react";
import LeadsNav from "../components/leads-nav";

export default function LeadSourcesPage() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Search Index");
  const [baseUrl, setBaseUrl] = useState("");

  const load = () => {
    fetch("/api/admin/leads/sources")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setItems((j.data || j).items || []);
      });
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await fetch("/api/admin/leads/sources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category, baseUrl }),
    });
    setName("");
    setBaseUrl("");
    load();
  };

  const toggleSource = async (id, enabled) => {
    await fetch("/api/admin/leads/sources", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, enabled: !enabled }),
    });
    load();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <LeadsNav title="Lead Sources" subtitle="Manage permitted public discovery sources & rate limits." />

      <form onSubmit={handleAdd} className="mb-5 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs text-xs">
        <input placeholder="Source Name (e.g. Google Maps Public)" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 flex-1 min-w-[180px]" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2">
          <option>Search Index</option>
          <option>Business Forum</option>
          <option>Classifieds</option>
          <option>Community Discussion</option>
          <option>Business Directory</option>
          <option>RSS Feed</option>
          <option>Manual / Direct</option>
        </select>
        <input placeholder="Base URL (https://...)" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 flex-1 min-w-[180px]" />
        <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white cursor-pointer">+ Add Source</button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
            No custom sources configured yet.
          </div>
        ) : (
          items.map((s) => (
            <div key={s._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{s.name}</span>
                <button
                  type="button"
                  onClick={() => toggleSource(s._id, s.enabled)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                    s.enabled ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {s.enabled ? "Enabled" : "Disabled"}
                </button>
              </div>
              <div className="text-slate-500">{s.category} · {s.rateLimitPerMin}/min</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
