import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

const toolTrackSchema = z.object({
    toolId: z.string().max(50).default("pdf"),
    action: z.enum(["view", "operation", "download"]),
    toolType: z.enum(["merge", "img2pdf", "compress", "all"]).default("all"),
    fileCount: z.number().int().min(0).max(100).default(1),
    inputBytes: z.number().min(0).default(0),
    outputBytes: z.number().min(0).default(0),
    savedBytes: z.number().min(0).default(0),
    sessionId: z.string().max(64).optional().default(""),
});

test("Tool track schema validates page_view actions correctly", () => {
    const validView = toolTrackSchema.safeParse({
        toolId: "pdf",
        action: "view",
        toolType: "all",
    });
    assert.equal(validView.success, true);
    assert.equal(validView.data.action, "view");
    assert.equal(validView.data.toolId, "pdf");
});

test("Tool track schema validates merge operations with multiple files", () => {
    const validMerge = toolTrackSchema.safeParse({
        toolId: "pdf",
        action: "operation",
        toolType: "merge",
        fileCount: 4,
        inputBytes: 5200000,
        outputBytes: 4800000,
    });
    assert.equal(validMerge.success, true);
    assert.equal(validMerge.data.toolType, "merge");
    assert.equal(validMerge.data.fileCount, 4);
});

test("Tool track schema validates compress operations with saved bytes", () => {
    const validCompress = toolTrackSchema.safeParse({
        toolId: "pdf",
        action: "operation",
        toolType: "compress",
        fileCount: 1,
        inputBytes: 3500000,
        outputBytes: 1200000,
        savedBytes: 2300000,
    });
    assert.equal(validCompress.success, true);
    assert.equal(validCompress.data.toolType, "compress");
    assert.equal(validCompress.data.savedBytes, 2300000);
});

test("Tool track schema validates download actions", () => {
    const validDownload = toolTrackSchema.safeParse({
        toolId: "pdf",
        action: "download",
        toolType: "img2pdf",
        outputBytes: 980000,
    });
    assert.equal(validDownload.success, true);
    assert.equal(validDownload.data.action, "download");
    assert.equal(validDownload.data.toolType, "img2pdf");
});

test("Tool track schema rejects invalid actions or malicious payload", () => {
    const invalidAction = toolTrackSchema.safeParse({
        toolId: "pdf",
        action: "delete_everything",
    });
    assert.equal(invalidAction.success, false);

    const negativeBytes = toolTrackSchema.safeParse({
        toolId: "pdf",
        action: "operation",
        inputBytes: -500,
    });
    assert.equal(negativeBytes.success, false);
});
