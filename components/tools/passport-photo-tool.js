"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Download,
  Printer,
  RotateCw,
  ZoomIn,
  CheckCircle2,
  Sliders,
  Scissors,
  Sparkles,
  ShieldCheck,
  Zap,
  RefreshCw,
  Eye,
} from "lucide-react";
import { downloadFileOnAnyDevice } from "@/lib/device-download";
import { trackToolUsage } from "@/lib/tools-tracker";
import {
  useToolProGate,
  ToolProStatusStrip,
  ToolProPassModal,
} from "@/components/tools/tool-pro-gate";

const SHEET_LAYOUTS = [
  {
    id: "4x6-8",
    name: "4×6 Photo Paper (8 Photos)",
    paper: "4x6 inches",
    photosCount: 8,
    cols: 4,
    rows: 2,
    badge: "MOST POPULAR",
    desc: "Standard 10×15 cm photo print paper. Prints 8 photos for ₹10 at any Xerox/studio.",
    sheetWidth: 1800, // 6 inches * 300 DPI
    sheetHeight: 1200, // 4 inches * 300 DPI
  },
  {
    id: "4x6-6",
    name: "4×6 Photo Paper (6 Photos)",
    paper: "4x6 inches",
    photosCount: 6,
    cols: 3,
    rows: 2,
    desc: "Extra spacing around each photo for easy manual scissor cutting.",
    sheetWidth: 1800,
    sheetHeight: 1200,
  },
  {
    id: "a4-16",
    name: "A4 Sheet (16 Photos)",
    paper: "A4 paper",
    photosCount: 16,
    cols: 4,
    rows: 4,
    desc: "Standard printer paper for school/college bulk admissions.",
    sheetWidth: 2480, // A4 @ 300 DPI
    sheetHeight: 3508,
  },
  {
    id: "single",
    name: "Single Digital Photo",
    paper: "3.5×4.5 cm",
    photosCount: 1,
    cols: 1,
    rows: 1,
    desc: "Single high-res 300 DPI image for online web portal uploads.",
    sheetWidth: 413, // 3.5cm @ 300 DPI
    sheetHeight: 531, // 4.5cm @ 300 DPI
  },
];

const BG_COLORS = [
  { id: "original", label: "Original Background", shortLabel: "Original", value: null },
  { id: "white", label: "Studio Clean White", shortLabel: "White", value: "#ffffff" },
  { id: "blue", label: "Official Light Blue", shortLabel: "Light Blue", value: "#dbeafe" },
  { id: "gray", label: "Neutral Studio Gray", shortLabel: "Studio Gray", value: "#f1f5f9" },
];


export default function PassportPhotoTool() {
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
  const [originalFile, setOriginalFile] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState(null);
  const [selectedLayoutId, setSelectedLayoutId] = useState("4x6-8");
  const [bgColorId, setBgColorId] = useState("original");
  const [showCutBorders, setShowCutBorders] = useState(true);

  // Zoom and alignment adjustments
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [rotation, setRotation] = useState(0);

  // Sheet output state
  const [sheetUrl, setSheetUrl] = useState(null);
  const [sheetBlob, setSheetBlob] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const fileInputRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const hasTrackedMount = useRef(false);

  useEffect(() => {
    if (!hasTrackedMount.current) {
      hasTrackedMount.current = true;
      trackToolUsage({ toolId: "passport-photo", action: "view", toolType: "all" });
    }
  }, []);

  const activeLayout =
    SHEET_LAYOUTS.find((l) => l.id === selectedLayoutId) || SHEET_LAYOUTS[0];

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    setOriginalFile(file);
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setRotation(0);

    const url = URL.createObjectURL(file);
    setOriginalImageUrl(url);
  };

  // Generate Passport Photo Sheet on Canvas
  const generateSheet = useCallback(async () => {
    if (!originalImageUrl) return;
    setIsGenerating(true);

    try {
      const img = new Image();
      img.src = originalImageUrl;
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
      });

      // 1. Create a single cropped passport photo canvas (3.5 x 4.5 cm @ 300 DPI = 413 x 531 px)
      const photoW = 413;
      const photoH = 531;

      const singleCanvas = document.createElement("canvas");
      singleCanvas.width = photoW;
      singleCanvas.height = photoH;
      const sCtx = singleCanvas.getContext("2d");

      // Fill background if chosen
      const bg = BG_COLORS.find((b) => b.id === bgColorId)?.value;
      if (bg) {
        sCtx.fillStyle = bg;
        sCtx.fillRect(0, 0, photoW, photoH);
      }

      sCtx.save();
      // Translate to center for zoom and pan
      sCtx.translate(photoW / 2 + panX, photoH / 2 + panY);
      sCtx.rotate((rotation * Math.PI) / 180);
      sCtx.scale(zoom, zoom);

      // Draw image centered
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const targetAspect = photoW / photoH;
      let drawW, drawH;

      if (imgAspect > targetAspect) {
        drawH = photoH;
        drawW = photoH * imgAspect;
      } else {
        drawW = photoW;
        drawH = photoW / imgAspect;
      }

      sCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      sCtx.restore();

      // Draw thin cut border on the individual photo if enabled
      if (showCutBorders) {
        sCtx.strokeStyle = "#cbd5e1";
        sCtx.lineWidth = 2;
        sCtx.strokeRect(0, 0, photoW, photoH);
      }

      // 2. Arrange onto Print Sheet Canvas
      const sheetCanvas = document.createElement("canvas");
      sheetCanvas.width = activeLayout.sheetWidth;
      sheetCanvas.height = activeLayout.sheetHeight;
      const sheetCtx = sheetCanvas.getContext("2d");

      // White paper background
      sheetCtx.fillStyle = "#ffffff";
      sheetCtx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);

      if (activeLayout.id === "single") {
        // Just the single photo
        sheetCtx.drawImage(singleCanvas, 0, 0, sheetCanvas.width, sheetCanvas.height);
      } else {
        // Multi-photo grid
        const cols = activeLayout.cols;
        const rows = activeLayout.rows;
        const totalW = cols * photoW;
        const totalH = rows * photoH;

        // Calculate margins to center the grid on the sheet
        const startX = Math.max(0, (sheetCanvas.width - totalW) / (cols + 1));
        const startY = Math.max(0, (sheetCanvas.height - totalH) / (rows + 1));
        const gapX = (sheetCanvas.width - startX * 2 - cols * photoW) / Math.max(1, cols - 1);
        const gapY = (sheetCanvas.height - startY * 2 - rows * photoH) / Math.max(1, rows - 1);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = startX + c * (photoW + gapX);
            const y = startY + r * (photoH + gapY);
            sheetCtx.drawImage(singleCanvas, x, y, photoW, photoH);

            // Optional scissor cut guide lines across rows and cols
            if (showCutBorders) {
              sheetCtx.strokeStyle = "#e2e8f0";
              sheetCtx.lineWidth = 1;
              sheetCtx.setLineDash([6, 6]);
              sheetCtx.strokeRect(x - 2, y - 2, photoW + 4, photoH + 4);
              sheetCtx.setLineDash([]);
            }
          }
        }
      }

      sheetCanvas.toBlob(
        (blob) => {
          if (!blob) return;
          if (sheetUrl) URL.revokeObjectURL(sheetUrl);
          setSheetBlob(blob);
          const url = URL.createObjectURL(blob);
          setSheetUrl(url);
          setIsGenerating(false);

          // Anonymous production tracking: operation completed
          trackToolUsage({
            toolId: "passport-photo",
            action: "operation",
            toolType: activeLayout.id,
            fileCount: 1,
            outputBytes: blob.size,
          });
        },
        "image/jpeg",
        0.96
      );
    } catch (err) {
      console.error("Passport sheet error:", err);
      setIsGenerating(false);
    }
  }, [originalImageUrl, selectedLayoutId, bgColorId, showCutBorders, zoom, panX, panY, rotation, activeLayout, sheetUrl]);

  useEffect(() => {
    if (originalImageUrl) {
      generateSheet();
    }
  }, [originalImageUrl, selectedLayoutId, bgColorId, showCutBorders, zoom, panX, panY, rotation]);

  const handleDownload = async () => {
    const allowed = await checkAndConsumeQuota();
    if (!allowed) return;
    let targetBlob = sheetBlob;
    if (!targetBlob && sheetUrl) {
      try {
        const res = await fetch(sheetUrl);
        targetBlob = await res.blob();
      } catch (err) {
        console.warn("Could not fetch blob from sheetUrl:", err);
      }
    }
    if (!targetBlob) return;
    const layoutTag = activeLayout.id.replace(/[^a-z0-9]/gi, "_");
    const filename = `passport_photos_${layoutTag}_300dpi.jpg`;

    // Anonymous production tracking: download saved
    trackToolUsage({
      toolId: "passport-photo",
      action: "download",
      toolType: activeLayout.id,
      outputBytes: targetBlob.size,
    });

    await downloadFileOnAnyDevice(targetBlob, filename);
  };

  const handleDirectPrint = () => {
    if (!sheetUrl) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Passport Photo Sheet</title>
          <style>
            @page { margin: 0; size: auto; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; background: #fff; }
            img { max-width: 100%; max-height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${sheetUrl}" onload="window.print(); window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="passport-tool-wrapper">
      {/* Header Card */}
      <div className="tool-header-card">
        <div className="tool-header-pill">
          <Zap className="w-4 h-4 text-amber-600 fill-amber-600" />
          <span>PRINT-READY 300 DPI · SAVE ₹100 ON PHOTO STUDIO PRINTS</span>
        </div>
        <h1 className="tool-main-title">Passport Photo Sheet Maker (4×6 &amp; A4)</h1>
        <p className="tool-main-desc">
          Generate a high-resolution, printable grid of <strong className="text-amber-700">8 passport size photos on a 4×6 sheet</strong> (or 16 photos on A4). Save the image and print it at any local Xerox or photo studio for just <strong>₹10</strong> instead of ₹120.
        </p>

        {/* Sheet Format Selector Chips */}
        <div className="passport-layout-grid">
          {SHEET_LAYOUTS.map((layout) => {
            const isSelected = selectedLayoutId === layout.id;
            return (
              <button
                type="button"
                key={layout.id}
                onClick={() => {
                  setSelectedLayoutId(layout.id);
                  trackToolUsage({
                    toolId: "passport-photo",
                    action: "view",
                    toolType: layout.id,
                  });
                }}
                className={`passport-layout-btn ${isSelected ? "selected" : ""}`}
              >
                <div className="layout-btn-top">
                  <span className="layout-name">{layout.name}</span>
                  {layout.badge && (
                    <span className="layout-badge">{layout.badge}</span>
                  )}
                </div>
                <p className="layout-desc">{layout.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Workspace Grid */}
      <div className="passport-workspace-grid">
        {/* Left Column: Photo Adjuster & Alignment */}
        <div className="passport-adjust-col">
          {!originalImageUrl ? (
            <div
              className="passport-dropzone"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  setOriginalFile(file);
                  setOriginalImageUrl(URL.createObjectURL(file));
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="dropzone-icon-circle bg-amber-50 border-amber-200">
                <Upload className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="dropzone-heading">Upload Your Portrait or Selfie</h3>
              <p className="dropzone-sub">
                Works with any phone camera portrait or selfie. We automatically frame it to the 3.5×4.5 cm passport ratio.
              </p>
              <span className="dropzone-btn bg-amber-600 hover:bg-amber-700">
                Select Photo from Device
              </span>
            </div>
          ) : (
            <div className="passport-controls-card">
              <div className="controls-card-header">
                <span className="controls-title">Fine-Tune Alignment</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="controls-change-btn"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Sliders for Zoom, Pan, Rotate */}
              <div className="adjust-sliders-list">
                <div className="adjust-slider-group">
                  <div className="slider-label-row">
                    <label>Zoom Face: <strong>{Math.round(zoom * 100)}%</strong></label>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="2.5"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="adjust-slider"
                  />
                </div>

                <div className="adjust-slider-group">
                  <div className="slider-label-row">
                    <label>Vertical Position: <strong>{panY}px</strong></label>
                  </div>
                  <input
                    type="range"
                    min="-150"
                    max="150"
                    step="5"
                    value={panY}
                    onChange={(e) => setPanY(Number(e.target.value))}
                    className="adjust-slider"
                  />
                </div>

                <div className="adjust-slider-group">
                  <div className="slider-label-row">
                    <label>Horizontal Position: <strong>{panX}px</strong></label>
                  </div>
                  <input
                    type="range"
                    min="-150"
                    max="150"
                    step="5"
                    value={panX}
                    onChange={(e) => setPanX(Number(e.target.value))}
                    className="adjust-slider"
                  />
                </div>

                <div className="adjust-buttons-row">
                  <button
                    type="button"
                    onClick={() => setRotation((prev) => (prev + 90) % 360)}
                    className="adjust-action-btn"
                  >
                    <RotateCw className="w-4 h-4" />
                    <span>Rotate ({rotation}°)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPanX(0);
                      setPanY(0);
                      setRotation(0);
                    }}
                    className="adjust-action-btn"
                  >
                    <span>Reset Alignment</span>
                  </button>
                </div>
              </div>

              {/* Options: Cutting Borders & Backgrounds */}
              <div className="passport-options-box">
                <label className="checkbox-option">
                  <input
                    type="checkbox"
                    checked={showCutBorders}
                    onChange={(e) => setShowCutBorders(e.target.checked)}
                    className="submission-checkbox"
                  />
                  <span>
                    <Scissors className="w-3.5 h-3.5 inline mr-1 text-slate-500" />
                    Include Scissor Cutting Border Lines
                  </span>
                </label>

                <div className="bg-picker-row">
                  <span className="bg-picker-label">Background Tint:</span>
                  <div className="bg-picker-buttons">
                    {BG_COLORS.map((bg) => (
                      <button
                        type="button"
                        key={bg.id}
                        onClick={() => setBgColorId(bg.id)}
                        className={`bg-pick-btn ${bgColorId === bg.id ? "active" : ""}`}
                        title={bg.label}
                      >
                        <span
                          className="bg-pick-dot"
                          style={{
                            backgroundColor: bg.value || "#94a3b8",
                            border: bg.id === "white" ? "1px solid #cbd5e1" : "none",
                          }}
                        />
                        <span className="hidden sm:inline">{bg.label}</span>
                        <span className="sm:hidden">{bg.shortLabel}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Print Sheet Preview & Download */}
        <div className="passport-preview-col">
          {sheetUrl ? (
            <div className="passport-sheet-card animate-fadeIn">
              <div className="sheet-card-header">
                <div>
                  <span className="sheet-card-tag">300 DPI PIN-SHARP OUTPUT</span>
                  <h3 className="sheet-card-title">{activeLayout.name}</h3>
                </div>
                <span className="sheet-paper-badge">{activeLayout.paper}</span>
              </div>

              {/* Sheet Graphic Frame */}
              <div className="sheet-preview-frame">
                <img
                  src={sheetUrl}
                  alt="Generated Printable Passport Photo Sheet"
                  className="sheet-preview-img"
                />
              </div>

              {/* Quota Status & Actions: Download & Print */}
              <ToolProStatusStrip
                isPro={isPro}
                remaining={remaining}
                limit={limit}
                onUpgradeClick={openUpgradeModal}
              />
              <div className="sheet-card-actions">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="passport-dl-btn group"
                >
                  <Download className="w-5 h-5 text-white group-hover:translate-y-0.5 transition-transform" />
                  <span>Download High-Res 300 DPI Photo Sheet</span>
                </button>

                <button
                  type="button"
                  onClick={handleDirectPrint}
                  className="passport-print-btn"
                >
                  <Printer className="w-4 h-4 text-amber-700" />
                  <span>Print Directly</span>
                </button>
              </div>

              {/* Money Saving Callout */}
              <div className="passport-savings-pill">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>Tip:</strong> Transfer this image to your phone or pendrive, visit any local cyber cafe or studio, and ask for a <strong>4×6 Glossy Photo Print</strong> (costs ₹10–₹15). You get 8 studio-quality photos instantly!
                </span>
              </div>
            </div>
          ) : (
            <div className="passport-empty-preview">
              <div className="empty-icon-box bg-amber-50 border-amber-200">
                <Printer className="w-10 h-10 text-amber-400" />
              </div>
              <h4>Print Sheet Will Appear Here</h4>
              <p>Upload your portrait on the left. The system will automatically align it into an 8-photo printable grid.</p>
            </div>
          )}
        </div>
      </div>

      {/* Photo Specifications & Tips */}
      <ToolProPassModal
        open={showModal}
        reason={modalReason}
        onClose={() => setShowModal(false)}
        onUnlocked={handleUnlocked}
      />
      <div className="resizer-instructions-card mt-8">
        <h3 className="instructions-title">Passport Photo Printing Tips &amp; Rules</h3>
        <div className="instructions-grid">
          <div className="instruction-item">
            <strong>Standard Dimensions (3.5 × 4.5 cm)</strong>
            <p>Conforms strictly to Indian Passport, PAN Card, OCI, Driving License, and College Admission guidelines.</p>
          </div>
          <div className="instruction-item">
            <strong>Lighting &amp; Face Angle</strong>
            <p>Look straight into the camera lens with a neutral expression. Ensure both ears and shoulders are visible without harsh directional flash.</p>
          </div>
          <div className="instruction-item">
            <strong>Paper Type Recommendation</strong>
            <p>Always print on <strong>Glossy or Matte Photo Paper (200+ GSM)</strong> for sharp facial details and long-lasting color fidelity.</p>
          </div>
          <div className="instruction-item">
            <strong>Privacy Guarantee</strong>
            <p>We do not store your face or biometric data. Your photos process 100% in local device memory.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
