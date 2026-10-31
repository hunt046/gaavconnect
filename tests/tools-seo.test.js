import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PHOTO_RESIZER_KEYWORDS,
  PHOTO_RESIZER_SPECS,
  PHOTO_RESIZER_FAQS,
  PHOTO_RESIZER_HOWTO,
  IMAGE_COMPRESSOR_KEYWORDS,
  IMAGE_COMPRESSOR_SPECS,
  IMAGE_COMPRESSOR_FAQS,
  IMAGE_COMPRESSOR_HOWTO,
  PASSPORT_PHOTO_KEYWORDS,
  PASSPORT_PHOTO_SPECS,
  PASSPORT_PHOTO_FAQS,
  PASSPORT_PHOTO_HOWTO,
  TOOLS_HUB_KEYWORDS,
  TOOLS_HUB_FAQS,
  PDF_TOOL_KEYWORDS,
  PDF_TOOL_FAQS,
  SPEED_TEST_KEYWORDS,
  SPEED_TEST_SPECS,
  SPEED_TEST_FAQS,
  SPEED_TEST_HOWTO,
  ID_CARD_COMBINER_KEYWORDS,
  ID_CARD_COMBINER_SPECS,
  ID_CARD_COMBINER_FAQS,
  ID_CARD_COMBINER_HOWTO,
  MERGE_PDF_KEYWORDS,
  MERGE_PDF_HOWTO,
  MERGE_PDF_FAQS,
  COMPRESS_PDF_KEYWORDS,
  COMPRESS_PDF_HOWTO,
  COMPRESS_PDF_FAQS,
  JPG_TO_PDF_KEYWORDS,
  JPG_TO_PDF_HOWTO,
  JPG_TO_PDF_FAQS,
} from "../lib/seo/keywords.js";
import { ONLINE_TOOLS } from "../lib/tools-data.js";

test("Tools SEO: keywords arrays are defined with rich high-intent terms", () => {
  assert.ok(PHOTO_RESIZER_KEYWORDS.length >= 20, "Photo Resizer should have 20+ keywords");
  assert.ok(IMAGE_COMPRESSOR_KEYWORDS.length >= 15, "Image Compressor should have 15+ keywords");
  assert.ok(PASSPORT_PHOTO_KEYWORDS.length >= 15, "Passport Photo should have 15+ keywords");
  assert.ok(PDF_TOOL_KEYWORDS.length >= 20, "PDF Toolkit should have 20+ keywords");
  assert.ok(SPEED_TEST_KEYWORDS.length >= 20, "Speed Test should have 20+ keywords");
  assert.ok(ID_CARD_COMBINER_KEYWORDS.length >= 20, "ID Card Combiner should have 20+ keywords");
  assert.ok(TOOLS_HUB_KEYWORDS.length >= 10, "Tools Hub should have 10+ keywords");
  assert.ok(MERGE_PDF_KEYWORDS.length >= 15, "Merge PDF should have 15+ keywords");
  assert.ok(COMPRESS_PDF_KEYWORDS.length >= 15, "Compress PDF should have 15+ keywords");
  assert.ok(JPG_TO_PDF_KEYWORDS.length >= 10, "JPG to PDF should have 10+ keywords");

  // Check high-priority exam keywords
  assert.ok(PHOTO_RESIZER_KEYWORDS.includes("mpsc photo resizer"));
  assert.ok(PHOTO_RESIZER_KEYWORDS.includes("police bharti signature resize 20kb"));
  assert.ok(IMAGE_COMPRESSOR_KEYWORDS.includes("compress image to 50kb"));
  assert.ok(PASSPORT_PHOTO_KEYWORDS.includes("print 8 passport photos on 4x6 paper"));
  assert.ok(ID_CARD_COMBINER_KEYWORDS.includes("aadhaar card front and back combiner online"));
  assert.ok(MERGE_PDF_KEYWORDS.includes("merge pdf"));
  assert.ok(COMPRESS_PDF_KEYWORDS.includes("compress pdf under 2mb"));
});

test("Tools SEO: specs tables are defined for all tools", () => {
  assert.ok(PHOTO_RESIZER_SPECS.length >= 5, "Photo Resizer should have 5+ exam specs");
  assert.ok(IMAGE_COMPRESSOR_SPECS.length >= 4, "Image Compressor should have 4+ target size specs");
  assert.ok(PASSPORT_PHOTO_SPECS.length >= 3, "Passport Photo should have 3+ layout specs");
  assert.ok(SPEED_TEST_SPECS.length >= 4, "Speed Test should have 4+ specs");
  assert.ok(ID_CARD_COMBINER_SPECS.length >= 4, "ID Card Combiner should have 4+ specs");

  const policeBharti = PHOTO_RESIZER_SPECS.find((s) => s.exam.includes("Police Bharti"));
  assert.ok(policeBharti, "Police Bharti spec must be defined");
  assert.ok(policeBharti.photo.includes("160"), "Police Bharti photo must include 160px width");
  assert.ok(policeBharti.sign.includes("20 KB"), "Police Bharti sign must include 20 KB limit");
});

test("Tools SEO: bilingual FAQs are defined with English and Marathi content for Google featured snippets", () => {
  assert.ok(PHOTO_RESIZER_FAQS.length >= 4, "Photo Resizer should have 4+ FAQs");
  assert.ok(IMAGE_COMPRESSOR_FAQS.length >= 3, "Image Compressor should have 3+ FAQs");
  assert.ok(PASSPORT_PHOTO_FAQS.length >= 4, "Passport Photo should have 4+ FAQs");
  assert.ok(PDF_TOOL_FAQS.length >= 5, "PDF Toolkit should have 5+ FAQs");
  assert.ok(SPEED_TEST_FAQS.length >= 4, "Speed Test should have 4+ FAQs");
  assert.ok(ID_CARD_COMBINER_FAQS.length >= 4, "ID Card Combiner should have 4+ FAQs");
  assert.ok(TOOLS_HUB_FAQS.length >= 3, "Tools Hub should have 3+ FAQs");
  assert.ok(MERGE_PDF_FAQS.length >= 3, "Merge PDF should have 3+ FAQs");
  assert.ok(COMPRESS_PDF_FAQS.length >= 3, "Compress PDF should have 3+ FAQs");
  assert.ok(JPG_TO_PDF_FAQS.length >= 2, "JPG to PDF should have 2+ FAQs");

  // Verify bilingual completeness
  for (const faq of [...PHOTO_RESIZER_FAQS, ...SPEED_TEST_FAQS]) {
    assert.ok(faq.question && faq.question.length > 5, "FAQ question must be valid");
    assert.ok(faq.questionMr && faq.questionMr.length > 5, "FAQ Marathi question must be valid");
    assert.ok(faq.answer && faq.answer.length > 10, "FAQ answer must be valid");
    assert.ok(faq.answerMr && faq.answerMr.length > 10, "FAQ Marathi answer must be valid");
  }
});

test("Tools SEO: step-by-step HowTo guides are defined for all tools", () => {
  assert.equal(PHOTO_RESIZER_HOWTO.length, 3, "Photo resizer should have 3 steps");
  assert.equal(IMAGE_COMPRESSOR_HOWTO.length, 3, "Image compressor should have 3 steps");
  assert.equal(PASSPORT_PHOTO_HOWTO.length, 3, "Passport photo maker should have 3 steps");
  assert.equal(SPEED_TEST_HOWTO.length, 3, "Speed test should have 3 steps");
  assert.equal(ID_CARD_COMBINER_HOWTO.length, 3, "ID card combiner should have 3 steps");
  assert.equal(MERGE_PDF_HOWTO.length, 3, "Merge PDF should have 3 steps");
  assert.equal(COMPRESS_PDF_HOWTO.length, 3, "Compress PDF should have 3 steps");
  assert.equal(JPG_TO_PDF_HOWTO.length, 3, "JPG to PDF should have 3 steps");

  for (const step of PHOTO_RESIZER_HOWTO) {
    assert.ok(step.step >= 1 && step.step <= 3);
    assert.ok(step.name && step.text);
  }
});

test("Tools SEO: all online tools in registry have matching routes", () => {
  assert.equal(ONLINE_TOOLS.length, 6, "Should have 6 active tools");
  const expectedIds = ["photo-resizer", "image-compressor", "passport-photo", "pdf", "speed-test", "id-card-combiner"];
  for (const id of expectedIds) {
    const found = ONLINE_TOOLS.find((t) => t.id === id);
    assert.ok(found, `Tool with ID ${id} must exist in ONLINE_TOOLS`);
    assert.equal(found.href, `/tools/${id}`);
  }
});
