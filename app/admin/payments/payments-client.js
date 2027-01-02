"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/page-header";

const EVENT_LABELS = {
  order_created: { label: "Order Created", cls: "bg-blue-50 text-blue-700 ring-blue-200" },
  order_failed: { label: "Order Error", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  checkout_dismissed: { label: "Modal Closed", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
  payment_failed: { label: "Payment Failed", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  signature_mismatch: { label: "Signature Mismatch", cls: "bg-rose-100 text-rose-800 ring-rose-300" },
  payment_verified: { label: "Paid & Verified ✓", cls: "bg-emerald-100 text-emerald-800 ring-emerald-300" },
  manual_mark_paid: { label: "Marked Paid Manually", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  webhook_captured: { label: "Webhook Captured ✓", cls: "bg-emerald-100 text-emerald-800 ring-emerald-300" },
  webhook_failed: { label: "Webhook Failed", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  webhook_refund: { label: "Refund Processed", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
};

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(d);
}

function formatInrFromPaise(paise) {
  const num = Number(paise || 0);
  return `₹${(num / 100).toLocaleString("en-IN", { minimumFractionDigits: num % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export default function PaymentsClient() {
  const [activeTab, setActiveTab] = useState("logs"); // "logs" | "pro-passes" | "gateway"
  const [logs, setLogs] = useState([]);
  const [proPasses, setProPasses] = useState([]);
  const [summary, setSummary] = useState({
    totalEvents: 0,
    ordersCreated: 0,
    verifiedCount: 0,
    dismissedCount: 0,
    failedCount: 0,
    proPassCount: 0,
    proPassRevenueInr: 0,
  });
  const [gateway, setGateway] = useState({
    connected: false,
    mode: "unknown",
    payments: [],
    orders: [],
    error: "",
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(queryInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [queryInput]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "25",
        includeGateway: "1",
      });
      if (statusFilter) params.set("status", statusFilter);
      if (query) params.set("q", query);

      const res = await fetch(`/api/admin/payments?${params.toString()}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Could not load payment logs.");
      }

      const data = json.data || json;
      setLogs(Array.isArray(data.logs) ? data.logs : []);
      setProPasses(Array.isArray(data.proPasses) ? data.proPasses : []);
      setSummary(data.summary || {});
      setPagination(data.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 });
      setGateway(data.gateway || { connected: false, mode: "unknown", payments: [], orders: [], error: "" });
    } catch (err) {
      setError(err.message || "Could not load payment logs.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, query]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main className="min-h-[calc(100vh-76px)] px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <Link href="/admin/dashboard" className="hover:text-blue-600">
            Dashboard
          </Link>
          <span>/</span>
          <Link href="/admin/paid-members" className="hover:text-blue-600">
            Paid Members
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-600">Razorpay Logs</span>
        </div>

        <PageHeader
          eyebrow="PAYMENT AUDIT & GATEWAY"
          title="Razorpay Logs & Live Feed"
          description="Monitor every checkout attempt, cancelled UPI/card popup, signature verification, webhook capture, and live Razorpay gateway transactions."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ${
                  gateway.mode === "live"
                    ? "bg-emerald-100 text-emerald-800"
                    : gateway.mode === "test"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    gateway.mode === "live" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                  }`}
                />
                {gateway.mode === "live"
                  ? "LIVE MODE"
                  : gateway.mode === "test"
                  ? "TEST MODE"
                  : "GATEWAY"}
              </span>
              <button
                type="button"
                onClick={() => load()}
                disabled={loading}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                ↻ Refresh
              </button>
            </div>
          }
        />

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-2 gap-3 xl:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Orders Created
            </span>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{summary.ordersCreated || 0}</p>
            <p className="mt-1 text-[11px] text-slate-500">Total checkouts initiated</p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              ✓ Verified Paid Events
            </span>
            <p className="mt-2 text-3xl font-extrabold text-emerald-900">{summary.verifiedCount || 0}</p>
            <p className="mt-1 text-[11px] text-emerald-700">Signature / webhook confirmed</p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("pro-passes")}
            className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 shadow-xs text-left hover:bg-indigo-50 transition cursor-pointer"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
              👑 Tools Passes (₹15 &amp; ₹49)
            </span>
            <p className="mt-2 text-3xl font-extrabold text-indigo-950">{summary.proPassCount || 0}</p>
            <p className="mt-1 text-[11px] font-semibold text-indigo-700">
              ₹{Number(summary.proPassRevenueInr || 0).toLocaleString("en-IN")} total revenue →
            </p>
          </button>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              ⏳ Modal Closed / Left
            </span>
            <p className="mt-2 text-3xl font-extrabold text-amber-900">{summary.dismissedCount || 0}</p>
            <p className="mt-1 text-[11px] text-amber-800">Users who closed Razorpay popup</p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
              ✕ Failed / Errors
            </span>
            <p className="mt-2 text-3xl font-extrabold text-rose-900">{summary.failedCount || 0}</p>
            <p className="mt-1 text-[11px] text-rose-700">Gateway, bank or signature failures</p>
          </div>
        </section>

        {/* Webhook Setup Info Banner */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong className="text-slate-800">Razorpay Webhook Endpoint:</strong>{" "}
            <code className="rounded bg-white px-2 py-0.5 border border-slate-200 text-slate-800">
              https://www.gaavconnect.in/api/webhooks/razorpay
            </code>{" "}
            <span className="text-slate-500">
              (Set <code>RAZORPAY_WEBHOOK_SECRET</code> in Vercel &amp; enable <code>payment.captured</code>,{" "}
              <code>payment.failed</code>, <code>order.paid</code>)
            </span>
          </div>
          <Link href="/admin/submissions?paymentStatus=unpaid" className="font-bold text-amber-700 hover:underline">
            Follow Up Unpaid Leads →
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-slate-200 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("logs")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${
              activeTab === "logs"
                ? "border-emerald-700 text-emerald-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            📋 Checkout Audit Logs ({summary.totalEvents || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pro-passes")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${
              activeTab === "pro-passes"
                ? "border-indigo-600 text-indigo-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            👑 Tools Pro Passes ({proPasses.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("gateway")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${
              activeTab === "gateway"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            ⚡ Live Razorpay Gateway Feed ({gateway.payments?.length || 0} Payments · {gateway.orders?.length || 0} Orders)
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        {/* TAB 1: AUDIT LOGS (MONGODB) */}
        {activeTab === "logs" && (
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {[
                  ["", "All Events"],
                  ["success", "✓ Paid / Verified"],
                  ["warning", "⏳ Dismissed / Warn"],
                  ["error", "✕ Failed / Error"],
                  ["info", "🧾 Orders Created"],
                ].map(([val, lbl]) => (
                  <button
                    key={val || "all"}
                    type="button"
                    onClick={() => {
                      setStatusFilter(val);
                      setPage(1);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold border transition ${
                      statusFilter === val
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search business, order ID, payment ID, error..."
                className="min-h-10 w-full lg:w-80 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {loading ? (
              <div className="p-10 text-center text-xs text-slate-400">Loading audit logs...</div>
            ) : logs.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500 space-y-3">
                <p>
                  No Razorpay audit logs recorded for this filter yet. Checkouts from <code>/add-business</code> and <code>/tools</code> Pro Pass log here automatically.
                </p>
                {proPasses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("pro-passes")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    👑 View {proPasses.length} Tools Pro Pass Purchase{proPasses.length > 1 ? "s" : ""} →
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Time</th>
                      <th className="px-4 py-3">Event</th>
                      <th className="px-4 py-3">Business &amp; Contact</th>
                      <th className="px-4 py-3">Amount &amp; Plan</th>
                      <th className="px-4 py-3">Order / Payment ID</th>
                      <th className="px-5 py-3 text-right">Details / Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.map((log) => {
                      const badge = EVENT_LABELS[log.event] || {
                        label: log.event,
                        cls: "bg-slate-100 text-slate-700 ring-slate-200",
                      };
                      const isExpanded = expandedId === log._id;
                      return (
                        <tr key={log._id} className="hover:bg-slate-50/70 align-top">
                          <td className="px-5 py-3.5 whitespace-nowrap text-[11px] text-slate-500">
                            {formatDateTime(log.createdAt)}
                            {log.maskedIp && (
                              <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                                IP {log.maskedIp}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-extrabold ring-1 ring-inset ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                            {log.method && (
                              <div className="mt-1 text-[10px] font-semibold uppercase text-slate-500">
                                via {log.method}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-slate-900">
                              {log.businessName || "Direct / Order API"}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {log.phone || log.email || "—"}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="font-black text-slate-900">
                              {formatInrFromPaise(log.amountPaise)}
                            </div>
                            {log.planLabel && (
                              <div className="text-[10px] text-slate-500 truncate max-w-[160px]">
                                {log.planLabel}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[11px] text-slate-700">
                            {log.razorpayOrderId && <div>Ord: {log.razorpayOrderId}</div>}
                            {log.razorpayPaymentId && (
                              <div className="text-emerald-700 font-semibold">
                                Pay: {log.razorpayPaymentId}
                              </div>
                            )}
                            {!log.razorpayOrderId && !log.razorpayPaymentId && "—"}
                          </td>
                          <td className="px-5 py-3.5 text-right max-w-xs">
                            {(log.errorDescription || log.errorReason || log.errorCode) && (
                              <div className="text-[11px] text-rose-700 font-medium text-left mb-1">
                                {log.errorCode ? `[${log.errorCode}] ` : ""}
                                {log.errorDescription || log.errorReason}
                              </div>
                            )}
                            {(log.details || log.submission) && (
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? "" : log._id)}
                                className="text-[11px] font-bold text-blue-600 hover:underline"
                              >
                                {isExpanded ? "Hide JSON" : "Inspect"}
                              </button>
                            )}
                            {isExpanded && (
                              <pre className="mt-2 text-left rounded-lg bg-slate-900 text-slate-100 p-2.5 text-[10px] overflow-x-auto max-w-xs">
                                {JSON.stringify(
                                  {
                                    submissionId: log.submission,
                                    errorReason: log.errorReason || undefined,
                                    details: log.details,
                                  },
                                  null,
                                  2
                                )}
                              </pre>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-600">
                <span>
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} logs)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: TOOLS PRO PASSES (₹49 / 30 DAYS) */}
        {activeTab === "pro-passes" && (
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  👑 Tools Pass Customers · ₹15 Day &amp; ₹49 Monthly ({proPasses.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Verified 24-hour (₹15) and 30-day (₹49) unlimited PDF, ID Card &amp; Passport Photo tool passes
                </p>
              </div>
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search phone, email, pay_ ID..."
                className="min-h-10 w-full sm:w-72 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            {loading ? (
              <div className="p-10 text-center text-xs text-slate-400">Loading Pro Passes...</div>
            ) : proPasses.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500">
                No Tools Pro Pass purchases found for this search yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Purchased On</th>
                      <th className="px-4 py-3">Customer Phone / Email</th>
                      <th className="px-4 py-3">Payment / Order ID</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Valid Until</th>
                      <th className="px-5 py-3 text-right">Pass Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {proPasses.map((pass) => {
                      const isActive =
                        pass.status === "active" &&
                        pass.expiresAt &&
                        new Date(pass.expiresAt).getTime() > Date.now();
                      return (
                        <tr key={pass._id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3.5 whitespace-nowrap text-[11px] text-slate-500">
                            {formatDateTime(pass.createdAt)}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-slate-900">
                              {pass.phone ? `+91 ${pass.phone}` : "—"}
                            </div>
                            <div className="text-[11px] text-slate-500">{pass.email || "—"}</div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[11px]">
                            <div className="font-bold text-slate-900">{pass.razorpayPaymentId}</div>
                            <div className="text-slate-400">{pass.razorpayOrderId}</div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-black text-emerald-700">
                              ₹{pass.amountInr || 49}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              {pass.planId === "day_15" || pass.amountInr === 15 ? "24h Today Pass" : "30d Monthly Pro"}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-[11px] text-slate-600">
                            {formatDateTime(pass.expiresAt)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                isActive
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {isActive ? "Active ✓" : "Expired"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 3: LIVE RAZORPAY GATEWAY FEED */}
        {activeTab === "gateway" && (
          <div className="space-y-6">
            {gateway.error && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                ⚠️ Razorpay API notice: {gateway.error}
              </div>
            )}

            {/* Live Payments */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">
                  Recent Gateway Payments (api.razorpay.com)
                </h3>
                <p className="text-xs text-slate-500">
                  Direct transactions fetched live using your configured Razorpay {gateway.mode.toUpperCase()} credentials
                </p>
              </div>
              {gateway.payments.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">
                  No captured or attempted payments found on Razorpay yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-4 py-3">Payment / Order ID</th>
                        <th className="px-4 py-3">Method &amp; VPA/Bank</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                        <th className="px-5 py-3 text-right">Fee &amp; Tax</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {gateway.payments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3.5 whitespace-nowrap text-[11px] text-slate-500">
                            {formatDateTime(p.createdAt)}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[11px]">
                            <div className="font-bold text-slate-900">{p.id}</div>
                            <div className="text-slate-400">{p.orderId}</div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-bold uppercase text-slate-800">{p.method || "—"}</span>
                            <div className="text-[11px] text-slate-500">
                              {p.vpa || p.bank || p.wallet || "—"}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-800">{p.businessName || p.contact || "—"}</div>
                            <div className="text-[11px] text-slate-400">{p.email}</div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                p.status === "captured"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : p.status === "failed"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {p.status}
                            </span>
                            {p.errorDescription && (
                              <div className="text-[10px] text-rose-600 mt-1 max-w-[180px]">
                                {p.errorDescription}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right font-black text-slate-900">
                            {formatInrFromPaise(p.amountPaise)}
                          </td>
                          <td className="px-5 py-3.5 text-right text-[11px] text-slate-500">
                            {p.feePaise ? formatInrFromPaise(p.feePaise) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Live Orders */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">
                  Recent Gateway Orders ({gateway.orders.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Includes unpaid/abandoned orders created in Razorpay (`status: created / attempted`)
                </p>
              </div>
              {gateway.orders.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">No Razorpay orders found yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-3">Created</th>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Receipt / Business</th>
                        <th className="px-4 py-3">Customer Contact</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Attempts</th>
                        <th className="px-5 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {gateway.orders.map((o) => {
                        const cleanDigits = String(o.contactPhone || "").replace(/\D/g, "").slice(-10);
                        const waText = encodeURIComponent(
                          `Namaste! We noticed your ${o.businessName || "GaavConnect"} payment (${formatInrFromPaise(o.amountPaise)}) was not completed. Need any help with UPI/card checkout?`
                        );
                        return (
                        <tr key={o.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3 whitespace-nowrap text-[11px] text-slate-500">
                            {formatDateTime(o.createdAt)}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-800">
                            {o.id}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-800">{o.businessName || "Direct Order"}</div>
                            <div className="font-mono text-[10px] text-slate-400">{o.receipt}</div>
                          </td>
                          <td className="px-4 py-3">
                            {o.contactPhone || o.contactEmail ? (
                              <div className="space-y-0.5">
                                {o.contactPhone && (
                                  <div className="flex items-center gap-2 font-bold text-slate-900">
                                    <span>+91 {o.contactPhone}</span>
                                    {o.status !== "paid" && cleanDigits.length === 10 && (
                                      <a
                                        href={`https://wa.me/91${cleanDigits}?text=${waText}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                                      >
                                        WhatsApp ↗
                                      </a>
                                    )}
                                  </div>
                                )}
                                {o.contactEmail && (
                                  <div className="text-[11px] text-slate-500">{o.contactEmail}</div>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                o.status === "paid"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : o.status === "attempted"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-700">{o.attempts}</td>
                          <td className="px-5 py-3 text-right font-black text-slate-900">
                            {formatInrFromPaise(o.amountPaise)}
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
