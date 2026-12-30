"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Download,
  Printer,
  RotateCw,
  RotateCcw,
  ArrowLeftRight,
  ShieldCheck,
  Zap,
  Sparkles,
  Scissors,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Sliders,
  Share2,
  Eye,
  RefreshCw,
  Info,
} from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { downloadFileOnAnyDevice } from "@/lib/device-download";
import { trackToolUsage } from "@/lib/tools-tracker";
import {
  useToolProGate,
  ToolProStatusStrip,
  ToolProPassModal,
} from "@/components/tools/tool-pro-gate";

// Available Layout Presets
const CARD_LAYOUTS = [
  {
    id: "a4-stacked",
    name: "A4 Stacked (Top & Bottom)",
    shortName: "A4 Stacked",
    badge: "MOST POPULAR",
    badgeColor: "bg-emerald-500",
    desc: "Front on top, Back on bottom on A4 paper. Standard for college admissions, bank KYC & ₹5 Xerox prints.",
    canvasWidth: 2480, // A4 @ 300 DPI
    canvasHeight: 3508,
    isA4: true,
  },
  {
    id: "a4-side",
    name: "A4 Side-by-Side (Left & Right)",
    shortName: "A4 Side-by-Side",
    desc: "Front on left, Back on right on standard A4 page. Great for Driving License & Voter ID verification.",
    canvasWidth: 2480,
    canvasHeight: 3508,
    isA4: true,
  },
  {
    id: "wallet-cr80",
    name: "Wallet Cutout (CR80 Standard)",
    shortName: "Wallet PVC",
    badge: "LAMINATION",
    badgeColor: "bg-purple-500",
    desc: "Exact standard ID size (85.6 × 54 mm) with thin scissor cut lines for plastic lamination.",
    canvasWidth: 2024,
    canvasHeight: 1400,
    isA4: false,
  },
  {
    id: "merged-tight",
    name: "Single Combined Image (No Margins)",
    shortName: "Web Upload",
    badge: "PORTAL UPLOAD",
    badgeColor: "bg-blue-500",
    desc: "Stitched tightly without page margins. Ideal for online portals requiring a single image upload.",
    canvasWidth: 2000,
    canvasHeight: 1300,
    isA4: false,
  },
];

const COLOR_FILTERS = [
  { id: "color", label: "Original Full Color", short: "Original", icon: Sparkles },
  { id: "photocopy", label: "B&W Photocopy (Xerox Style)", short: "B&W Xerox", icon: Printer },
  { id: "grayscale", label: "Clean Grayscale", short: "Grayscale", icon: Sliders },
];

const TARGET_IMAGE_SIZES = [
  { id: "full", label: "Full High Resolution (300 DPI)", desc: "Best for printing" },
  { id: "under-200kb", label: "< 200 KB (Govt Portals)", desc: "MahaDBT, MPSC & KYC portals" },
  { id: "under-500kb", label: "< 500 KB (Standard Web)", desc: "Quick upload" },
];

export default function IdCardCombinerTool() {
  const {
    isPro,
    remaining,
    limit,
    showModal,
    modalReason,
    setShowModal,
    openUpgradeModal,
    checkAndConsumeQuota,
    handleUnlocked,
  } = useToolProGate();
  // Input states
  const [frontFile, setFrontFile] = useState(null);
  const [frontImgUrl, setFrontImgUrl] = useState(null);
  const [frontRot, setFrontRot] = useState(0);

  const [backFile, setBackFile] = useState(null);
  const [backImgUrl, setBackImgUrl] = useState(null);
  const [backRot, setBackRot] = useState(0);

  // Configuration states
  const [selectedLayoutId, setSelectedLayoutId] = useState("a4-stacked");
  const [colorFilter, setColorFilter] = useState("color");
  const [showCutLines, setShowCutLines] = useState(true);
  const [targetSizeId, setTargetSizeId] = useState("full");

  // Output states
  const [previewBlobUrl, setPreviewBlobUrl] = useState(null);
  const [outputBlob, setOutputBlob] = useState(null);
  const [outputBytes, setOutputBytes] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadSuccessMsg, setDownloadSuccessMsg] = useState("");

  const frontInputRef = useRef(null);
  const backInputRef = useRef(null);
  const canvasRef = useRef(null);
  const hasTrackedMount = useRef(false);

  // Track initial tool view
  useEffect(() => {
    if (!hasTrackedMount.current) {
      hasTrackedMount.current = true;
      trackToolUsage({ toolId: "id-card-combiner", action: "view" });
    }
  }, []);

  // Handle Front File Selection
  const handleFrontFile = (file) => {
    if (!file) return;
    if (frontImgUrl) URL.revokeObjectURL(frontImgUrl);
    setFrontFile(file);
    setFrontImgUrl(URL.createObjectURL(file));
    setFrontRot(0);
  };

  // Handle Back File Selection
  const handleBackFile = (file) => {
    if (!file) return;
    if (backImgUrl) URL.revokeObjectURL(backImgUrl);
    setBackFile(file);
    setBackImgUrl(URL.createObjectURL(file));
    setBackRot(0);
  };

  // Quick 1-click swap Front and Back
  const handleSwap = () => {
    const tempFile = frontFile;
    const tempUrl = frontImgUrl;
    const tempRot = frontRot;

    setFrontFile(backFile);
    setFrontImgUrl(backImgUrl);
    setFrontRot(backRot);

    setBackFile(tempFile);
    setBackImgUrl(tempUrl);
    setBackRot(tempRot);
  };

  // Helper to load an HTML Image element from an Object URL
  const loadImage = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = url;
    });
  };

  // Draw card onto an offscreen canvas with rotation and filters applied
  const renderCardToCanvas = (img, rotation, filter) => {
    const isRotated90 = (rotation / 90) % 2 !== 0;
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const w = isRotated90 ? srcH : srcW;
    const h = isRotated90 ? srcW : srcH;

    const offCanvas = document.createElement("canvas");
    offCanvas.width = w;
    offCanvas.height = h;
    const ctx = offCanvas.getContext("2d");

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(img, -srcW / 2, -srcH / 2);
    ctx.restore();

    // Apply color / B&W photocopy filters
    if (filter === "photocopy") {
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      // High-contrast B&W threshold algorithm to remove background yellowing & sharpen text
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        // Contrast enhancement curve: light tones push to white, dark tones push to black
        const contrastVal = gray > 140 ? 255 : gray < 70 ? 0 : Math.round(((gray - 70) / 70) * 255);
        data[i] = contrastVal;
        data[i + 1] = contrastVal;
        data[i + 2] = contrastVal;
      }
      ctx.putImageData(imgData, 0, 0);
    } else if (filter === "grayscale") {
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
      }
      ctx.putImageData(imgData, 0, 0);
    }

    return offCanvas;
  };

  // Main Canvas Generation Function
  const generateCombinedSheet = useCallback(async () => {
    if (!frontImgUrl && !backImgUrl) return;

    setIsProcessing(true);

    try {
      const layout = CARD_LAYOUTS.find((l) => l.id === selectedLayoutId) || CARD_LAYOUTS[0];
      const canvas = canvasRef.current || document.createElement("canvas");
      canvas.width = layout.canvasWidth;
      canvas.height = layout.canvasHeight;
      const ctx = canvas.getContext("2d");

      // Fill pure white paper background
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Load images
      const frontImg = frontImgUrl ? await loadImage(frontImgUrl) : null;
      const backImg = backImgUrl ? await loadImage(backImgUrl) : null;

      const frontCanvas = frontImg ? renderCardToCanvas(frontImg, frontRot, colorFilter) : null;
      const backCanvas = backImg ? renderCardToCanvas(backImg, backRot, colorFilter) : null;

      // Card aspect ratio: Indian CR80 standard card is ~85.6mm x 53.98mm (~1.586 ratio)
      const standardRatio = 85.6 / 53.98;

      if (layout.id === "a4-stacked") {
        // A4 Paper: 2480 x 3508 px. Two cards stacked vertically with generous margins.
        const cardW = 1600;
        const cardH = Math.round(cardW / standardRatio); // ~1008 px
        const spacing = 180;
        const totalBlockH = cardH * 2 + spacing;
        const startY = Math.round((canvas.height - totalBlockH) / 2);
        const startX = Math.round((canvas.width - cardW) / 2);

        // Draw Front Card
        if (frontCanvas) {
          ctx.drawImage(frontCanvas, startX, startY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, startX, startY, cardW, cardH, "Front Side (Upload Above)");
        }

        // Draw Back Card
        const backY = startY + cardH + spacing;
        if (backCanvas) {
          ctx.drawImage(backCanvas, startX, backY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, startX, backY, cardW, cardH, "Back Side (Upload Above)");
        }

        // Cutting guides & outline
        if (showCutLines) {
          drawCardBorders(ctx, startX, startY, cardW, cardH);
          drawCardBorders(ctx, startX, backY, cardW, cardH);
          drawCuttingGuide(ctx, startX - 40, startY + cardH + spacing / 2, startX + cardW + 40, startY + cardH + spacing / 2);
        }

        // Header watermark
        drawDocumentHeader(ctx, canvas.width);
      } else if (layout.id === "a4-side") {
        // A4 Paper: Front on Left, Back on Right
        const cardW = 1080;
        const cardH = Math.round(cardW / standardRatio); // ~681 px
        const spacing = 120;
        const totalW = cardW * 2 + spacing;
        const startX = Math.round((canvas.width - totalW) / 2);
        const startY = Math.round((canvas.height - cardH) / 2);

        if (frontCanvas) {
          ctx.drawImage(frontCanvas, startX, startY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, startX, startY, cardW, cardH, "Front Side");
        }

        const backX = startX + cardW + spacing;
        if (backCanvas) {
          ctx.drawImage(backCanvas, backX, startY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, backX, startY, cardW, cardH, "Back Side");
        }

        if (showCutLines) {
          drawCardBorders(ctx, startX, startY, cardW, cardH);
          drawCardBorders(ctx, backX, startY, cardW, cardH);
        }

        drawDocumentHeader(ctx, canvas.width);
      } else if (layout.id === "wallet-cr80") {
        // Standard Wallet card cutout layout
        const cardW = 920;
        const cardH = Math.round(cardW / standardRatio);
        const spacing = 60;
        const totalW = cardW * 2 + spacing;
        const startX = Math.round((canvas.width - totalW) / 2);
        const startY = Math.round((canvas.height - cardH) / 2);

        if (frontCanvas) {
          ctx.drawImage(frontCanvas, startX, startY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, startX, startY, cardW, cardH, "Front Side");
        }

        const backX = startX + cardW + spacing;
        if (backCanvas) {
          ctx.drawImage(backCanvas, backX, startY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, backX, startY, cardW, cardH, "Back Side");
        }

        if (showCutLines) {
          drawCardBorders(ctx, startX, startY, cardW, cardH);
          drawCardBorders(ctx, backX, startY, cardW, cardH);
          drawCuttingGuide(ctx, startX + cardW + spacing / 2, startY - 20, startX + cardW + spacing / 2, startY + cardH + 20);
        }
      } else if (layout.id === "merged-tight") {
        // Tight merged single image (stacked vertically with minimal margin)
        const cardW = canvas.width - 80;
        const cardH = Math.round((canvas.height - 100) / 2);
        const startX = 40;
        const startY = 30;

        if (frontCanvas) {
          ctx.drawImage(frontCanvas, startX, startY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, startX, startY, cardW, cardH, "Front Side");
        }

        const backY = startY + cardH + 40;
        if (backCanvas) {
          ctx.drawImage(backCanvas, startX, backY, cardW, cardH);
        } else {
          drawPlaceholder(ctx, startX, backY, cardW, cardH, "Back Side");
        }

        if (showCutLines) {
          drawCardBorders(ctx, startX, startY, cardW, cardH);
          drawCardBorders(ctx, startX, backY, cardW, cardH);
        }
      }

      // Convert canvas to Blob
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setIsProcessing(false);
            return;
          }
          if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
          const newUrl = URL.createObjectURL(blob);
          setPreviewBlobUrl(newUrl);
          setOutputBlob(blob);
          setOutputBytes(blob.size);
          setIsProcessing(false);

          if (frontImgUrl || backImgUrl) {
            trackToolUsage({
              toolId: "id-card-combiner",
              action: "operation",
              toolType: selectedLayoutId,
              fileCount: (frontImgUrl ? 1 : 0) + (backImgUrl ? 1 : 0),
              outputBytes: blob.size,
            });
          }
        },
        "image/jpeg",
        0.92
      );
    } catch (err) {
      console.error("Sheet generation error:", err);
      setIsProcessing(false);
    }
  }, [frontImgUrl, backImgUrl, frontRot, backRot, selectedLayoutId, colorFilter, showCutLines]);

  // Helper drawing functions
  const drawPlaceholder = (ctx, x, y, w, h, text) => {
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 12]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);

    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + w / 2, y + h / 2);
  };

  const drawCardBorders = (ctx, x, y, w, h) => {
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.strokeRect(x, y, w, h);
  };

  const drawCuttingGuide = (ctx, x1, y1, x2, y2) => {
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const drawDocumentHeader = (ctx, width) => {
    ctx.fillStyle = "#64748B";
    ctx.font = "22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GaavConnect.in — SafeDocs ID Card Combiner (Official A4 Layout)", width / 2, 80);
  };

  // Re-generate canvas when inputs or options change
  useEffect(() => {
    generateCombinedSheet();
  }, [generateCombinedSheet]);

  // Download Print-Ready A4 PDF via pdf-lib
  const handleDownloadPdf = async () => {
    if (!canvasRef.current || isProcessing) return;
    setIsProcessing(true);

    try {
      const allowed = await checkAndConsumeQuota();
      if (!allowed) return;
      const pdfDoc = await PDFDocument.create();
      pdfDoc.setTitle("Aadhaar / ID Card - Front & Back (GaavConnect SafeDocs)");
      pdfDoc.setAuthor("GaavConnect");
      pdfDoc.setCreator("GaavConnect SafeDocs ID Card Combiner");

      // Standard A4 in points at 72 DPI is 595.28 x 841.89 pt
      const page = pdfDoc.addPage([595.28, 841.89]);
      const { width: pageWidth, height: pageHeight } = page.getSize();

      // Get JPEG bytes from canvas
      const canvas = canvasRef.current;
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      const embeddedImage = await pdfDoc.embedJpg(dataUrl);

      // Fit image onto A4 page maintaining aspect ratio
      const imgRatio = canvas.width / canvas.height;
      const pageRatio = pageWidth / pageHeight;

      let drawW, drawH;
      if (imgRatio > pageRatio) {
        drawW = pageWidth - 40;
        drawH = drawW / imgRatio;
      } else {
        drawH = pageHeight - 40;
        drawW = drawH * imgRatio;
      }

      const drawX = (pageWidth - drawW) / 2;
      const drawY = (pageHeight - drawH) / 2;

      page.drawImage(embeddedImage, {
        x: drawX,
        y: drawY,
        width: drawW,
        height: drawH,
      });

      const pdfBytes = await pdfDoc.save();
      const pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });

      await downloadFileOnAnyDevice(pdfBlob, "Aadhaar_ID_Front_Back_A4.pdf");

      trackToolUsage({
        toolId: "id-card-combiner",
        action: "download",
        toolType: "pdf",
        outputBytes: pdfBlob.size,
      });

      setDownloadSuccessMsg("Print-Ready A4 PDF downloaded successfully!");
      setTimeout(() => setDownloadSuccessMsg(""), 5000);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to create PDF. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Download Image with target size optimization
  const handleDownloadImage = async () => {
    if (!canvasRef.current || isProcessing) return;
    setIsProcessing(true);

    try {
      const allowed = await checkAndConsumeQuota();
      if (!allowed) return;
      const canvas = canvasRef.current;
      let finalBlob = outputBlob;

      if (targetSizeId === "under-200kb" || targetSizeId === "under-500kb") {
        const maxBytes = targetSizeId === "under-200kb" ? 198 * 1024 : 490 * 1024;

        // Perform compression step
        finalBlob = await new Promise((resolve) => {
          let quality = 0.85;
          const attempt = (q) => {
            canvas.toBlob(
              (b) => {
                if (!b || b.size <= maxBytes || q <= 0.2) {
                  resolve(b);
                } else {
                  attempt(Math.max(0.15, q - 0.15));
                }
              },
              "image/jpeg",
              q
            );
          };
          attempt(quality);
        });
      }

      await downloadFileOnAnyDevice(finalBlob, "Aadhaar_ID_Card_Combined.jpg");

      trackToolUsage({
        toolId: "id-card-combiner",
        action: "download",
        toolType: "image",
        outputBytes: finalBlob?.size || 0,
      });

      setDownloadSuccessMsg("Combined ID Card image downloaded successfully!");
      setTimeout(() => setDownloadSuccessMsg(""), 5000);
    } catch (err) {
      console.error("Image download failed:", err);
      alert("Failed to download image.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Direct Browser Print
  const handleDirectPrint = () => {
    if (!previewBlobUrl) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print ID Card - GaavConnect</title>
          <style>
            @page { size: A4 portrait; margin: 0; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; background: #fff; }
            img { max-width: 100%; max-height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${previewBlobUrl}" onload="window.print();window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // WhatsApp Share
  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      "आधार कार्ड किंवा पॅन कार्डच्या दोन्ही बाजू एकाच A4 पानावर जोडण्यासाठी सुरक्षित ऑनलाईन टूल: https://www.gaavconnect.in/tools/id-card-combiner"
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const hasAnyUpload = Boolean(frontImgUrl || backImgUrl);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {/* 1. HERO HEADER CARD (Consistent with GaavConnect Design System) */}
      <div className="tool-header-card relative overflow-hidden">
        {/* Subtle decorative ambient glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-emerald-100/60 via-teal-50/30 to-transparent rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="tool-header-pill">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>100% PRIVATE &amp; SECURE · ZERO SERVER UPLOADS</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full">
              ⚡ ₹5 XEROX PRINT READY
            </span>
          </div>

          <h1 className="tool-main-title text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Aadhaar &amp; ID Card Front &amp; Back 1-Page Combiner
          </h1>

          <p className="tool-main-desc text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Combine Front and Back photos of your <strong>Aadhaar Card, PAN Card, Voter ID, or Driving License</strong> onto a single A4 page. Perfect for <strong>₹5 Xerox prints</strong>, college admissions, and government portal KYC (MahaDBT, MPSC, UPSC &amp; Police Bharti).
          </p>

          {/* Quick Feature Badges Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Zero Server Uploads</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2">
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Standard A4 Sheet</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2">
              <Printer className="w-4 h-4 text-purple-600 shrink-0" />
              <span>B&amp;W Xerox Filter</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>&lt; 200 KB / 500 KB</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dual Upload Cards Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        {/* FRONT CARD SLOT */}
        <div className="flex flex-col bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                1
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-base leading-tight">Front Side (पुढची बाजू)</h3>
                <span className="text-[11px] text-slate-500 font-medium">Aadhaar / PAN / ID Photo</span>
              </div>
            </div>
            {frontImgUrl ? (
              <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Ready
              </span>
            ) : (
              <span className="text-xs text-slate-500 bg-slate-100 font-medium px-2 py-0.5 rounded-md">
                Step 1
              </span>
            )}
          </div>

          {/* Upload Area / Preview */}
          {!frontImgUrl ? (
            <div
              onClick={() => frontInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) handleFrontFile(e.dataTransfer.files[0]);
              }}
              className="flex-1 min-h-[200px] border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/20 active:scale-[0.99] transition-all group"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-100/70 flex items-center justify-center text-emerald-700 mb-3 group-hover:scale-110 group-hover:bg-emerald-100 transition-all shadow-xs">
                <Upload className="w-7 h-7" />
              </div>
              <p className="font-semibold text-slate-900 text-sm sm:text-base">Upload Front Photo</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                Take a photo or choose from gallery (JPG, PNG, WebP)
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                Select Photo / Camera
              </span>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-50/80 rounded-xl p-4 border border-slate-100 min-h-[200px]">
              <div className="relative max-h-[200px] w-full flex items-center justify-center overflow-hidden rounded-lg">
                <img
                  src={frontImgUrl}
                  alt="Aadhaar Front Preview"
                  style={{ transform: `rotate(${frontRot}deg)` }}
                  className="max-h-[190px] w-auto object-contain rounded-md shadow-sm transition-transform duration-200 border border-slate-200"
                />
              </div>
            </div>
          )}

          <input
            ref={frontInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleFrontFile(e.target.files[0]);
            }}
          />

          {/* Action Bar for Front */}
          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!frontImgUrl}
                onClick={() => setFrontRot((prev) => (prev - 90 + 360) % 360)}
                title="Rotate 90° Left"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Rotate Left</span>
              </button>
              <button
                type="button"
                disabled={!frontImgUrl}
                onClick={() => setFrontRot((prev) => (prev + 90) % 360)}
                title="Rotate 90° Right"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Rotate Right</span>
              </button>
            </div>
            {frontImgUrl && (
              <button
                type="button"
                onClick={() => frontInputRef.current?.click()}
                className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors"
              >
                Change Photo
              </button>
            )}
          </div>
        </div>

        {/* SWAP BUTTON (Floats between on desktop) */}
        {hasAnyUpload && (
          <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap Front and Back Photos"
              className="w-12 h-12 rounded-full bg-white border-2 border-emerald-500 text-emerald-700 shadow-lg flex items-center justify-center hover:bg-emerald-50 hover:scale-110 active:scale-95 transition-all"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* BACK CARD SLOT */}
        <div className="flex flex-col bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                2
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-base leading-tight">Back Side (मागची बाजू)</h3>
                <span className="text-[11px] text-slate-500 font-medium">Address &amp; QR Code Side</span>
              </div>
            </div>
            {backImgUrl ? (
              <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Ready
              </span>
            ) : (
              <span className="text-xs text-slate-500 bg-slate-100 font-medium px-2 py-0.5 rounded-md">
                Step 2
              </span>
            )}
          </div>

          {/* Upload Area / Preview */}
          {!backImgUrl ? (
            <div
              onClick={() => backInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) handleBackFile(e.dataTransfer.files[0]);
              }}
              className="flex-1 min-h-[200px] border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/20 active:scale-[0.99] transition-all group"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-100/70 flex items-center justify-center text-emerald-700 mb-3 group-hover:scale-110 group-hover:bg-emerald-100 transition-all shadow-xs">
                <Upload className="w-7 h-7" />
              </div>
              <p className="font-semibold text-slate-900 text-sm sm:text-base">Upload Back Photo</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                Take a photo or choose from gallery (JPG, PNG, WebP)
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                Select Photo / Camera
              </span>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-50/80 rounded-xl p-4 border border-slate-100 min-h-[200px]">
              <div className="relative max-h-[200px] w-full flex items-center justify-center overflow-hidden rounded-lg">
                <img
                  src={backImgUrl}
                  alt="Aadhaar Back Preview"
                  style={{ transform: `rotate(${backRot}deg)` }}
                  className="max-h-[190px] w-auto object-contain rounded-md shadow-sm transition-transform duration-200 border border-slate-200"
                />
              </div>
            </div>
          )}

          <input
            ref={backInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleBackFile(e.target.files[0]);
            }}
          />

          {/* Action Bar for Back */}
          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!backImgUrl}
                onClick={() => setBackRot((prev) => (prev - 90 + 360) % 360)}
                title="Rotate 90° Left"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Rotate Left</span>
              </button>
              <button
                type="button"
                disabled={!backImgUrl}
                onClick={() => setBackRot((prev) => (prev + 90) % 360)}
                title="Rotate 90° Right"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Rotate Right</span>
              </button>
            </div>
            {backImgUrl && (
              <button
                type="button"
                onClick={() => backInputRef.current?.click()}
                className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors"
              >
                Change Photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Swap Button */}
      {hasAnyUpload && (
        <div className="flex md:hidden justify-center -my-2">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-50 border border-emerald-300 rounded-full text-xs font-bold text-emerald-800 shadow-sm active:scale-95 transition-all"
          >
            <ArrowLeftRight className="w-4 h-4 text-emerald-600" /> Swap Front &amp; Back
          </button>
        </div>
      )}

      {/* CONTROLS SECTION: Layouts & Filters */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
        {/* Layout Selection */}
        <div>
          <label className="block text-sm font-bold text-slate-900 mb-3">
            Choose Output Layout (लेआउट निवडा)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CARD_LAYOUTS.map((layout) => {
              const isSelected = selectedLayoutId === layout.id;
              return (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => setSelectedLayoutId(layout.id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all relative ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/50 shadow-xs ring-1 ring-emerald-600/30"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-900 text-sm">{layout.name}</span>
                    {isSelected ? (
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    ) : layout.badge ? (
                      <span className={`text-[10px] font-bold text-white px-2 py-0.5 rounded-full ${layout.badgeColor}`}>
                        {layout.badge}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{layout.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters & Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          {/* Color & Photocopy Filter */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2.5">
              Color & Xerox Style (रंग / झेरॉक्स पर्याय)
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_FILTERS.map((f) => {
                const isSelected = colorFilter === f.id;
                const Icon = f.icon;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setColorFilter(f.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-slate-900 text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scissor Cutting Lines Toggle */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2.5">
              Cutting Guide Lines (कात्रीने कापण्याच्या रेषा)
            </label>
            <label className="inline-flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showCutLines}
                onChange={(e) => setShowCutLines(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded-sm border-slate-300 focus:ring-emerald-500"
              />
              <span className="text-sm text-slate-700 flex items-center gap-1.5">
                <Scissors className="w-4 h-4 text-slate-500" />
                Show thin border & dashed scissor cutting guides
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Hidden Working Canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* LIVE PREVIEW & DOWNLOAD ACTIONS */}
      {hasAnyUpload && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-600" />
                <span>Live Combined Sheet Preview</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Preview matches exactly what will be printed on paper or downloaded.
              </p>
            </div>
            {outputBytes > 0 && (
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                Est. Size: ~{Math.round(outputBytes / 1024)} KB
              </span>
            )}
          </div>

          {/* Interactive Sheet Preview Frame */}
          <div className="flex justify-center bg-slate-100/80 p-4 sm:p-6 rounded-xl border border-slate-200/60 overflow-hidden">
            {previewBlobUrl ? (
              <div className="max-w-[480px] w-full bg-white shadow-lg rounded-md overflow-hidden border border-slate-200/80 transition-all">
                <img
                  src={previewBlobUrl}
                  alt="GaavConnect Combined Aadhaar Sheet Preview"
                  className="w-full h-auto object-contain block"
                />
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                <span className="text-xs font-medium">Generating preview...</span>
              </div>
            )}
          </div>

          {/* Success Message Banner */}
          {downloadSuccessMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{downloadSuccessMsg}</span>
            </div>
          )}

          {/* Quota Status Strip & Download Action Buttons Grid */}
          <ToolProStatusStrip
            isPro={isPro}
            remaining={remaining}
            limit={limit}
            onUpgradeClick={openUpgradeModal}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {/* Primary: Download A4 PDF */}
            <button
              type="button"
              disabled={isProcessing || !previewBlobUrl}
              onClick={handleDownloadPdf}
              className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-white bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] shadow-sm disabled:opacity-50 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Download A4 PDF</span>
            </button>

            {/* Secondary: Download JPG Image */}
            <button
              type="button"
              disabled={isProcessing || !previewBlobUrl}
              onClick={handleDownloadImage}
              className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-slate-800 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] disabled:opacity-50 transition-all"
            >
              <ImageIcon className="w-4 h-4 text-slate-600" />
              <span>Download JPG Image</span>
            </button>

            {/* Print Directly */}
            <button
              type="button"
              disabled={isProcessing || !previewBlobUrl}
              onClick={handleDirectPrint}
              className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-medium text-sm text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50 transition-all"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Print Directly</span>
            </button>

            {/* WhatsApp Share */}
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-medium text-sm text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 active:scale-[0.98] transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Tool</span>
            </button>
          </div>

          {/* Target Size Select Option for Government Portals */}
          <ToolProPassModal
            open={showModal}
            reason={modalReason}
            onClose={() => setShowModal(false)}
            onUnlocked={handleUnlocked}
          />
          <div className="flex flex-wrap items-center gap-2 pt-3 text-xs text-slate-600">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-slate-400" /> Image Size Optimization:
            </span>
            {TARGET_IMAGE_SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setTargetSizeId(s.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  targetSizeId === s.id
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
