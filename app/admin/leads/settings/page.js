"use client";

import { useState, useEffect } from "react";
import LeadsNav from "../components/leads-nav";

export default function LeadsSettingsPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    fetch("/api/admin/leads/settings")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setSettings(j.data || j);
      });
  }, []);

  const total = settings?.usage?.total || {
    requestCount: 0,
    inputTokens: 0,
    outputTokens: 0,
    estimatedCostInr: 0,
    failedRequests: 0,
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <LeadsNav title="AI Usage & Settings" subtitle="Sarvam AI integration status, spending safeguards & actual token usage." />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Sarvam AI Safeguards</h2>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-600">AI Integration Status</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-slate-700">
              {settings?.aiEnabled ? "Enabled" : "Disabled by Default (Phase 1)"}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-600">SARVAM_API_KEY</span>
            <span className="font-bold text-slate-800">
              {settings?.sarvamKeyConfigured ? "Configured (Server-only)" : "Not Set"}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-600">Daily Spending Limit</span>
            <span className="font-bold text-slate-800">₹{settings?.dailySpendingLimitInr ?? 0}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Actual AI API Usage</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="block text-slate-500">Total Requests</span>
              <span className="text-lg font-bold text-slate-900">{total.requestCount}</span>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="block text-slate-500">Estimated Cost</span>
              <span className="text-lg font-bold text-slate-900">₹{total.estimatedCostInr}</span>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="block text-slate-500">Input / Output Tokens</span>
              <span className="text-sm font-bold text-slate-900">{total.inputTokens} / {total.outputTokens}</span>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="block text-slate-500">Failed Requests</span>
              <span className="text-lg font-bold text-slate-900">{total.failedRequests}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
