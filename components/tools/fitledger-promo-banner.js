import { ArrowUpRight, Dumbbell } from "lucide-react";

const FITLEDGER_URL = "https://fitledger.gaavconnect.in/";

export default function FitLedgerPromoBanner() {
  return (
    <section
      className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-[#05070B] via-[#0f172a] to-[#172554] p-5 sm:p-7 text-white shadow-lg shadow-blue-950/20"
      aria-label="FitLedger Gym Billing and Revenue Operating System"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 border border-sky-400/35 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
            <Dumbbell className="h-3.5 w-3.5 shrink-0" />
            <span>GYM BILLING &amp; REVENUE OS · BY GAAVCONNECT</span>
          </span>

          <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
            Own a Gym or Fitness Studio? Manage Billing &amp; PT on FitLedger
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Built for Indian gym owners: <strong className="text-white">mobile-first Member Billing</strong>, automated <strong className="text-sky-300">PT 50/50 Split</strong>, <strong className="text-white">1-Day Pass</strong>, Inquiry tracking &amp; 1-click <strong className="text-white">Excel reports</strong> — just <strong className="text-sky-300">₹4,999/Year</strong>.
          </p>

          <div className="flex flex-wrap gap-2 pt-0.5 text-[11px] font-bold text-sky-100">
            <span className="rounded-full bg-white/10 px-2.5 py-1">✓ Gym Billing &amp; Renewals</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1">✓ PT 50/50 Revenue Split</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1">✓ 1-Day Pass &amp; Inquiries</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1">✓ Excel Exports</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
          <a
            href={FITLEDGER_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-fitledger-placement="tools_banner_cta"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3 text-xs sm:text-sm font-black text-white shadow-md shadow-blue-600/30 transition whitespace-nowrap"
            style={{ textDecoration: "none" }}
          >
            <span>Open FitLedger Live</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" />
          </a>
          <a
            href={`${FITLEDGER_URL}#pricing`}
            target="_blank"
            rel="noopener noreferrer"
            data-fitledger-placement="tools_banner_pricing"
            className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 px-4 py-2 text-[11px] font-bold text-sky-200 transition whitespace-nowrap"
            style={{ textDecoration: "none" }}
          >
            See ₹4,999/Yr Plan Details
          </a>
        </div>
      </div>
    </section>
  );
}
