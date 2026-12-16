"use client";

import { useState, useEffect, useCallback } from "react";
import LeadsNav from "../components/leads-nav";
import {
  LEAD_STATUSES,
  LEAD_QUALITIES,
  VERIFICATION_STATUSES,
  MONITORED_SERVICES,
} from "@/lib/leads/intelligence";

const QUALITY_BADGE = {
  Hot: "bg-rose-50 text-rose-700 border-rose-200",
  Warm: "bg-amber-50 text-amber-700 border-amber-200",
  Cold: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function AllLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [quality, setQuality] = useState("all");
  const [service, setService] = useState("all");
  const [page, setPage] = useState(1);

  const [showAdd, setShowAdd] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [form, setForm] = useState({
    personName: "",
    businessName: "",
    phone: "",
    email: "",
    websiteUrl: "",
    city: "Nashik",
    state: "Maharashtra",
    requiredService: MONITORED_SERVICES[0],
    requirementDescription: "",
    buyingIntentEvidence: "",
    sourcePlatform: "Manual Entry",
    sourceUrl: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "20",
        ...(search ? { search } : {}),
        ...(status !== "all" ? { status } : {}),
        ...(quality !== "all" ? { quality } : {}),
        ...(service !== "all" ? { service } : {}),
      });
      const res = await fetch(`/api/admin/leads?${qs}`);
      const json = await res.json();
      if (json.success) {
        const d = json.data || json;
        setLeads(d.items || []);
        setPagination(d.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  }, [page, search, status, quality, service]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || json.error || "Failed to create lead");
        setSaving(false);
        return;
      }
      setShowAdd(false);
      setForm({
        personName: "",
        businessName: "",
        phone: "",
        email: "",
        websiteUrl: "",
        city: "Nashik",
        state: "Maharashtra",
        requiredService: MONITORED_SERVICES[0],
        requirementDescription: "",
        buyingIntentEvidence: "",
        sourcePlatform: "Manual Entry",
        sourceUrl: "",
      });
      fetchLeads();
    } catch {
      setError("Network error saving lead");
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (id) => {
    const res = await fetch(`/api/admin/leads/${id}`);
    const json = await res.json();
    if (json.success) {
      const d = json.data || json;
      setSelectedLead(d.lead);
      setActivities(d.activities || []);
    }
  };

  const handleUpdateLead = async (patch) => {
    if (!selectedLead) return;
    const res = await fetch(`/api/admin/leads/${selectedLead._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (json.success) {
      const d = json.data || json;
      setSelectedLead(d.lead);
      setActivities(d.activities || []);
      fetchLeads();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this lead permanently?")) return;
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSelectedLead(null);
      fetchLeads();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <LeadsNav title="All Leads" subtitle="Search, filter, score, verify & export discovered leads." />

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, business, phone, city..."
            className="w-full sm:w-64 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
          />
          <select
            value={quality}
            onChange={(e) => {
              setQuality(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="all">All Quality</option>
            {LEAD_QUALITIES.map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="all">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="all">All Services</option>
            {MONITORED_SERVICES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`/api/admin/leads/export?status=${status}&quality=${quality}`}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            style={{ textDecoration: "none" }}
          >
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            + Add Lead
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Lead / Business</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Verification</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Loading leads...
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No leads found. Click &quot;+ Add Lead&quot; to add a verified lead.
                </td>
              </tr>
            ) : (
              leads.map((l) => (
                <tr key={l._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">
                      {l.businessName || l.personName || "Unnamed Lead"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {l.phone || l.email || l.sourcePlatform}
                    </div>
                    {l.isDuplicate && (
                      <span className="mt-1 inline-block rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-800">
                        Duplicate Flag
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{l.requiredService}</td>
                  <td className="px-4 py-3 text-slate-600">{l.city}, {l.state}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${QUALITY_BADGE[l.leadQuality] || QUALITY_BADGE.Cold}`}>
                      {l.leadScore}/100 · {l.leadQuality}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{l.leadStatus}</td>
                  <td className="px-4 py-3 text-slate-600">{l.verificationStatus}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openDetail(l._id)}
                      className="font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
          <span>
            Page {pagination.page} of {pagination.pages} ({pagination.total} leads)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Add New Lead</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>
            {error && <div className="mb-3 rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{error}</div>}
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Person Name" value={form.personName} onChange={(e) => setForm({ ...form, personName: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                <input placeholder="Business Name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="City (e.g. Nashik)" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                <select value={form.requiredService} onChange={(e) => setForm({ ...form, requiredService: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                  {MONITORED_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <input placeholder="Source URL (https://...)" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
              <textarea rows={2} placeholder="Buying Intent Evidence (exact quote/post)" value={form.buyingIntentEvidence} onChange={(e) => setForm({ ...form, buyingIntentEvidence: e.target.value })} className="w-full rounded-xl border border-slate-300 p-2.5" />
              <textarea rows={2} placeholder="Requirement Description" value={form.requirementDescription} onChange={(e) => setForm({ ...form, requirementDescription: e.target.value })} className="w-full rounded-xl border border-slate-300 p-2.5" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white">{saving ? "Saving..." : "Save Lead"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
          <div className="w-full max-w-md bg-white p-6 shadow-2xl overflow-y-auto space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {selectedLead.businessName || selectedLead.personName || "Lead Details"}
                </h2>
                <p className="text-slate-500">{selectedLead.requiredService} · {selectedLead.city}</p>
              </div>
              <button type="button" onClick={() => setSelectedLead(null)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 space-y-1.5">
              <div className="font-bold text-slate-800">
                Score: {selectedLead.leadScore}/100 ({selectedLead.leadQuality}) · {selectedLead.intentType}
              </div>
              <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                {(selectedLead.scoringReasons || []).map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>

            {(selectedLead.phone || selectedLead.requirementDescription || selectedLead.internalNotes) && (
              <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                {selectedLead.phone && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">Phone: {selectedLead.phone}</span>
                    <div className="flex gap-1.5">
                      <a
                        href={`tel:${selectedLead.phone}`}
                        className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white"
                        style={{ textDecoration: "none" }}
                      >
                        Call
                      </a>
                      <a
                        href={`https://wa.me/91${selectedLead.phone.replace(/\D/g, "").slice(-10)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        style={{ textDecoration: "none" }}
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                )}
                {selectedLead.requirementDescription && (
                  <p className="text-slate-700 leading-relaxed">
                    <strong>Requirement &amp; Budget:</strong> {selectedLead.requirementDescription}
                  </p>
                )}
                {selectedLead.internalNotes && (
                  <p className="text-slate-600">
                    <strong>Notes / Offer:</strong> {selectedLead.internalNotes}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold text-slate-600">Lead Status</span>
                <select
                  value={selectedLead.leadStatus}
                  onChange={(e) => handleUpdateLead({ leadStatus: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                >
                  {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="font-semibold text-slate-600">Verification</span>
                <select
                  value={selectedLead.verificationStatus}
                  onChange={(e) => handleUpdateLead({ verificationStatus: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                >
                  {VERIFICATION_STATUSES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
            </div>

            {selectedLead.sourceUrl && (
              <a href={selectedLead.sourceUrl} target="_blank" rel="noopener noreferrer" className="block font-semibold text-blue-600 hover:underline">
                Open Original Source ↗
              </a>
            )}

            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">AI Lead Summary (Sarvam)</span>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch(`/api/admin/leads/${selectedLead._id}/analyze`, { method: "POST" });
                    const json = await res.json();
                    if (json.success) {
                      const d = json.data || json;
                      setSelectedLead(d.lead);
                      setActivities(d.activities || []);
                    } else {
                      alert(json.message || json.error || "AI analysis unavailable");
                    }
                  }}
                  className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Analyze with AI
                </button>
              </div>
              <p className="text-slate-600">
                {selectedLead.aiSummary || "Not analyzed yet. Click Analyze with AI to generate summary & outreach draft."}
              </p>
            </div>

            <div>
              <h3 className="font-bold text-slate-800 mb-2">Activity Timeline</h3>
              <ul className="space-y-2 border-l-2 border-slate-200 pl-3">
                {activities.map((a) => (
                  <li key={a._id} className="text-slate-600">
                    <div className="font-semibold text-slate-800">{a.summary}</div>
                    <div className="text-[10px] text-slate-400">{new Date(a.createdAt).toLocaleString("en-IN")}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between">
              <button type="button" onClick={() => handleDelete(selectedLead._id)} className="text-red-600 font-semibold hover:underline cursor-pointer">
                Delete Lead
              </button>
              <button type="button" onClick={() => setSelectedLead(null)} className="rounded-lg bg-slate-900 px-4 py-1.5 text-white font-semibold cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
