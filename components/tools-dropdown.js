"use client";

import Link from "next/link";
import {
  UserCheck,
  Minimize2,
  Printer,
  FileText,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const TOOL_GROUPS = [
  {
    header: "Govt Exams & ID Photos",
    tools: [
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
    ],
  },
  {
    header: "Image & File Utilities",
    tools: [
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
        title: "SafeDocs PDF Toolkit",
        subtitle: "Merge PDFs, Photos to PDF, compress",
        href: "/tools/pdf",
        icon: FileText,
        badge: "FREE",
        badgeColor: "#047857",
        badgeBg: "#ecfdf5",
        iconColor: "#047857",
        iconBg: "#ecfdf5",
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
      aria-label="Free Online Web Tools Menu"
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
