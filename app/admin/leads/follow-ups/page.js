"use client";

import { useState, useEffect } from "react";
import LeadsNav from "../components/leads-nav";

export default function FollowUpsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/leads?followUpOnly=1")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setItems((j.data || j).items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <LeadsNav title="Follow-ups & Outreach" subtitle="Manual outreach scheduling & drafts (never auto-sends without admin approval)." />
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs text-xs">
        {loading ? (
          <p className="text-slate-400">Loading follow-ups...</p>
        ) : items.length === 0 ? (
          <p className="text-slate-400">No leads currently scheduled for follow-up.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((l) => (
              <li key={l._id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{l.businessName || l.personName}</div>
                  <div className="text-slate-500">{l.requiredService} · {l.phone || l.email}</div>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
                  {l.nextFollowUpDate ? new Date(l.nextFollowUpDate).toLocaleDateString("en-IN") : l.leadStatus}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
