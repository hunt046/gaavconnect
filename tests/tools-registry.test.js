import test from "node:test";
import assert from "node:assert/strict";
import { ONLINE_TOOLS, TOOL_CATEGORIES } from "../lib/tools-data.js";

test("Online Tools registry contains production-ready metadata", () => {
  assert.ok(Array.isArray(ONLINE_TOOLS), "ONLINE_TOOLS must be an array");
  assert.ok(ONLINE_TOOLS.length >= 4, "Must contain at least 4 active tools");

  const ids = new Set();
  const validCategorySlugs = new Set(["students", "documents", "print", "utilities"]);

  for (const tool of ONLINE_TOOLS) {
    // Unique ID
    assert.ok(tool.id && typeof tool.id === "string", "Tool ID must be string");
    assert.ok(!ids.has(tool.id), `Duplicate tool ID found: ${tool.id}`);
    ids.add(tool.id);

    // Required fields
    assert.ok(tool.title && tool.title.length > 5, `Tool ${tool.id} has valid title`);
    assert.ok(tool.shortTitle, `Tool ${tool.id} has shortTitle`);
    assert.ok(tool.tagline && tool.tagline.length > 10, `Tool ${tool.id} has tagline`);
    assert.ok(tool.href && tool.href.startsWith("/tools/"), `Tool ${tool.id} href must start with /tools/`);
    assert.ok(tool.iconName, `Tool ${tool.id} has iconName`);
    assert.ok(validCategorySlugs.has(tool.categorySlug), `Tool ${tool.id} categorySlug is valid`);
    assert.ok(tool.color && tool.bgColor && tool.borderColor, `Tool ${tool.id} has styling tokens`);

    // Features list
    assert.ok(Array.isArray(tool.features) && tool.features.length >= 3, `Tool ${tool.id} has at least 3 features`);
  }
});

test("Tool categories match expected filters", () => {
  assert.ok(Array.isArray(TOOL_CATEGORIES), "TOOL_CATEGORIES must be an array");
  const catIds = TOOL_CATEGORIES.map((c) => c.id);
  assert.ok(catIds.includes("all"), "Categories include 'all'");
  assert.ok(catIds.includes("students"), "Categories include 'students'");
  assert.ok(catIds.includes("documents"), "Categories include 'documents'");
  assert.ok(catIds.includes("print"), "Categories include 'print'");
  assert.ok(catIds.includes("utilities"), "Categories include 'utilities'");
});
