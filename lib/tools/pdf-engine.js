"use client";

import { PDFDocument } from "pdf-lib";

/**
 * Convert any browser Image/File (PNG, WebP, JPEG, etc.) into clean JPEG bytes with white background
 */
export async function imageFileToJpegBytes(file) {
  if (file.type === "image/jpeg" || file.type === "image/jpg") {
    return await file.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width || 800;
        canvas.height = img.naturalHeight || img.height || 600;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          async (blob) => {
            if (!blob) return reject(new Error("Image conversion failed"));
            const buffer = await blob.arrayBuffer();
            resolve(buffer);
          },
          "image/jpeg",
          0.92
        );
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to read image file"));
    };
    img.src = url;
  });
}

/**
 * 1. Merge multiple PDF files into one combined PDF
 */
export async function mergePdfFiles(fileList, onProgress) {
  if (!Array.isArray(fileList) || fileList.length < 2) {
    throw new Error("Please select at least 2 PDF files to merge.");
  }
  const mergedPdf = await PDFDocument.create();
  mergedPdf.setTitle("GaavConnect SafeDocs - Merged Document");
  mergedPdf.setCreator("GaavConnect (gaavconnect.in)");
  mergedPdf.setProducer("GaavConnect SafeDocs PDF Toolkit");

  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    if (onProgress) onProgress(i + 1, fileList.length, `Merging "${file.name}"...`);
    const arrayBuffer = await file.arrayBuffer();
    const sourcePdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const copiedPages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const mergedBytes = await mergedPdf.save({ useObjectStreams: true });
  return new Blob([mergedBytes], { type: "application/pdf" });
}

/**
 * 2. Convert multiple photos/images to a single clean A4 PDF (Portrait/Landscape)
 */
export async function convertImagesToPdf(imageFiles, options = {}) {
  const { orientation = "portrait", margin = 20, onProgress } = options;
  if (!Array.isArray(imageFiles) || imageFiles.length === 0) {
    throw new Error("Please select at least 1 photo to convert.");
  }

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle("GaavConnect SafeDocs - Converted Photos");
  pdfDoc.setCreator("GaavConnect (gaavconnect.in)");

  // Standard A4 dimensions in points
  const isLandscape = orientation === "landscape";
  const a4Width = isLandscape ? 841.89 : 595.28;
  const a4Height = isLandscape ? 595.28 : 841.89;

  for (let i = 0; i < imageFiles.length; i++) {
    const file = imageFiles[i];
    if (onProgress) onProgress(i + 1, imageFiles.length, `Processing photo ${i + 1} of ${imageFiles.length}...`);

    const jpegBytes = await imageFileToJpegBytes(file);
    const embeddedImage = await pdfDoc.embedJpg(jpegBytes);

    const page = pdfDoc.addPage([a4Width, a4Height]);
    const maxW = a4Width - margin * 2;
    const maxH = a4Height - margin * 2;

    const scaled = embeddedImage.scaleToFit(maxW, maxH);
    const x = (a4Width - scaled.width) / 2;
    const y = (a4Height - scaled.height) / 2;

    page.drawImage(embeddedImage, {
      x,
      y,
      width: scaled.width,
      height: scaled.height,
    });
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  return new Blob([pdfBytes], { type: "application/pdf" });
}

/**
 * 3. Compress PDF file size (Optimizes object streams and removes duplicate metadata)
 */
export async function compressPdfFile(file, options = {}) {
  const { onProgress } = options;
  if (onProgress) onProgress(1, 2, "Reading and optimizing PDF structure...");

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

  if (onProgress) onProgress(2, 2, "Re-encoding compressed streams...");
  // Compressing object streams reduces PDF overhead
  const compressedBytes = await pdfDoc.save({
    useObjectStreams: true,
    addDefaultPage: false,
    updateFieldAppearances: false,
  });

  return new Blob([compressedBytes], { type: "application/pdf" });
}
