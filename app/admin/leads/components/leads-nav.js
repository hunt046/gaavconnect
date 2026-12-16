"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "Overview", href: "/admin/leads" },
  { label: "All Leads", href: "/admin/leads/all" },
  { label: "Research Centre", href: "/admin/leads/research" },
  { label: "Research History", href: "/admin/leads/history" },
  { label: "Lead Sources", href: "/admin/leads/sources" },
  { label: "Follow-ups", href: "/admin/leads/follow-ups" },
  { label: "Analytics", href: "/admin/leads/analytics" },
  { label: "AI Usage & Settings", href: "/admin/leads/settings" },
];

export default function LeadsNav({ title = "AI Lead Intelligence", subtitle = "Discover, qualify & manage buying-intent leads across Nashik & India." }) {
  const pathname = usePathname();

  return (
    <div className="mb-6 space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">{subtitle}</p>
      </div>

      <nav
        aria-label="AI Lead Intelligence Sections"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs"
      >
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
              style={{ textDecoration: "none" }}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
