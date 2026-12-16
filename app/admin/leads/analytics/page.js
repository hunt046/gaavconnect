"use client";

import { useState, useEffect } from "react";
import LeadsNav from "../components/leads-nav";

export default function LeadsAnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/admin/leads/overview")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setData(j.data || j);
      });
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <LeadsNav title="Lead Analytics" subtitle="Geographic demand, service trends & source performance." />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="font-bold text-slate-900 mb-3">Source Performance</h2>
          {(data?.distributions?.sources || []).length === 0 ? (
            <p className="text-slate-400">No source data yet.</p>
          ) : (
            <ul className="space-y-2">
              {data.distributions.sources.map((s) => (
                <li key={s.name} className="flex justify-between"><span>{s.name}</span><strong>{s.count}</strong></li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="font-bold text-slate-900 mb-3">Top Cities</h2>
          {(data?.distributions?.cities || []).length === 0 ? (
            <p className="text-slate-400">No city data yet.</p>
          ) : (
            <ul className="space-y-2">
              {data.distributions.cities.map((c) => (
                <li key={c.name} className="flex justify-between"><span>{c.name}</span><strong>{c.count}</strong></li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="font-bold text-slate-900 mb-3">Top Services</h2>
          {(data?.distributions?.services || []).length === 0 ? (
            <p className="text-slate-400">No service data yet.</p>
          ) : (
            <ul className="space-y-2">
              {data.distributions.services.map((s) => (
                <li key={s.name} className="flex justify-between"><span>{s.name}</span><strong>{s.count}</strong></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
