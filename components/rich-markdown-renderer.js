"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Calendar,
  Compass,
  Mountain,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Building,
  Car,
  Footprints,
  ShieldAlert,
} from "lucide-react";

/**
 * Returns an appropriate Lucide icon for a metadata key.
 */
function getIconForKey(key = "") {
  const lower = key.toLowerCase();
  if (lower.includes("location") || lower.includes("address") || lower.includes("venue")) {
    return <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("duration") || lower.includes("time") || lower.includes("timing") || lower.includes("hours")) {
    return <Clock className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("season") || lower.includes("month") || lower.includes("when") || lower.includes("date")) {
    return <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("difficulty") || lower.includes("level") || lower.includes("altitude") || lower.includes("height")) {
    return <Mountain className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("activity") || lower.includes("highlight") || lower.includes("feature")) {
    return <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("city") || lower.includes("destination") || lower.includes("town")) {
    return <Building className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("reach") || lower.includes("route") || lower.includes("distance") || lower.includes("transport")) {
    return <Car className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("trek") || lower.includes("trail") || lower.includes("walk")) {
    return <Footprints className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (lower.includes("tip") || lower.includes("caution") || lower.includes("safety")) {
    return <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />;
  }
  return <Compass className="w-4 h-4 text-emerald-600 shrink-0" />;
}

/**
 * Parses inline formatting: **bold**, *italic*, [link](url)
 */
function renderInline(text = "") {
  if (!text) return null;

  // Pattern matches links: [label](url), bold: **text**, italic: *text*
  const tokens = [];
  const regex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.substring(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("[") && token.includes("](")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isExternal = href.startsWith("http");
        tokens.push(
          <a
            key={match.index}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="text-emerald-700 underline hover:text-emerald-800 font-medium"
          >
            {label}
          </a>
        );
      } else {
        tokens.push(token);
      }
    } else if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={match.index} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      tokens.push(
        <em key={match.index} className="italic text-slate-800">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      tokens.push(token);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.substring(lastIndex));
  }

  return tokens.length > 0 ? tokens : text;
}

/**
 * RichMarkdownRenderer
 * Parses markdown into beautiful modern UI components without raw hashtags or markdown syntax.
 */
export default function RichMarkdownRenderer({ content = "" }) {
  if (!content || typeof content !== "string") return null;

  // Normalize line breaks
  const rawLines = content.replace(/\r\n/g, "\n").split("\n");

  const elements = [];
  let currentList = [];
  let currentListType = null; // 'kv' (key-value cards) | 'bullet' (tips/bullets) | 'ordered' (numbered)
  let keyCounter = 0;

  function flushList() {
    if (currentList.length === 0) return;

    if (currentListType === "kv") {
      // Render as a sleek grid of metadata spec cards
      elements.push(
        <div
          key={`list-${keyCounter++}`}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-5"
        >
          {currentList.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 bg-slate-50/90 hover:bg-emerald-50/50 transition-colors border border-slate-200/80 rounded-xl p-3.5 shadow-xs"
            >
              <div className="p-1.5 rounded-lg bg-white border border-slate-200/70 shadow-2xs mt-0.5">
                {getIconForKey(item.key)}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold text-slate-900 tracking-wide block uppercase">
                  {item.key}
                </span>
                <span className="text-sm text-slate-700 leading-snug mt-0.5 block break-words">
                  {renderInline(item.value)}
                </span>
              </div>
            </div>
          ))}
        </div>
      );
    } else if (currentListType === "ordered") {
      // Numbered step sequence
      elements.push(
        <ol key={`list-${keyCounter++}`} className="space-y-3 my-4">
          {currentList.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-150 shadow-2xs"
            >
              <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {item.number || idx + 1}
              </span>
              <div className="text-sm sm:text-base text-slate-700 leading-relaxed flex-1">
                {renderInline(item.text)}
              </div>
            </li>
          ))}
        </ol>
      );
    } else {
      // General bullet checklist
      elements.push(
        <div
          key={`list-${keyCounter++}`}
          className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-4 sm:p-5 my-5 space-y-3"
        >
          {currentList.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <div className="text-sm sm:text-base text-slate-700 leading-relaxed flex-1">
                {renderInline(item.text)}
              </div>
            </div>
          ))}
        </div>
      );
    }

    currentList = [];
    currentListType = null;
  }

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    const trimmed = rawLine.trim();

    // 1. Empty lines trigger list flushes
    if (!trimmed) {
      flushList();
      continue;
    }

    // 2. Horizontal divider: --- or ***
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      flushList();
      elements.push(
        <div key={`hr-${keyCounter++}`} className="my-7 border-t border-slate-200/80" />
      );
      continue;
    }

    // 3. Headings:
    // # H1
    if (/^#\s+/.test(trimmed)) {
      flushList();
      const title = trimmed.replace(/^#\s+/, "");
      elements.push(
        <h1
          key={`h1-${keyCounter++}`}
          className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-6 mb-3"
        >
          {renderInline(title)}
        </h1>
      );
      continue;
    }

    // ## H2
    if (/^##\s+/.test(trimmed)) {
      flushList();
      const title = trimmed.replace(/^##\s+/, "");
      elements.push(
        <div key={`h2-wrap-${keyCounter++}`} className="pt-6 pb-2 mb-3 first:pt-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="w-2.5 h-6 bg-emerald-600 rounded-full inline-block shrink-0" />
            <span>{renderInline(title)}</span>
          </h2>
        </div>
      );
      continue;
    }

    // ### H3
    if (/^###\s+/.test(trimmed)) {
      flushList();
      const title = trimmed.replace(/^###\s+/, "");
      elements.push(
        <h3
          key={`h3-${keyCounter++}`}
          className="text-base sm:text-lg font-bold text-slate-800 mt-5 mb-2 flex items-center gap-2"
        >
          <span className="text-emerald-600 font-extrabold">✦</span>
          <span>{renderInline(title)}</span>
        </h3>
      );
      continue;
    }

    // Special: Numbered Heading like **4. Anjani Mata Temple** or 3. Upper Plateau and Seeta Sarovar
    const numberedHeadingMatch = trimmed.match(/^(\*\*?)?(\d+)\.\s+([^*]+?)(\*\*?)?$/);
    if (numberedHeadingMatch && numberedHeadingMatch[3].length < 80 && !trimmed.includes(":")) {
      flushList();
      const num = numberedHeadingMatch[2];
      const title = numberedHeadingMatch[3].trim();
      elements.push(
        <div
          key={`sub-heading-${keyCounter++}`}
          className="flex items-center gap-3 mt-6 mb-2.5 bg-slate-50 border border-slate-200/70 rounded-xl px-4 py-2.5 shadow-2xs"
        >
          <span className="w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {num}
          </span>
          <h4 className="text-sm sm:text-base font-bold text-slate-900">
            {renderInline(title)}
          </h4>
        </div>
      );
      continue;
    }

    // Standalone bold heading: **Some Heading Title**
    const boldHeadingMatch = trimmed.match(/^\*\*([^*]+)\*\*$/);
    if (boldHeadingMatch && boldHeadingMatch[1].length < 80 && !/[.!?]$/.test(boldHeadingMatch[1])) {
      flushList();
      elements.push(
        <h3
          key={`bold-h-${keyCounter++}`}
          className="text-base sm:text-lg font-bold text-slate-900 mt-5 mb-2 flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block shrink-0" />
          <span>{renderInline(boldHeadingMatch[1].trim())}</span>
        </h3>
      );
      continue;
    }

    // 4. Bullet lists: e.g. - **Key:** Value, - **Key**: Value, or - Plain text
    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      const itemContent = bulletMatch[1].trim();

      // Check if it's a Key-Value pair like **Location:** Anjaneri or **Location**: Anjaneri
      const kvMatch = itemContent.match(/^\*\*([^*:]+)(?::\*\*|\*\*:\s*)\s*(.+)$/);

      if (kvMatch) {
        if (currentListType && currentListType !== "kv") {
          flushList();
        }
        currentListType = "kv";
        currentList.push({ key: kvMatch[1].trim(), value: kvMatch[2].trim() });
      } else {
        if (currentListType && currentListType !== "bullet") {
          flushList();
        }
        currentListType = "bullet";
        currentList.push({ text: itemContent });
      }
      continue;
    }

    // 5. Ordered lists: e.g. 1. Item text
    const orderedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      if (currentListType && currentListType !== "ordered") {
        flushList();
      }
      currentListType = "ordered";
      currentList.push({
        number: orderedMatch[1],
        text: orderedMatch[2].trim(),
      });
      continue;
    }

    // 6. Blockquotes: > quote text
    if (/^>\s+/.test(trimmed)) {
      flushList();
      const quote = trimmed.replace(/^>\s+/, "");
      elements.push(
        <div
          key={`quote-${keyCounter++}`}
          className="border-l-4 border-emerald-600 bg-emerald-50/60 p-4 rounded-r-xl my-4 text-slate-800 italic text-sm sm:text-base leading-relaxed"
        >
          {renderInline(quote)}
        </div>
      );
      continue;
    }

    // 7. Regular paragraph
    flushList();
    elements.push(
      <p
        key={`p-${keyCounter++}`}
        className="text-slate-700 leading-relaxed text-sm sm:text-base mb-3.5 font-normal"
      >
        {renderInline(trimmed)}
      </p>
    );
  }

  // Final list flush
  flushList();

  return <div className="rich-article-content space-y-1">{elements}</div>;
}
