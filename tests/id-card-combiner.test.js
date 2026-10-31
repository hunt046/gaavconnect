import { test } from "node:test";
import assert from "node:assert/strict";
import { ONLINE_TOOLS } from "../lib/tools-data.js";
import {
  ID_CARD_COMBINER_KEYWORDS,
  ID_CARD_COMBINER_SPECS,
  ID_CARD_COMBINER_FAQS,
  ID_CARD_COMBINER_HOWTO,
} from "../lib/seo/keywords.js";

test("Aadhaar / ID Card Combiner: Registry verification", () => {
  const tool = ONLINE_TOOLS.find((t) => t.id === "id-card-combiner");
  assert.ok(tool, "id-card-combiner must be registered in ONLINE_TOOLS");
  assert.equal(tool.href, "/tools/id-card-combiner");
  assert.equal(tool.categorySlug, "print");
  assert.equal(tool.iconName, "CreditCard");
  assert.ok(tool.title.includes("Aadhaar"), "Title should reference Aadhaar");
  assert.ok(tool.features.length >= 4, "Must have 4+ features");
});

test("Aadhaar / ID Card Combiner: SEO Keywords verification", () => {
  assert.ok(ID_CARD_COMBINER_KEYWORDS.length >= 20, "Must have 20+ keywords");
  assert.ok(
    ID_CARD_COMBINER_KEYWORDS.includes("aadhaar card front and back combiner online"),
    "Must include primary English keyword"
  );
  assert.ok(
    ID_CARD_COMBINER_KEYWORDS.includes("combine aadhar card front and back in one page"),
    "Must include high-intent phrase"
  );
  assert.ok(
    ID_CARD_COMBINER_KEYWORDS.includes("आधार कार्ड दोन्ही बाजू एका पानावर जोडणे"),
    "Must include Marathi Devanagari keyword"
  );
});

test("Aadhaar / ID Card Combiner: Specs matrix verification", () => {
  assert.ok(ID_CARD_COMBINER_SPECS.length >= 4, "Must have 4+ specs rows");
  const aadhaar = ID_CARD_COMBINER_SPECS.find((s) => s.exam.includes("Aadhaar"));
  assert.ok(aadhaar, "Aadhaar spec must exist");
  assert.ok(aadhaar.photo.includes("85.6"), "Must mention standard CR80 width");

  const pan = ID_CARD_COMBINER_SPECS.find((s) => s.exam.includes("PAN"));
  assert.ok(pan, "PAN card spec must exist");
});

test("Aadhaar / ID Card Combiner: Bilingual FAQs verification", () => {
  assert.ok(ID_CARD_COMBINER_FAQS.length >= 4, "Must have 4+ FAQs");
  for (const faq of ID_CARD_COMBINER_FAQS) {
    assert.ok(faq.question && faq.question.length > 5, "English question must be defined");
    assert.ok(faq.questionMr && faq.questionMr.length > 5, "Marathi question must be defined");
    assert.ok(faq.answer && faq.answer.length > 20, "English answer must be defined");
    assert.ok(faq.answerMr && faq.answerMr.length > 20, "Marathi answer must be defined");
  }
});

test("Aadhaar / ID Card Combiner: HowTo steps verification", () => {
  assert.equal(ID_CARD_COMBINER_HOWTO.length, 3, "Must have 3 steps");
  for (const step of ID_CARD_COMBINER_HOWTO) {
    assert.ok(step.step >= 1 && step.step <= 3);
    assert.ok(step.name && step.nameMr);
    assert.ok(step.text && step.textMr);
  }
});
