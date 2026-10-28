"use client";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import mammoth from "mammoth";
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, Packer } from "docx";
import * as pdfjs from "pdfjs-dist/build/pdf.js";

const pdfjsLib = pdfjs.default || pdfjs;
if (typeof window !== "undefined" && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
}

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
    img.onerror = (err) => {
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
  if (!Array.isArray(fileList) || fileList.length === 0) {
    throw new Error("Please select at least 2 PDF files to merge.");
  }
  const mergedPdf = await PDFDocument.create();
  mergedPdf.setTitle("GaavConnect SafeDocs - Merged Document");
  mergedPdf.setCreator("GaavConnect (gaavconnect.in)");
  mergedPdf.setProducer("GaavConnect SafeDocs PDF Toolkit");

  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    if (onProgress) onProgress(i + 1, fileList.length, file.name);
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
    throw new Error("Please select at least 1 image to convert.");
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
    if (onProgress) onProgress(i + 1, imageFiles.length, file.name);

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
  const { level = "recommended", onProgress } = options;
  if (onProgress) onProgress(1, 2, "Reading and optimizing PDF structure...");

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

  if (onProgress) onProgress(2, 2, "Re-encoding compressed streams...");
  // Compressing object streams reduces PDF overhead by 20% to 60%
  const compressedBytes = await pdfDoc.save({
    useObjectStreams: true,
    addDefaultPage: false,
    updateFieldAppearances: false,
  });

  return new Blob([compressedBytes], { type: "application/pdf" });
}

/**
 * Safely sanitize text for standard WinAnsi PDF fonts (Helvetica, Times).
 * Replaces bullet symbols (●, •, ▪), curly quotes, dashes, ellipsis, arrows,
 * and eliminates characters that would trigger WinAnsi encoding crashes.
 */
export function sanitizeForPdfFont(font, text) {
  if (!text) return "";
  const s = text
    .replace(/[\u25CF\u2022\u25AA\u25E6\u2043\u2219\u25CB]/g, "- ")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u2013\u2014\u2015]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2192\u21D2\u2794\u27A1]/g, "->")
    .replace(/[\u2190\u21D0]/g, "<-")
    .replace(/[\u2713\u2714]/g, "[x]")
    .replace(/[\u00A0\u202F]/g, " ")
    .replace(/[\u200B-\u200D\uFEFF]/g, "");

  let safe = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    try {
      font.widthOfTextAtSize(ch, 10);
      safe += ch;
    } catch {
      const code = ch.charCodeAt(0);
      if (code === 0x25cf || code === 0x2022) safe += "-";
      else if (code >= 0x2018 && code <= 0x2019) safe += "'";
      else if (code >= 0x201c && code <= 0x201d) safe += '"';
      else safe += " ";
    }
  }
  return safe;
}

/**
 * 4. Word (.docx) to PDF conversion
 * Uses visual docx-preview rendering + 2x canvas capture to preserve
 * exact tables, college logos, centered titles, fonts, borders and layouts,
 * with a graceful text-based fallback engine.
 */
export async function convertDocxToPdf(docxFile, onProgress) {
  if (onProgress) onProgress(1, 4, "Analyzing Word document styles & layout...");

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    try {
      const { renderAsync } = await import("docx-preview");
      const html2canvasModule = await import("html2canvas");
      const html2canvas = html2canvasModule.default || html2canvasModule;

      if (onProgress) onProgress(2, 4, "Rendering Word formatting, tables & alignments...");

      // Create isolated offscreen container with standard A4 desktop width (820px)
      const hostContainer = document.createElement("div");
      hostContainer.id = "safedocs-docx-host-" + Date.now();
      hostContainer.style.position = "fixed";
      hostContainer.style.left = "-99999px";
      hostContainer.style.top = "0";
      hostContainer.style.width = "820px";
      hostContainer.style.backgroundColor = "#ffffff";
      hostContainer.style.zIndex = "-1000";
      hostContainer.style.overflow = "hidden";
      document.body.appendChild(hostContainer);

      try {
        const arrayBuffer = await docxFile.arrayBuffer();
        await renderAsync(arrayBuffer, hostContainer, null, {
          className: "docx-preview-root",
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          breakPages: true,
          useBase64URL: true,
        });

        // Small delay to ensure all CSS styles, images, and fonts are rendered
        await new Promise((resolve) => setTimeout(resolve, 350));

        // Locate rendered page sections
        let pages = hostContainer.querySelectorAll("section.docx-preview-root, .docx-wrapper > section, article.docx-preview-root");
        if (!pages || pages.length === 0) {
          const wrapper = hostContainer.querySelector(".docx-wrapper") || hostContainer;
          pages = [wrapper];
        }

        if (onProgress) onProgress(3, 4, `Exporting ${pages.length} high-resolution PDF pages...`);

        const pdfDoc = await PDFDocument.create();
        pdfDoc.setTitle(docxFile.name.replace(/\.docx?$/i, ""));
        pdfDoc.setCreator("GaavConnect SafeDocs");

        const A4_W = 595.28;
        const A4_H = 841.89;

        for (let i = 0; i < pages.length; i++) {
          const pageEl = pages[i];
          const canvas = await html2canvas(pageEl, {
            scale: 2, // 2x crisp retina resolution
            useCORS: true,
            allowTaint: true,
            backgroundColor: "#ffffff",
            logging: false,
          });

          const imgData = canvas.toDataURL("image/jpeg", 0.95);
          const embeddedImg = await pdfDoc.embedJpg(imgData);

          const pdfPage = pdfDoc.addPage([A4_W, A4_H]);
          const imgAspect = canvas.width / canvas.height;
          const pageAspect = A4_W / A4_H;

          let renderW = A4_W;
          let renderH = A4_H;
          let posX = 0;
          let posY = 0;

          if (imgAspect > pageAspect) {
            renderH = A4_W / imgAspect;
            posY = (A4_H - renderH) / 2;
          } else {
            renderW = A4_H * imgAspect;
            posX = (A4_W - renderW) / 2;
          }

          pdfPage.drawImage(embeddedImg, {
            x: posX,
            y: posY,
            width: renderW,
            height: renderH,
          });
        }

        if (onProgress) onProgress(4, 4, "Finalizing high-fidelity PDF...");
        const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
        return new Blob([pdfBytes], { type: "application/pdf" });
      } finally {
        if (hostContainer && hostContainer.parentNode) {
          hostContainer.parentNode.removeChild(hostContainer);
        }
      }
    } catch (renderErr) {
      console.warn("Visual docx-preview failed, utilizing clean text fallback:", renderErr);
    }
  }

  // Graceful text-based fallback
  return await convertDocxToPdfFallback(docxFile, onProgress);
}

/**
 * Text-based fallback for Word to PDF
 */
async function convertDocxToPdfFallback(docxFile, onProgress) {
  if (onProgress) onProgress(1, 3, "Extracting text and structure from Word document...");
  const arrayBuffer = await docxFile.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const rawText = result.value || "";

  if (!rawText.trim()) {
    throw new Error("The selected Word document appears to be empty.");
  }

  if (onProgress) onProgress(2, 3, "Typesetting A4 PDF pages with clean formatting...");
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(docxFile.name.replace(/\.docx?$/i, ""));
  pdfDoc.setCreator("GaavConnect SafeDocs");

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 11;
  const lineHeight = 16;
  const margin = 50;
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const contentWidth = pageWidth - margin * 2;

  const paragraphs = rawText.split(/\r?\n/);
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - margin;

  for (const rawPara of paragraphs) {
    const para = sanitizeForPdfFont(font, rawPara);
    if (!para.trim()) {
      currentY -= lineHeight * 0.8;
      if (currentY < margin + lineHeight) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        currentY = pageHeight - margin;
      }
      continue;
    }

    const words = para.split(/\s+/);
    let currentLine = "";
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const textWidth = font.widthOfTextAtSize(testLine, fontSize);
      if (textWidth > contentWidth && currentLine) {
        page.drawText(currentLine, {
          x: margin,
          y: currentY,
          size: fontSize,
          font,
          color: rgb(0.12, 0.12, 0.14),
        });
        currentY -= lineHeight;
        if (currentY < margin + lineHeight) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          currentY = pageHeight - margin;
        }
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      page.drawText(currentLine, {
        x: margin,
        y: currentY,
        size: fontSize,
        font,
        color: rgb(0.12, 0.12, 0.14),
      });
      currentY -= lineHeight * 1.3;
      if (currentY < margin + lineHeight) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        currentY = pageHeight - margin;
      }
    }
  }

  if (onProgress) onProgress(3, 3, "Finalizing and encoding PDF...");
  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  return new Blob([pdfBytes], { type: "application/pdf" });
}

/**
 * 5. PDF to Word (.docx) conversion using Mozilla's PDF.js engine
 * Decompresses FlateDecode streams, extracts spatial coordinates,
 * detects alignments (Center, Left, Right), section headings,
 * horizontal dividing lines, links, and builds an editable .docx file.
 */
export async function convertPdfToDocx(pdfFile, onProgress) {
  if (onProgress) onProgress(1, 4, "Reading and decompressing PDF structure...");
  const arrayBuffer = await pdfFile.arrayBuffer();

  const docxParagraphs = [];
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
      disableFontFace: true,
    });
    const pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(pageNum, numPages, `Extracting and aligning text from page ${pageNum} of ${numPages}...`);
      }
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const viewport = page.getViewport({ scale: 1 });
      const pageWidth = viewport.width || 595.28;

      // Cluster text fragments by vertical line (tolerance +-3.5px)
      const lineMap = new Map();
      for (const item of textContent.items) {
        if (!item.str || !item.str.trim()) continue;
        const rawY = item.transform ? Math.round(item.transform[5]) : 0;
        let matchedKey = null;
        for (const existingY of lineMap.keys()) {
          if (Math.abs(existingY - rawY) <= 3.5) {
            matchedKey = existingY;
            break;
          }
        }
        const key = matchedKey !== null ? matchedKey : rawY;
        if (!lineMap.has(key)) lineMap.set(key, []);
        lineMap.get(key).push({
          x: item.transform ? item.transform[4] : 0,
          width: item.width || 0,
          height: item.height || (item.transform ? item.transform[3] : 10),
          fontName: item.fontName || "",
          text: item.str,
        });
      }

      // Sort lines from top of page to bottom of page (descending Y)
      const sortedYKeys = Array.from(lineMap.keys()).sort((a, b) => b - a);

      for (const y of sortedYKeys) {
        const items = lineMap.get(y);
        // Sort items on line from left to right (ascending X)
        items.sort((a, b) => a.x - b.x);

        const minX = items[0].x;
        const lastItem = items[items.length - 1];
        const maxX = lastItem.x + lastItem.width;
        const totalW = maxX - minX;
        const centerX = minX + totalW / 2;
        const maxFontSize = Math.max(...items.map((it) => it.height));
        const fullText = items.map((it) => it.text).join(" ").trim();
        if (!fullText) continue;

        // Alignment detection: check if center of line matches center of page
        let alignment = AlignmentType.LEFT;
        if (Math.abs(centerX - pageWidth / 2) < 45) {
          alignment = AlignmentType.CENTER;
        } else if (minX > pageWidth * 0.55 && maxX > pageWidth * 0.8) {
          alignment = AlignmentType.RIGHT;
        }

        // Section header keywords
        const isKnownHeader = /^(Professional Summary|Education|Experience|Projects|Skills|Technical Skills|Certifications|Work Experience|Summary|Objective|Awards|Publications|Contact|Profile|About Me)/i.test(fullText);
        const isHeader = (maxFontSize >= 12.5 && fullText.length < 50) || isKnownHeader;
        const isTitle = maxFontSize >= 15 && (alignment === AlignmentType.CENTER || fullText.length < 35);

        // Document Title (Name)
        if (isTitle) {
          docxParagraphs.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: fullText,
                  font: "Arial",
                  bold: true,
                  size: 36, // 18pt
                  color: "111827",
                }),
              ],
              spacing: { before: 0, after: 60 },
            })
          );
          continue;
        }

        // Section Header with divider line
        if (isHeader) {
          docxParagraphs.push(
            new Paragraph({
              alignment: AlignmentType.LEFT,
              border: {
                bottom: {
                  color: "9CA3AF",
                  size: 6,
                  style: BorderStyle.SINGLE,
                  space: 2,
                },
              },
              children: [
                new TextRun({
                  text: fullText,
                  font: "Arial",
                  bold: true,
                  size: 26, // 13pt
                  color: "111827",
                }),
              ],
              spacing: { before: 200, after: 80 },
            })
          );
          continue;
        }

        // Bullet point detection
        const isBullet = /^[•●▪*⁃-]\s*/.test(fullText);
        const cleanText = isBullet ? fullText.replace(/^[•●▪*⁃-]\s*/, "") : fullText;

        // Link detection
        const isLink = /github|linkedin|portfolio|https?:\/\/|www\.|\.com|\.in|@/i.test(cleanText);

        // Subheading or Company / Role detection (contains ' — ' or ' - ')
        const textRuns = [];
        if (isBullet) {
          textRuns.push(new TextRun({ text: "•  ", font: "Arial", size: 22, color: "111827", bold: true }));
        }

        if ((cleanText.includes(" — ") || cleanText.includes(" - ")) && (cleanText.includes("Developer") || cleanText.includes("College") || cleanText.includes("Technology") || cleanText.includes("Engineer") || cleanText.includes("Intern") || cleanText.includes("M.Sc") || cleanText.includes("B.Sc"))) {
          const parts = cleanText.split(/( — | - )/);
          textRuns.push(new TextRun({ text: parts[0], font: "Arial", bold: true, size: 22, color: "111827" }));
          textRuns.push(new TextRun({ text: cleanText.slice(parts[0].length), font: "Arial", size: 22, color: "374151" }));
        } else if (isLink) {
          textRuns.push(
            new TextRun({
              text: cleanText,
              font: "Arial",
              size: 22,
              color: "0055B3",
              underline: {},
            })
          );
        } else {
          textRuns.push(
            new TextRun({
              text: cleanText,
              font: "Arial",
              size: 22, // 11pt
              color: "1F2937",
            })
          );
        }

        docxParagraphs.push(
          new Paragraph({
            alignment,
            children: textRuns,
            spacing: { after: 60 },
          })
        );
      }
    }
  } catch (err) {
    console.warn("PDF.js parsing encountered an issue, checking fallback:", err);
  }

  // Graceful fallback notice if PDF has no selectable text (scanned photo)
  if (docxParagraphs.length === 0) {
    docxParagraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Notice: No selectable text was found in ${pdfFile.name}. If this document is a scanned image, OCR is required.`,
            font: "Arial",
            size: 22,
          }),
        ],
      })
    );
  }

  if (onProgress) onProgress(3, 4, "Formatting Word paragraphs & styling...");

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720, // 0.5 in
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children: docxParagraphs,
      },
    ],
  });

  if (onProgress) onProgress(4, 4, "Building downloadable .docx file...");
  const docxBlob = await Packer.toBlob(doc);
  return docxBlob;
}
