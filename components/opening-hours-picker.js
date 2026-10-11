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
  const [, setActivePreset] = useState("");

  function getDayPeriods(dayKey) {
    const list = value?.[dayKey];
    return Array.isArray(list) ? list : [];
  }

  function handleDayToggle(dayKey, shouldOpen) {
    const current = { ...(value || {}) };
    if (shouldOpen) {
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
    <div className="ohp-root">
      {/* 1. Quick Presets Bar */}
      <div className="ohp-presets-row">
        <span className="ohp-presets-label">⚡ Quick Schedules:</span>
        <div className="ohp-presets-group">
          <button
            type="button"
            onClick={() => applyPreset("standard_mon_sat")}
            className="ohp-preset-btn"
          >
            Mon–Sat (9 AM–9 PM)
          </button>
          <button
            type="button"
            onClick={() => applyPreset("all_days")}
            className="ohp-preset-btn"
          >
            Copy Mon to All Days
          </button>
          <button
            type="button"
            onClick={() => applyPreset("open_247")}
            className="ohp-preset-btn"
          >
            Open 24/7
          </button>
          <button
            type="button"
            onClick={() => applyPreset("clear_all")}
            className="ohp-preset-btn reset"
          >
            Reset
          </button>
        </div>
      </div>

      {/* 2. Days List: Strict Horizontal Rows */}
      <div className="ohp-days-list">
        {WEEK_DAYS.map(([dayKey, dayLabel]) => {
          const periods = getDayPeriods(dayKey);
          const isOpen = periods.length > 0;
          const openTime = periods[0]?.open || DEFAULT_OPEN;
          const closeTime = periods[0]?.close || DEFAULT_CLOSE;
          const is24h = openTime === "00:00" && (closeTime === "23:59" || closeTime === "24:00");

          return (
            <div
              key={dayKey}
              className={`ohp-row ${isOpen ? "is-open" : "is-closed"}`}
            >
              {/* Day Checkbox & Name (Horizontal) */}
              <label
                htmlFor={`ohp-chk-${dayKey}`}
                className="ohp-day-col"
              >
                <input
                  id={`ohp-chk-${dayKey}`}
                  type="checkbox"
                  checked={isOpen}
                  onChange={(e) => handleDayToggle(dayKey, e.target.checked)}
                  className="ohp-checkbox"
                />
                <span className={`ohp-day-name ${isOpen ? "" : "closed"}`}>
                  {dayLabel}
                </span>
              </label>

              {/* Time Controls (Horizontal) */}
              {isOpen ? (
                <div className="ohp-times-col">
                  <div className="ohp-time-pair">
                    <span className="ohp-time-sublabel">Open</span>
                    <input
                      type="time"
                      value={openTime}
                      disabled={is24h}
                      onChange={(e) => handleTimeChange(dayKey, "open", e.target.value)}
                      className="ohp-time-input"
                    />
                  </div>

                  <span className="ohp-to-sep">to</span>

                  <div className="ohp-time-pair">
                    <span className="ohp-time-sublabel">Close</span>
                    <input
                      type="time"
                      value={closeTime}
                      disabled={is24h}
                      onChange={(e) => handleTimeChange(dayKey, "close", e.target.value)}
                      className="ohp-time-input"
                    />
                  </div>

                  <button
                    type="button"
                    title={is24h ? "Revert to standard hours" : "Set open 24 hours"}
                    onClick={() => {
                      if (is24h) {
                        handleTimeChange(dayKey, "open", DEFAULT_OPEN);
                        handleTimeChange(dayKey, "close", DEFAULT_CLOSE);
                      } else {
                        handleTimeChange(dayKey, "open", "00:00");
                        handleTimeChange(dayKey, "close", "23:59");
                      }
                    }}
                    className={`ohp-btn-24h ${is24h ? "active" : ""}`}
                  >
                    {is24h ? "24h ✓" : "24h"}
                  </button>
                </div>
              ) : (
                <div className="ohp-times-col closed-state">
                  <span className="ohp-closed-badge">Closed</span>
                  <button
                    type="button"
                    onClick={() => handleDayToggle(dayKey, true)}
                    className="ohp-open-day-btn"
                  >
                    + Open
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Live Formatted Summary Bar */}
      <div className="ohp-summary-box">
        <span style={{ fontWeight: 700, fontSize: "11px" }}>🕒 Schedule:</span>
        <span style={{ fontWeight: 500, fontSize: "11px" }}>{formatWeeklySummary(value)}</span>
      </div>

      {/* 4. Notes */}
      {showNotes && (
        <div className="ohp-notes-box">
          <label className="ohp-notes-label">
            Opening Hours Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => onNotesChange?.(e.target.value)}
            placeholder="e.g. Lunch break 2 PM – 4 PM, Open on festival days, etc."
            maxLength={500}
            className="ohp-notes-input"
          />
        </div>
      )}
    </div>
  );
}
