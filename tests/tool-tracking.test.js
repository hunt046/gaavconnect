import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

const toolTrackSchema = z.object({
    toolId: z.string().max(50).default("pdf"),
    action: z.enum(["view", "operation", "download"]),
    toolType: z.string().max(50).default("all"),
    fileCount: z.number().int().min(0).max(100).default(1),
    inputBytes: z.number().min(0).default(0),
    outputBytes: z.number().min(0).default(0),
    savedBytes: z.number().min(0).default(0),
    sessionId: z.string().max(64).optional().default(""),
});

test("Tool track schema validates page_view actions correctly for all tools", () => {
    const validViewPdf = toolTrackSchema.safeParse({
        toolId: "pdf",
        action: "view",
        toolType: "all",
    });
    assert.equal(validViewPdf.success, true);
    assert.equal(validViewPdf.data.action, "view");
    assert.equal(validViewPdf.data.toolId, "pdf");

    const validViewResizer = toolTrackSchema.safeParse({
        toolId: "photo-resizer",
        action: "view",
        toolType: "photo",
    });
    assert.equal(validViewResizer.success, true);
    assert.equal(validViewResizer.data.toolId, "photo-resizer");
    assert.equal(validViewResizer.data.toolType, "photo");

    const validViewHub = toolTrackSchema.safeParse({
        toolId: "tools-hub",
        action: "view",
        toolType: "all",
    });
    assert.equal(validViewHub.success, true);
    assert.equal(validViewHub.data.toolId, "tools-hub");
});

test("Tool track schema validates Govt Exam Resizer operations and downloads", () => {
    const resizerOp = toolTrackSchema.safeParse({
        toolId: "photo-resizer",
        action: "operation",
        toolType: "sign",
        fileCount: 1,
        inputBytes: 850000,
        outputBytes: 18500,
        savedBytes: 831500,
    });
    assert.equal(resizerOp.success, true);
    assert.equal(resizerOp.data.toolId, "photo-resizer");
    assert.equal(resizerOp.data.toolType, "sign");
    assert.equal(resizerOp.data.savedBytes, 831500);

    const resizerDl = toolTrackSchema.safeParse({
        toolId: "photo-resizer",
        action: "download",
        toolType: "photo",
        outputBytes: 42000,
    });
    assert.equal(resizerDl.success, true);
    assert.equal(resizerDl.data.action, "download");
});

test("Tool track schema validates Target KB Image Compressor operations and batch downloads", () => {
    const compressOp = toolTrackSchema.safeParse({
        toolId: "image-compressor",
        action: "operation",
        toolType: "compress",
        fileCount: 5,
        inputBytes: 15400000,
        outputBytes: 250000,
        savedBytes: 15150000,
    });
    assert.equal(compressOp.success, true);
    assert.equal(compressOp.data.toolId, "image-compressor");
    assert.equal(compressOp.data.fileCount, 5);
    assert.equal(compressOp.data.savedBytes, 15150000);

    const compressDl = toolTrackSchema.safeParse({
        toolId: "image-compressor",
        action: "download",
        toolType: "compress",
        fileCount: 5,
        outputBytes: 250000,
    });
    assert.equal(compressDl.success, true);
    assert.equal(compressDl.data.action, "download");
});

test("Tool track schema validates Passport Photo Maker sheet operations and downloads", () => {
    const passportOp = toolTrackSchema.safeParse({
        toolId: "passport-photo",
        action: "operation",
        toolType: "4x6-8",
        fileCount: 1,
        outputBytes: 450000,
    });
    assert.equal(passportOp.success, true);
    assert.equal(passportOp.data.toolId, "passport-photo");
    assert.equal(passportOp.data.toolType, "4x6-8");

    const passportDl = toolTrackSchema.safeParse({
        toolId: "passport-photo",
        action: "download",
        toolType: "a4-16",
        outputBytes: 980000,
    });
    assert.equal(passportDl.success, true);
    assert.equal(passportDl.data.action, "download");
});

test("Tool track schema validates PDF merge and compress operations", () => {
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
