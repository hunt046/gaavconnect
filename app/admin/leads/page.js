"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import LeadsNav from "./components/leads-nav";

export default function LeadsOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/leads/overview")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setData(res.data || res);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis || {
    totalLeads: 0,
    newLeads: 0,
    hotLeads: 0,
    warmLeads: 0,
    coldLeads: 0,
    verifiedLeads: 0,
    unverifiedLeads: 0,
    contactedLeads: 0,
    interestedLeads: 0,
    followUpRequired: 0,
    convertedLeads: 0,
    rejectedLeads: 0,
    duplicateLeads: 0,
    conversionRate: 0,
  };

  const kpiCards = [
    { label: "Total Leads", value: kpis.totalLeads, tone: "text-slate-900" },
    { label: "New Leads", value: kpis.newLeads, tone: "text-blue-700" },
    { label: "Hot Leads (75+)", value: kpis.hotLeads, tone: "text-rose-600" },
    { label: "Warm Leads", value: kpis.warmLeads, tone: "text-amber-600" },
    { label: "Cold Leads", value: kpis.coldLeads, tone: "text-slate-500" },
    { label: "Verified", value: kpis.verifiedLeads, tone: "text-emerald-700" },
    { label: "Unverified", value: kpis.unverifiedLeads, tone: "text-slate-600" },
    { label: "Contacted", value: kpis.contactedLeads, tone: "text-indigo-700" },
    { label: "Interested", value: kpis.interestedLeads, tone: "text-emerald-600" },
    { label: "Follow-up Due", value: kpis.followUpRequired, tone: "text-amber-700" },
    { label: "Converted", value: kpis.convertedLeads, tone: "text-emerald-800" },
    { label: "Rejected", value: kpis.rejectedLeads, tone: "text-slate-400" },
    { label: "Duplicates", value: kpis.duplicateLeads, tone: "text-orange-600" },
    { label: "Conversion Rate", value: `${kpis.conversionRate}%`, tone: "text-blue-700" },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <LeadsNav />

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {kpiCards.map((c) => (
              <div
                key={c.label}
                className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs"
              >
                <span className="block text-[11px] font-semibold text-slate-500 truncate">
                  {c.label}
                </span>
                <span className={`mt-1 block text-xl font-bold ${c.tone}`}>{c.value}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h2 className="text-sm font-bold text-slate-900 mb-3">City Distribution</h2>
              {data?.distributions?.cities?.length ? (
                <ul className="space-y-2 text-xs">
                  {data.distributions.cities.map((c) => (
                    <li key={c.name} className="flex justify-between text-slate-700">
                      <span>{c.name}</span>
                      <span className="font-bold">{c.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">No city data yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h2 className="text-sm font-bold text-slate-900 mb-3">Service Demand</h2>
              {data?.distributions?.services?.length ? (
                <ul className="space-y-2 text-xs">
                  {data.distributions.services.map((s) => (
                    <li key={s.name} className="flex justify-between text-slate-700">
                      <span className="truncate pr-2">{s.name}</span>
                      <span className="font-bold">{s.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">No service demand data yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h2 className="text-sm font-bold text-slate-900 mb-3">Recent Activity</h2>
              {data?.recentActivities?.length ? (
                <ul className="space-y-2 text-xs">
                  {data.recentActivities.map((a) => (
                    <li key={a._id} className="text-slate-600 border-b border-slate-100 pb-1.5">
                      <span className="font-semibold text-slate-800">{a.summary}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-xs text-slate-400 space-y-2">
                  <p>No leads discovered yet.</p>
                  <Link
                    href="/admin/leads/all"
                    className="inline-block font-semibold text-blue-600 hover:underline"
                  >
                    Add your first lead →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
