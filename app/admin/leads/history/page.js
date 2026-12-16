"use client";

import { useState, useEffect } from "react";
import LeadsNav from "../components/leads-nav";

export default function ResearchHistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/leads/history")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setItems((j.data || j).items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <LeadsNav title="Research History" subtitle="Audit log of manual & automated discovery runs." />
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Research ID</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Services</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">AI Cost</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No research runs yet.</td></tr>
            ) : (
              items.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-bold text-slate-900">{r.researchId}</td>
                  <td className="px-4 py-3">{r.targetCity}, {r.targetState}</td>
                  <td className="px-4 py-3">{(r.selectedServices || []).join(", ") || "—"}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">{r.status}</td>
                  <td className="px-4 py-3">₹{r.estimatedApiCostInr || 0}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(r.createdAt).toLocaleString("en-IN")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
