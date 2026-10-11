"use client";

import { useState } from "react";

export const WEEK_DAYS = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
  ["saturday", "Saturday"],
  ["sunday", "Sunday"],
];

const DEFAULT_OPEN = "09:00";
const DEFAULT_CLOSE = "21:00";

/**
 * Format a 24-hour time "09:00" into "9:00 AM" for display
 */
export function formatTime12(timeStr) {
  if (!timeStr || !timeStr.includes(":")) return "";
  const [hStr, mStr] = timeStr.split(":");
  let h = parseInt(hStr, 10);
  const m = mStr || "00";
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

/**
 * Format weekly hours into a human-readable summary
 */
export function formatWeeklySummary(weekly = {}) {
  const openDays = [];
  let commonHours = null;
  let allSame = true;

  for (const [dayKey, dayLabel] of WEEK_DAYS) {
    const periods = weekly[dayKey];
    if (periods && periods.length > 0) {
      const pText = `${formatTime12(periods[0].open)} – ${formatTime12(periods[0].close)}`;
      openDays.push(dayLabel.slice(0, 3));
      if (commonHours === null) {
        commonHours = pText;
      } else if (commonHours !== pText) {
        allSame = false;
      }
    }
  }

  if (openDays.length === 0) return "Closed all week";
  if (openDays.length === 7 && allSame && commonHours) {
    return `Open Every Day: ${commonHours}`;
  }
  if (openDays.length === 6 && !weekly.sunday?.length && allSame && commonHours) {
    return `Mon – Sat: ${commonHours} · Sun: Closed`;
  }
  return `${openDays.join(", ")} · Hours vary`;
}

export default function OpeningHoursPicker({
  value = {},
  notes = "",
  onChange,
  onNotesChange,
  showNotes = true,
}) {
  const [activePreset, setActivePreset] = useState("");

  // Helper to ensure each day has an array or empty array
  function getDayPeriods(dayKey) {
    const list = value?.[dayKey];
    return Array.isArray(list) ? list : [];
  }

  function handleDayToggle(dayKey, shouldOpen) {
    const current = { ...(value || {}) };
    if (shouldOpen) {
      // Default to 09:00 - 21:00 or copy previous day
      const prevDay = WEEK_DAYS.find(([k]) => k !== dayKey && current[k]?.length > 0);
      const template = prevDay && current[prevDay[0]]?.[0]
        ? { ...current[prevDay[0]][0] }
        : { open: DEFAULT_OPEN, close: DEFAULT_CLOSE };
      current[dayKey] = [template];
    } else {
      current[dayKey] = [];
    }
    onChange?.(current);
  }

  function handleTimeChange(dayKey, field, timeVal) {
    const current = { ...(value || {}) };
    const periods = current[dayKey] && current[dayKey].length > 0
      ? [...current[dayKey]]
      : [{ open: DEFAULT_OPEN, close: DEFAULT_CLOSE }];

    periods[0] = {
      ...periods[0],
      [field]: timeVal,
    };
    current[dayKey] = periods;
    onChange?.(current);
  }

  function applyPreset(presetType) {
    setActivePreset(presetType);
    const updated = {};

    if (presetType === "standard_mon_sat") {
      for (const [dayKey] of WEEK_DAYS) {
        if (dayKey === "sunday") {
          updated[dayKey] = [];
        } else {
          updated[dayKey] = [{ open: "09:00", close: "21:00" }];
        }
      }
    } else if (presetType === "all_days") {
      const monPeriods = value?.monday?.[0] || { open: "09:00", close: "21:00" };
      for (const [dayKey] of WEEK_DAYS) {
        updated[dayKey] = [{ open: monPeriods.open, close: monPeriods.close }];
      }
    } else if (presetType === "open_247") {
      for (const [dayKey] of WEEK_DAYS) {
        updated[dayKey] = [{ open: "00:00", close: "23:59" }];
      }
    } else if (presetType === "clear_all") {
      for (const [dayKey] of WEEK_DAYS) {
        updated[dayKey] = [];
      }
    }

    onChange?.(updated);
  }

  return (
    <div className="w-full space-y-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      {/* Quick Action Presets Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
        <span className="text-xs font-semibold text-slate-700">Quick Schedules:</span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset("standard_mon_sat")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-emerald-800 transition"
          >
            ⚡ Mon–Sat (9 AM–9 PM)
          </button>
          <button
            type="button"
            onClick={() => applyPreset("all_days")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-emerald-800 transition"
          >
            ⚡ Copy Monday to All Days
          </button>
          <button
            type="button"
            onClick={() => applyPreset("open_247")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-800 transition"
          >
            🏪 Open 24/7
          </button>
          <button
            type="button"
            onClick={() => applyPreset("clear_all")}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Days Rows */}
      <div className="space-y-2">
        {WEEK_DAYS.map(([dayKey, dayLabel]) => {
          const periods = getDayPeriods(dayKey);
          const isOpen = periods.length > 0;
          const openTime = periods[0]?.open || DEFAULT_OPEN;
          const closeTime = periods[0]?.close || DEFAULT_CLOSE;
          const is24h = openTime === "00:00" && (closeTime === "23:59" || closeTime === "24:00");

          return (
            <div
              key={dayKey}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border p-2.5 transition ${
                isOpen
                  ? "border-emerald-200/90 bg-white shadow-xs"
                  : "border-slate-200/70 bg-slate-100/60 opacity-80"
              }`}
            >
              {/* Day Name & Toggle */}
              <div className="flex items-center gap-3 min-w-[130px]">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isOpen}
                    onChange={(e) => handleDayToggle(dayKey, e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className={`text-sm font-semibold ${isOpen ? "text-slate-900" : "text-slate-500 line-through"}`}>
                    {dayLabel}
                  </span>
                </label>
              </div>

              {/* Time Pickers or Closed state */}
              {isOpen ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">From</span>
                    <input
                      type="time"
                      value={openTime}
                      disabled={is24h}
                      onChange={(e) => handleTimeChange(dayKey, "open", e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 shadow-2xs outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 disabled:opacity-50"
                    />
                  </div>

                  <span className="text-xs font-medium text-slate-400">to</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">To</span>
                    <input
                      type="time"
                      value={closeTime}
                      disabled={is24h}
                      onChange={(e) => handleTimeChange(dayKey, "close", e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 shadow-2xs outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 disabled:opacity-50"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (is24h) {
                        handleTimeChange(dayKey, "open", DEFAULT_OPEN);
                        handleTimeChange(dayKey, "close", DEFAULT_CLOSE);
                      } else {
                        handleTimeChange(dayKey, "open", "00:00");
                        handleTimeChange(dayKey, "close", "23:59");
                      }
                    }}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                      is24h
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {is24h ? "24 Hours ✓" : "24h"}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    Closed
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDayToggle(dayKey, true)}
                    className="text-xs font-medium text-emerald-700 hover:underline"
                  >
                    + Open this day
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Real-Time Formatted Summary */}
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs text-emerald-900 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-emerald-700 font-bold">🕒 Hours Summary:</span>
          <span className="font-medium">{formatWeeklySummary(value)}</span>
        </div>
      </div>

      {/* Optional Schedule Notes */}
      {showNotes && (
        <div className="pt-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Opening Hours Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => onNotesChange?.(e.target.value)}
            placeholder="e.g. Lunch break 2:00 PM – 4:00 PM, Open on Public Holidays, etc."
            maxLength={500}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 placeholder:text-slate-400"
          />
        </div>
      )}
    </div>
  );
}
