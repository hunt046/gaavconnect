export const SUBMISSION_DRAFT_STORAGE_KEY = "gaavconnect_business_submission_draft_v1";
export const SUBMISSION_DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const VALID_PLAN_CODES = new Set(["verified_annual", "featured_annual"]);
const TRACKED_TEXT_FIELDS = [
  "businessName",
  "tagline",
  "category",
  "location",
  "line1",
  "line2",
  "area",
  "taluka",
  "postalCode",
  "contactName",
  "phone",
  "alternatePhone",
  "whatsapp",
  "email",
  "website",
  "instagram",
  "facebook",
  "establishedYear",
  "openingHoursNotes",
  "coverImageUrl",
  "logoUrl",
  "description",
  "services",
  "serviceAreas",
  "message",
];

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Determine whether the form contains user-entered data worth keeping across refreshes.
 */
export function hasMeaningfulDraftContent(form, savedSubmissionId = "") {
  if (savedSubmissionId && /^[a-f\d]{24}$/i.test(String(savedSubmissionId).trim())) {
    return true;
  }
  if (!isPlainObject(form)) return false;

  for (const field of TRACKED_TEXT_FIELDS) {
    if (String(form[field] || "").trim().length > 0) {
      return true;
    }
  }

  if (Array.isArray(form.amenities) && form.amenities.length > 0) {
    return true;
  }

  return false;
}

/**
 * Merge a persisted partial form object cleanly onto defaults so missing or legacy keys never crash UI inputs.
 */
export function mergeSubmissionDraftForm(defaults, rawForm) {
  if (!isPlainObject(rawForm)) return defaults;

  const merged = { ...defaults };
  for (const [key, defaultValue] of Object.entries(defaults)) {
    if (!(key in rawForm)) continue;
    const candidate = rawForm[key];

    if (key === "openingHoursWeekly") {
      if (isPlainObject(candidate)) {
        const nextWeekly = { ...defaultValue };
        for (const day of Object.keys(defaultValue)) {
          if (Array.isArray(candidate[day])) {
            nextWeekly[day] = candidate[day]
              .filter(
                (slot) =>
                  isPlainObject(slot) &&
                  typeof slot.open === "string" &&
                  typeof slot.close === "string"
              )
              .map((slot) => ({ open: slot.open, close: slot.close }));
          }
        }
        merged.openingHoursWeekly = nextWeekly;
      }
      continue;
    }

    if (Array.isArray(defaultValue)) {
      if (Array.isArray(candidate)) {
        merged[key] = candidate.filter((item) => typeof item === "string");
      }
      continue;
    }

    if (typeof defaultValue === "boolean") {
      if (typeof candidate === "boolean") {
        merged[key] = candidate;
      }
      continue;
    }

    if (typeof candidate === "string" || typeof candidate === "number") {
      merged[key] = String(candidate);
    }
  }

  return merged;
}

/**
 * Serialize a draft payload with version metadata and timestamp.
 */
export function serializeSubmissionDraft({ form, selectedPlanCode, savedSubmissionId, now = Date.now() }) {
  const safePlan = VALID_PLAN_CODES.has(selectedPlanCode) ? selectedPlanCode : "verified_annual";
  const safeSubId =
    savedSubmissionId && /^[a-f\d]{24}$/i.test(String(savedSubmissionId).trim())
      ? String(savedSubmissionId).trim()
      : "";

  return JSON.stringify({
    version: 1,
    updatedAt: Number(now) || Date.now(),
    selectedPlanCode: safePlan,
    savedSubmissionId: safeSubId,
    form,
  });
}

/**
 * Parse and validate a stored draft payload; returns null when invalid, empty, or expired.
 */
export function deserializeSubmissionDraft(rawJson, defaults, now = Date.now()) {
  if (!rawJson || typeof rawJson !== "string") return null;
  try {
    const parsed = JSON.parse(rawJson);
    if (!isPlainObject(parsed) || parsed.version !== 1) return null;

    const updatedAt = Number(parsed.updatedAt || 0);
    if (!updatedAt || now - updatedAt > SUBMISSION_DRAFT_MAX_AGE_MS) {
      return null;
    }

    const form = mergeSubmissionDraftForm(defaults, parsed.form);
    const savedSubmissionId =
      typeof parsed.savedSubmissionId === "string" && /^[a-f\d]{24}$/i.test(parsed.savedSubmissionId.trim())
        ? parsed.savedSubmissionId.trim()
        : "";
    const selectedPlanCode = VALID_PLAN_CODES.has(parsed.selectedPlanCode)
      ? parsed.selectedPlanCode
      : "verified_annual";

    if (!hasMeaningfulDraftContent(form, savedSubmissionId)) {
      return null;
    }

    return {
      form,
      savedSubmissionId,
      selectedPlanCode,
      updatedAt,
    };
  } catch {
    return null;
  }
}

export function loadSubmissionDraftFromStorage(defaults) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SUBMISSION_DRAFT_STORAGE_KEY);
    const restored = deserializeSubmissionDraft(raw, defaults);
    if (!restored && raw) {
      window.localStorage.removeItem(SUBMISSION_DRAFT_STORAGE_KEY);
    }
    return restored;
  } catch {
    return null;
  }
}

export function saveSubmissionDraftToStorage({ form, selectedPlanCode, savedSubmissionId }) {
  if (typeof window === "undefined") return;
  try {
    if (!hasMeaningfulDraftContent(form, savedSubmissionId)) {
      window.localStorage.removeItem(SUBMISSION_DRAFT_STORAGE_KEY);
      return;
    }
    const serialized = serializeSubmissionDraft({ form, selectedPlanCode, savedSubmissionId });
    window.localStorage.setItem(SUBMISSION_DRAFT_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota or private-mode access errors
  }
}

export function clearSubmissionDraftFromStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SUBMISSION_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
