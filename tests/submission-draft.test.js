import test from "node:test";
import assert from "node:assert/strict";

import {
  SUBMISSION_DRAFT_MAX_AGE_MS,
  deserializeSubmissionDraft,
  hasMeaningfulDraftContent,
  mergeSubmissionDraftForm,
  serializeSubmissionDraft,
} from "../lib/business/submission-draft.js";

const DEFAULT_FORM = {
  businessName: "",
  tagline: "",
  businessType: "restaurant",
  category: "",
  categoryName: "",
  location: "",
  locationName: "",
  sameAsPhone: true,
  amenities: [],
  openingHoursWeekly: {
    monday: [{ open: "09:00", close: "21:00" }],
    sunday: [],
  },
  description: "",
};

test("hasMeaningfulDraftContent ignores blank defaults and detects real inputs or submission ID", () => {
  assert.equal(hasMeaningfulDraftContent(DEFAULT_FORM, ""), false);
  assert.equal(hasMeaningfulDraftContent(DEFAULT_FORM, "invalid-id"), false);
  assert.equal(hasMeaningfulDraftContent(DEFAULT_FORM, "6b1aea0ee0b51f4fd52c9a15"), true);
  assert.equal(
    hasMeaningfulDraftContent({ ...DEFAULT_FORM, businessName: "Sai Dhaba" }, ""),
    true
  );
  assert.equal(
    hasMeaningfulDraftContent({ ...DEFAULT_FORM, amenities: ["Free Wi-Fi"] }, ""),
    true
  );
});

test("serializeSubmissionDraft and deserializeSubmissionDraft round-trip valid drafts cleanly", () => {
  const now = 1_796_900_000_000;
  const raw = serializeSubmissionDraft({
    now,
    selectedPlanCode: "featured_annual",
    savedSubmissionId: "6b1aea0ee0b51f4fd52c9a15",
    form: {
      ...DEFAULT_FORM,
      businessName: "Om Hotel",
      sameAsPhone: false,
      amenities: ["Car & Bike Parking"],
      openingHoursWeekly: {
        monday: [{ open: "08:00", close: "22:00" }],
        sunday: [{ open: "10:00", close: "14:00" }],
      },
    },
  });

  const restored = deserializeSubmissionDraft(raw, DEFAULT_FORM, now + 60_000);
  assert.ok(restored);
  assert.equal(restored.selectedPlanCode, "featured_annual");
  assert.equal(restored.savedSubmissionId, "6b1aea0ee0b51f4fd52c9a15");
  assert.equal(restored.form.businessName, "Om Hotel");
  assert.equal(restored.form.sameAsPhone, false);
  assert.deepEqual(restored.form.amenities, ["Car & Bike Parking"]);
  assert.deepEqual(restored.form.openingHoursWeekly.sunday, [{ open: "10:00", close: "14:00" }]);
});

test("deserializeSubmissionDraft rejects expired, malformed, or empty drafts cleanly", () => {
  const now = 1_796_900_000_000;
  const raw = serializeSubmissionDraft({
    now,
    selectedPlanCode: "verified_annual",
    savedSubmissionId: "",
    form: { ...DEFAULT_FORM, businessName: "Old Draft" },
  });

  assert.equal(
    deserializeSubmissionDraft(raw, DEFAULT_FORM, now + SUBMISSION_DRAFT_MAX_AGE_MS + 1000),
    null
  );
  assert.equal(deserializeSubmissionDraft("{not-json", DEFAULT_FORM, now), null);
  assert.equal(
    deserializeSubmissionDraft(
      serializeSubmissionDraft({ now, selectedPlanCode: "verified_annual", savedSubmissionId: "", form: DEFAULT_FORM }),
      DEFAULT_FORM,
      now
    ),
    null
  );
});

test("mergeSubmissionDraftForm sanitizes unknown/tampered fields and malformed types", () => {
  const merged = mergeSubmissionDraftForm(DEFAULT_FORM, {
    businessName: "Clean Name",
    sameAsPhone: "tampered_string",
    amenities: ["Valid", 123, null],
    openingHoursWeekly: {
      monday: [{ open: "09:00", close: "18:00" }, { bad: true }],
      sunday: "not-an-array",
    },
    __proto__: { polluted: true },
    unexpectedField: "ignored",
  });

  assert.equal(merged.businessName, "Clean Name");
  assert.equal(merged.sameAsPhone, true);
  assert.deepEqual(merged.amenities, ["Valid"]);
  assert.deepEqual(merged.openingHoursWeekly.monday, [{ open: "09:00", close: "18:00" }]);
  assert.deepEqual(merged.openingHoursWeekly.sunday, []);
  assert.equal("unexpectedField" in merged, false);
});
