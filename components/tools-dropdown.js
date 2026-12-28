"use client";

import Link from "next/link";
import {
  UserCheck,
  Minimize2,
  Printer,
  FileText,
  CreditCard,
  Wifi,
  Layers,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Dumbbell,
} from "lucide-react";

const TOOL_GROUPS = [
  {
    header: "Identity & Print Utilities",
    tools: [
      {
        id: "id-card-combiner",
        title: "Aadhaar Front & Back Combiner",
        subtitle: "Merge ID cards on single A4 sheet",
        href: "/tools/id-card-combiner",
        icon: CreditCard,
        badge: "VIRAL",
        badgeColor: "#7c3aed",
        badgeBg: "#f5f3ff",
        iconColor: "#7c3aed",
        iconBg: "#f5f3ff",
      },
      {
        id: "photo-resizer",
        title: "Photo & Signature Resizer",
        subtitle: "MPSC, Police Bharti, SSC (<50KB / <20KB)",
        href: "/tools/photo-resizer",
        icon: UserCheck,
        badge: "POPULAR",
        badgeColor: "#059669",
        badgeBg: "#ecfdf5",
        iconColor: "#059669",
        iconBg: "#ecfdf5",
      },
      {
        id: "passport-photo",
        title: "Passport Photo Sheet Maker",
        subtitle: "4x6 & A4 print sheet (8 & 16 photos)",
        href: "/tools/passport-photo",
        icon: Printer,
        badge: "NEW",
        badgeColor: "#d97706",
        badgeBg: "#fffbeb",
        iconColor: "#d97706",
        iconBg: "#fffbeb",
      },
      {
        id: "speed-test",
        title: "5G Internet Speed Test",
        subtitle: "Real-time Mbps, Ping & Jitter",
        href: "/tools/speed-test",
        icon: Wifi,
        badge: "LIVE",
        badgeColor: "#0284c7",
        badgeBg: "#f0f9ff",
        iconColor: "#0284c7",
        iconBg: "#f0f9ff",
      },
    ],
  },
  {
    header: "PDF & Compression Suite",
    tools: [
      {
        id: "merge-pdf",
        title: "Merge PDF Files Online",
        subtitle: "Combine multiple PDFs into 1 clean doc",
        href: "/tools/merge-pdf",
        icon: Layers,
        badge: "TOP",
        badgeColor: "#059669",
        badgeBg: "#ecfdf5",
        iconColor: "#059669",
        iconBg: "#ecfdf5",
      },
      {
        id: "compress-pdf",
        title: "Compress PDF Online",
        subtitle: "Under 2MB / 500KB for portal forms",
        href: "/tools/compress-pdf",
        icon: FileText,
        badge: "FAST",
        badgeColor: "#2563eb",
        badgeBg: "#eff6ff",
        iconColor: "#2563eb",
        iconBg: "#eff6ff",
      },
      {
        id: "jpg-to-pdf",
        title: "JPG to PDF Converter",
        subtitle: "Photos to clean standardized A4 PDF",
        href: "/tools/jpg-to-pdf",
        icon: FileText,
        badge: "HOT",
        badgeColor: "#d97706",
        badgeBg: "#fffbeb",
        iconColor: "#d97706",
        iconBg: "#fffbeb",
      },
      {
        id: "image-compressor",
        title: "Target KB Image Compressor",
        subtitle: "Exact 20KB, 50KB, 100KB, or slider",
        href: "/tools/image-compressor",
        icon: Minimize2,
        badge: "FAST",
        badgeColor: "#2563eb",
        badgeBg: "#eff6ff",
        iconColor: "#2563eb",
        iconBg: "#eff6ff",
      },
      {
        id: "pdf",
        title: "All-in-One SafeDocs Suite",
        subtitle: "Merge, Photos to A4 PDF & compress",
        href: "/tools/pdf",
        icon: FileText,
        badge: "SUITE",
        badgeColor: "#047857",
        badgeBg: "#ecfdf5",
        iconColor: "#047857",
        iconBg: "#ecfdf5",
      },
      {
        id: "zapiya-resume",
        title: "Zapiya ATS Resume Builder",
        subtitle: "Harvard standard, zero paywall ↗",
        href: "https://www.zapiya.com",
        external: true,
        icon: Sparkles,
        badge: "HOT",
        badgeColor: "#4f46e5",
        badgeBg: "#eef2ff",
        iconColor: "#4f46e5",
        iconBg: "#eef2ff",
      },
      {
        id: "fitledger-gym",
        title: "FitLedger Gym Billing OS",
        subtitle: "Gym billing, PT 50/50 split & Excel ↗",
        href: "https://fitledger.gaavconnect.in/",
        external: true,
        icon: Dumbbell,
        badge: "SAAS",
        badgeColor: "#2563eb",
        badgeBg: "#eff6ff",
        iconColor: "#2563eb",
        iconBg: "#eff6ff",
      },
    ],
  },
];

export default function ToolsDropdownMenu({
  onClose,
  onMouseEnter,
  onMouseLeave,
}) {
  return (
    <div
      className="tools-dropdown-popover"
      role="menu"
      aria-label="Online Web Tools Menu"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Upward pointing caret arrow (like iLovePDF) */}
      <div className="tools-dropdown-caret" aria-hidden="true" />

      {/* Two Column Grid */}
      <div className="tools-dropdown-grid">
        {TOOL_GROUPS.map((group, groupIdx) => (
          <div key={groupIdx} className="tools-dropdown-column">
            <div className="tools-dropdown-column-header">
              <span>{group.header}</span>
            </div>

            <div className="tools-dropdown-list">
              {group.tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    onClick={onClose}
                    target={tool.external ? "_blank" : undefined}
                    rel={tool.external ? "noopener noreferrer" : undefined}
                    data-fitledger-placement={tool.id === "fitledger-gym" ? "navbar_dropdown" : undefined}
                    className="tools-dropdown-item group"
                    role="menuitem"
                  >
                    <div
                      className="tools-dropdown-item-icon"
                      style={{
                        backgroundColor: tool.iconBg,
                        color: tool.iconColor,
                      }}
                    >
                      <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                    </div>

                    <div className="tools-dropdown-item-info">
                      <div className="tools-dropdown-item-title-row">
                        <span className="tools-dropdown-item-title group-hover:text-emerald-700">
                          {tool.title}
                        </span>
                        {tool.badge && (
                          <span
                            className="tools-dropdown-item-badge"
                            style={{
                              backgroundColor: tool.badgeBg,
                              color: tool.badgeColor,
                            }}
                          >
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <span className="tools-dropdown-item-sub">
                        {tool.subtitle}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Bar */}
      <div className="tools-dropdown-footer">
        <div className="tools-dropdown-privacy">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>100% Client-Side • No server upload</span>
        </div>

        <Link
          href="/tools"
          onClick={onClose}
          className="tools-dropdown-view-all"
        >
          <span>All Tools Hub</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
