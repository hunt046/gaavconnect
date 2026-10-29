"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  UserCheck,
  Minimize2,
  Printer,
  Sparkles,
  ArrowRight,
  X,
  Search,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { ONLINE_TOOLS, TOOL_CATEGORIES } from "@/lib/tools-data";

const ICON_MAP = {
  UserCheck,
  Minimize2,
  Printer,
  FileText,
};

export default function ToolsDrawer({ isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Handle escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const categories = TOOL_CATEGORIES;

  const filteredTools = ONLINE_TOOLS.filter((tool) => {
    const matchesSearch =
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || tool.categorySlug === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (!isOpen) return null;

  return (
    <div className="tools-drawer-overlay animate-fadeIn" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="tools-drawer-panel animate-slideInRight"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="tools-drawer-header">
          <div className="tools-drawer-title-wrap">
            <div className="tools-drawer-pill">
              <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
              <span>100% FREE CLIENT-SIDE UTILITIES</span>
            </div>
            <h2 className="tools-drawer-title">GaavConnect Online Tools</h2>
            <p className="tools-drawer-subtitle">
              Instant daily utilities that run 100% in your browser. Zero server uploads, maximum privacy.
            </p>
          </div>

          <button
            type="button"
            className="tools-drawer-close-btn"
            onClick={onClose}
            aria-label="Close tools drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Categories Bar */}
        <div className="tools-drawer-controls">
          <div className="tools-drawer-search-wrap">
            <Search className="w-4 h-4 text-slate-400 tools-search-icon" />
            <input
              type="text"
              placeholder="Search tools (e.g. MPSC, compress, passport, pdf)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="tools-drawer-search-input"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="tools-search-clear"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="tools-drawer-filter-pills" role="tablist">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`tools-filter-pill ${selectedCategory === cat.id ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat.id)}
                role="tab"
                aria-selected={selectedCategory === cat.id}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tools Cards Grid */}
        <div className="tools-drawer-body">
          {filteredTools.length > 0 ? (
            <div className="tools-drawer-cards">
              {filteredTools.map((tool) => {
                const IconComponent = ICON_MAP[tool.iconName] || Zap;
                return (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    onClick={onClose}
                    className="tools-drawer-card group"
                  >
                    <div className="tools-card-top">
                      <div
                        className="tools-card-icon-box"
                        style={{
                          backgroundColor: tool.bgColor,
                          borderColor: tool.borderColor,
                          color: tool.color,
                        }}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>

                      <div className="tools-card-badges">
                        <span className="tools-card-category">{tool.category}</span>
                        {tool.badge && (
                          <span className={`tools-card-badge badge-${tool.badgeType}`}>
                            {tool.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="tools-card-content">
                      <h3 className="tools-card-title group-hover:text-emerald-700 transition-colors">
                        {tool.title}
                      </h3>
                      <p className="tools-card-tagline">{tool.tagline}</p>
                    </div>

                    {/* Mini Features List */}
                    <ul className="tools-card-features">
                      {tool.features.map((feat, idx) => (
                        <li key={idx} className="tools-card-feat-item">
                          <span className="tools-feat-dot" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="tools-card-action">
                      <span className="tools-action-text">Launch Tool</span>
                      <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="tools-drawer-empty">
              <p>No tools found matching &ldquo;{searchQuery}&rdquo;</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="tools-empty-reset-btn"
              >
                Reset Search
              </button>
            </div>
          )}
        </div>

        {/* Footer Privacy Guarantee */}
        <div className="tools-drawer-footer">
          <div className="tools-privacy-badge">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>100% Client-Side Privacy:</strong> All file compression, cropping, and processing happens locally inside your browser. No files are ever uploaded to our servers.
            </span>
          </div>

          <Link href="/tools" onClick={onClose} className="tools-all-hub-link">
            <span>Browse Full Tools Directory ↗</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
