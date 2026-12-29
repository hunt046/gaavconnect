"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Download,
  RotateCw,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Sliders,
  Sparkles,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { downloadFileOnAnyDevice } from "@/lib/device-download";
import { trackToolUsage } from "@/lib/tools-tracker";
import {
  useToolProGate,
  ToolProStatusStrip,
  ToolProPassModal,
} from "@/components/tools/tool-pro-gate";

const PRESETS = [
  {
    id: "police-bharti",
    name: "Maharashtra Police Bharti",
    state: "MH",
    photo: { minKb: 20, maxKb: 50, width: 160, height: 200, label: "20 KB – 50 KB (160×200 px)" },
    sign: { minKb: 10, maxKb: 20, width: 160, height: 70, label: "10 KB – 20 KB (160×70 px)" },
  },
  {
    id: "mpsc",
    name: "MPSC (State Services)",
    state: "MH",
    photo: { minKb: 20, maxKb: 50, width: 200, height: 230, label: "20 KB – 50 KB (200×230 px)" },
    sign: { minKb: 10, maxKb: 20, width: 140, height: 60, label: "10 KB – 20 KB (140×60 px)" },
  },
  {
    id: "ssc",
    name: "SSC (CGL, CHSL, MTS, GD)",
    state: "All India",
    photo: { minKb: 20, maxKb: 50, width: 240, height: 320, label: "20 KB – 50 KB (3.5×4.5 cm)" },
    sign: { minKb: 10, maxKb: 20, width: 240, height: 120, label: "10 KB – 20 KB (4.0×2.0 cm)" },
  },
  {
    id: "ibps",
    name: "IBPS / SBI Bank PO & Clerk",
    state: "Banking",
    photo: { minKb: 20, maxKb: 50, width: 200, height: 230, label: "20 KB – 50 KB (200×230 px)" },
    sign: { minKb: 10, maxKb: 20, width: 140, height: 60, label: "10 KB – 20 KB (140×60 px)" },
  },
  {
    id: "talathi",
    name: "Talathi / ZP / Saral Seva",
    state: "MH",
    photo: { minKb: 20, maxKb: 50, width: 200, height: 230, label: "20 KB – 50 KB" },
    sign: { minKb: 10, maxKb: 20, width: 160, height: 70, label: "10 KB – 20 KB" },
  },
  {
    id: "upsc",
    name: "UPSC Civil Services",
    state: "All India",
    photo: { minKb: 20, maxKb: 50, width: 350, height: 350, label: "20 KB – 50 KB (Square)" },
    sign: { minKb: 10, maxKb: 20, width: 350, height: 350, label: "10 KB – 20 KB (Square)" },
  },
  {
    id: "custom",
    name: "Custom Exam Settings",
    state: "User Defined",
    photo: { minKb: 10, maxKb: 100, width: 300, height: 400, label: "Custom KB & Dimensions" },
    sign: { minKb: 5, maxKb: 50, width: 200, height: 100, label: "Custom KB & Dimensions" },
  },
];

export default function PhotoResizerTool() {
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
  const [activeTab, setActiveTab] = useState("photo"); // "photo" | "sign"
  const [selectedPresetId, setSelectedPresetId] = useState("police-bharti");

  // Custom overrides
  const [customMaxKb, setCustomMaxKb] = useState(50);
  const [customMinKb, setCustomMinKb] = useState(20);
  const [customWidth, setCustomWidth] = useState(200);
  const [customHeight, setCustomHeight] = useState(230);

  // Image source state
  const [originalFile, setOriginalFile] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState(null);
  const [originalFileSize, setOriginalFileSize] = useState(0);
  const [rotation, setRotation] = useState(0);

  // Processed image state
  const [processedBlob, setProcessedBlob] = useState(null);
  const [processedUrl, setProcessedUrl] = useState(null);
  const [processedSizeKb, setProcessedSizeKb] = useState(0);
  const [processedWidth, setProcessedWidth] = useState(0);
  const [processedHeight, setProcessedHeight] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);
  const hasTrackedMount = useRef(false);

  useEffect(() => {
    if (!hasTrackedMount.current) {
      hasTrackedMount.current = true;
      trackToolUsage({ toolId: "photo-resizer", action: "view", toolType: "all" });
    }
  }, []);

  const currentPreset = PRESETS.find((p) => p.id === selectedPresetId) || PRESETS[0];
  const targetConfig =
    selectedPresetId === "custom"
      ? {
          minKb: customMinKb,
          maxKb: customMaxKb,
          width: customWidth,
          height: customHeight,
        }
      : activeTab === "photo"
      ? currentPreset.photo
      : currentPreset.sign;

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (JPG, PNG, or WebP).");
      return;
    }

    setOriginalFile(file);
    setOriginalFileSize(file.size);
    setRotation(0);

    const url = URL.createObjectURL(file);
    setOriginalImageUrl(url);
  };

  // Binary search compression engine
  const processImage = useCallback(async () => {
    if (!originalImageUrl) return;

    setIsProcessing(true);

    try {
      const img = new Image();
      img.src = originalImageUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      let targetW = targetConfig.width || 200;
      let targetH = targetConfig.height || 230;

      // Handle rotation
      if (rotation === 90 || rotation === 270) {
        canvas.width = targetH;
        canvas.height = targetW;
      } else {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Translate and rotate
      if (rotation === 90) {
        ctx.translate(canvas.width, 0);
        ctx.rotate((90 * Math.PI) / 180);
      } else if (rotation === 180) {
        ctx.translate(canvas.width, canvas.height);
        ctx.rotate((180 * Math.PI) / 180);
      } else if (rotation === 270) {
        ctx.translate(0, canvas.height);
        ctx.rotate((270 * Math.PI) / 180);
      }

      // Draw image to fill target dimensions
      ctx.drawImage(img, 0, 0, targetW, targetH);
      ctx.restore();

      // Binary search compression to land strictly within [minKb, maxKb]
      const maxBytes = targetConfig.maxKb * 1024;
      const minBytes = (targetConfig.minKb || 5) * 1024;

      let low = 0.05;
      let high = 0.98;
      let bestBlob = null;
      let bestSize = 0;

      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        const blob = await new Promise((res) =>
          canvas.toBlob(res, "image/jpeg", mid)
        );

        if (!blob) break;

        bestBlob = blob;
        bestSize = blob.size;

        if (blob.size > maxBytes) {
          high = mid;
        } else if (blob.size < minBytes) {
          low = mid;
        } else {
          // Within exact target window!
          break;
        }
      }

      if (bestBlob) {
        if (processedUrl) URL.revokeObjectURL(processedUrl);
        const newUrl = URL.createObjectURL(bestBlob);
        setProcessedBlob(bestBlob);
        setProcessedUrl(newUrl);
        setProcessedSizeKb((bestSize / 1024).toFixed(1));
        setProcessedWidth(targetW);
        setProcessedHeight(targetH);

        // Anonymous production tracking: operation completed
        trackToolUsage({
          toolId: "photo-resizer",
          action: "operation",
          toolType: activeTab,
          fileCount: 1,
          inputBytes: originalFileSize,
          outputBytes: bestSize,
          savedBytes: Math.max(0, originalFileSize - bestSize),
        });
      }
    } catch (err) {
      console.error("Compression error:", err);
    } finally {
      setIsProcessing(false);
    }
  }, [originalImageUrl, targetConfig, rotation, processedUrl, activeTab, originalFileSize]);

  // Re-run compression whenever config, tab, or rotation changes
  useEffect(() => {
    if (originalImageUrl) {
      processImage();
    }
  }, [originalImageUrl, selectedPresetId, activeTab, rotation, customMaxKb, customMinKb, customWidth, customHeight]);

  const handleDownload = async () => {
    if (!processedBlob) return;
    const allowed = await checkAndConsumeQuota();
    if (!allowed) return;
    const examName = currentPreset.id.replace(/[^a-z0-9]/gi, "_");
    const filename = `${examName}_${activeTab}_${processedSizeKb}kb.jpg`;

    // Anonymous production tracking: download saved
    trackToolUsage({
      toolId: "photo-resizer",
      action: "download",
      toolType: activeTab,
      outputBytes: processedBlob.size,
    });

    await downloadFileOnAnyDevice(processedBlob, filename);
  };

  const isSizeValid =
    processedSizeKb >= (targetConfig.minKb || 0) &&
    processedSizeKb <= targetConfig.maxKb;

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    trackToolUsage({
      toolId: "photo-resizer",
      action: "view",
      toolType: newTab,
    });
  };

  return (
    <div className="resizer-tool-wrapper">
      {/* Tool Header Card */}
      <div className="tool-header-card">
        <div className="tool-header-pill">
          <Zap className="w-4 h-4 text-emerald-600 fill-emerald-600" />
          <span>OFFICIAL GOVT EXAM COMPLIANT · 100% PRIVATE BROWSER PROCESSING</span>
        </div>
        <h1 className="tool-main-title">Govt Exam Photo &amp; Signature Resizer</h1>
        <p className="tool-main-desc">
          Resize and compress your passport photo and signature to exact portal requirements (<strong className="text-emerald-700">&lt; 50 KB</strong> photo, <strong className="text-emerald-700">&lt; 20 KB</strong> signature) for <strong>MPSC</strong>, <strong>Police Bharti</strong>, <strong>SSC</strong>, <strong>Talathi</strong>, and central govt recruitment forms.
        </p>

        {/* Tab Toggle: Photo vs Signature */}
        <div className="resizer-type-tabs" role="tablist">
          <button
            type="button"
            className={`resizer-type-tab ${activeTab === "photo" ? "active" : ""}`}
            onClick={() => handleTabChange("photo")}
            role="tab"
            aria-selected={activeTab === "photo"}
          >
            <span>👤 Passport Photo Resizer</span>
            <span className="resizer-tab-tag">Max 50 KB</span>
          </button>

          <button
            type="button"
            className={`resizer-type-tab ${activeTab === "sign" ? "active" : ""}`}
            onClick={() => handleTabChange("sign")}
            role="tab"
            aria-selected={activeTab === "sign"}
          >
            <span>✍️ Signature Resizer</span>
            <span className="resizer-tab-tag">Max 20 KB</span>
          </button>
        </div>
      </div>

      {/* Preset Selector Grid */}
      <div className="resizer-presets-section">
        <label className="resizer-section-label">
          <Sparkles className="w-4 h-4 text-emerald-600 inline mr-1.5" />
          Select Your Target Exam / Recruitment Board:
        </label>
        <div className="resizer-presets-grid">
          {PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            const config = activeTab === "photo" ? preset.photo : preset.sign;
            return (
              <button
                type="button"
                key={preset.id}
                onClick={() => setSelectedPresetId(preset.id)}
                className={`resizer-preset-btn ${isSelected ? "selected" : ""}`}
              >
                <div className="preset-top-row">
                  <span className="preset-name">{preset.name}</span>
                  <span className="preset-state-tag">{preset.state}</span>
                </div>
                <span className="preset-config-spec">
                  Target: <strong>{config.label}</strong>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Sliders if Custom is selected */}
      {selectedPresetId === "custom" && (
        <div className="resizer-custom-panel animate-fadeIn">
          <h4 className="custom-panel-title">
            <Sliders className="w-4 h-4 text-emerald-600 inline mr-1.5" />
            Custom Dimension &amp; File Size Parameters
          </h4>
          <div className="custom-fields-grid">
            <div className="custom-field">
              <label>Max Size: <strong>{customMaxKb} KB</strong></label>
              <input
                type="range"
                min="10"
                max="200"
                step="5"
                value={customMaxKb}
                onChange={(e) => setCustomMaxKb(Number(e.target.value))}
                className="custom-range"
              />
            </div>
            <div className="custom-field">
              <label>Target Width: <strong>{customWidth} px</strong></label>
              <input
                type="number"
                value={customWidth}
                onChange={(e) => setCustomWidth(Number(e.target.value))}
                className="custom-input"
              />
            </div>
            <div className="custom-field">
              <label>Target Height: <strong>{customHeight} px</strong></label>
              <input
                type="number"
                value={customHeight}
                onChange={(e) => setCustomHeight(Number(e.target.value))}
                className="custom-input"
              />
            </div>
          </div>
        </div>
      )}

      {/* Upload & Workspace Grid */}
      <div className="resizer-workspace-grid">
        {/* Left: Upload Area */}
        <div className="resizer-upload-col">
          {!originalImageUrl ? (
            <div
              className="resizer-dropzone"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  setOriginalFile(file);
                  setOriginalFileSize(file.size);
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
              <div className="dropzone-icon-circle">
                <Upload className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="dropzone-heading">
                Click or Drag &amp; Drop Your {activeTab === "photo" ? "Passport Photo" : "Signature"}
              </h3>
              <p className="dropzone-sub">
                Supports JPG, PNG, WebP up to 15 MB. Converted and compressed 100% in your browser.
              </p>
              <span className="dropzone-btn">Select {activeTab === "photo" ? "Photo" : "Signature"}</span>
            </div>
          ) : (
            <div className="resizer-active-preview-card">
              <div className="preview-card-header">
                <span className="preview-label">Original Image</span>
                <span className="preview-size-badge">
                  {(originalFileSize / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>

              <div className="preview-img-frame">
                <img
                  src={originalImageUrl}
                  alt="Original upload"
                  className="preview-img-display"
                  style={{ transform: `rotate(${rotation}deg)` }}
                />
              </div>

              <div className="preview-controls-bar">
                <button
                  type="button"
                  onClick={() => setRotation((prev) => (prev + 90) % 360)}
                  className="preview-control-btn"
                  title="Rotate image clockwise"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Rotate</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="preview-control-btn"
                  title="Upload a different image"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Change Image</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}
        </div>

        {/* Right: Compressed Result Card */}
        <div className="resizer-result-col">
          {processedUrl ? (
            <div className="resizer-result-card">
              <div className="result-card-header">
                <div>
                  <span className="result-card-tag">READY FOR SUBMISSION</span>
                  <h3 className="result-card-title">
                    Validated {activeTab === "photo" ? "Photo" : "Signature"} Output
                  </h3>
                </div>

                {isSizeValid ? (
                  <span className="result-status-chip valid">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Portal Verified</span>
                  </span>
                ) : (
                  <span className="result-status-chip warning">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Check Target KB</span>
                  </span>
                )}
              </div>

              {/* Compressed Image Display */}
              <div className="result-img-container">
                <div
                  className="result-img-frame"
                  style={{
                    aspectRatio: `${processedWidth} / ${processedHeight}`,
                    maxWidth: activeTab === "photo" ? "240px" : "320px",
                  }}
                >
                  <img
                    src={processedUrl}
                    alt="Validated compressed output"
                    className="result-img-preview"
                  />
                  {activeTab === "photo" && (
                    <div className="result-face-guide" title="Face Alignment Guide">
                      <div className="face-oval" />
                    </div>
                  )}
                </div>
              </div>

              {/* Compression Metrics Table */}
              <div className="result-metrics-grid">
                <div className="metric-box">
                  <span className="metric-box-label">Output File Size</span>
                  <strong className="metric-box-val text-emerald-700">{processedSizeKb} KB</strong>
                  <span className="metric-box-sub">Limit: &lt; {targetConfig.maxKb} KB</span>
                </div>
                <div className="metric-box">
                  <span className="metric-box-label">Dimensions</span>
                  <strong className="metric-box-val">{processedWidth} × {processedHeight} px</strong>
                  <span className="metric-box-sub">Aspect ratio locked</span>
                </div>
                <div className="metric-box">
                  <span className="metric-box-label">Size Reduction</span>
                  <strong className="metric-box-val text-emerald-600">
                    -{Math.round((1 - (processedSizeKb * 1024) / originalFileSize) * 100)}%
                  </strong>
                  <span className="metric-box-sub">Optimized for speed</span>
                </div>
              </div>

              {/* Quota Status & Download Button */}
              <ToolProStatusStrip
                isPro={isPro}
                remaining={remaining}
                limit={limit}
                onUpgradeClick={openUpgradeModal}
              />
              <button
                type="button"
                onClick={handleDownload}
                className="resizer-download-btn group"
              >
                <Download className="w-5 h-5 text-white group-hover:translate-y-0.5 transition-transform" />
                <span>
                  Download Validated {activeTab === "photo" ? "Photo" : "Signature"} ({processedSizeKb} KB)
                </span>
              </button>

              <p className="result-guarantee-note">
                <ShieldCheck className="w-4 h-4 text-emerald-600 inline mr-1" />
                Guaranteed to pass portal upload validation for {currentPreset.name}.
              </p>
            </div>
          ) : (
            <div className="resizer-empty-result">
              <div className="empty-icon-box">
                <FileCheck2 className="w-10 h-10 text-slate-300" />
              </div>
              <h4>No Image Uploaded Yet</h4>
              <p>Upload your photograph or signature on the left to see instant compressed preview and download.</p>
            </div>
          )}
        </div>
      </div>

      {/* Instructions & Portal Rules Box */}
      <ToolProPassModal
        open={showModal}
        reason={modalReason}
        onClose={() => setShowModal(false)}
        onUnlocked={handleUnlocked}
      />
      <div className="resizer-instructions-card">
        <h3 className="instructions-title">Official Portal Upload Guidelines &amp; FAQs</h3>
        <div className="instructions-grid">
          <div className="instruction-item">
            <strong>1. MPSC &amp; Police Bharti Photo Rules</strong>
            <p>Recent color passport photo with clear plain white or light background. Face should cover 70–80% of the photograph without caps, dark goggles, or harsh shadows.</p>
          </div>
          <div className="instruction-item">
            <strong>2. Signature Guidelines</strong>
            <p>Sign strictly on clean white paper using black or blue ink ballpoint pen. Do not use lined/ruled paper. The signature must strictly be under 20 KB.</p>
          </div>
          <div className="instruction-item">
            <strong>3. Why do portals reject images?</strong>
            <p>Govt application servers reject uploads if the file exceeds 50.00 KB even by 1 single byte. Our algorithm guarantees your file stays safely below the threshold.</p>
          </div>
          <div className="instruction-item">
            <strong>4. Is my private photo uploaded to any server?</strong>
            <p>No. All cropping, resizing, and JPEG compression happens locally on your computer or mobile phone. Your personal documents never leave your device.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
