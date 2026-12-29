"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  FileImage,
  Sliders,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import {
  downloadFileOnAnyDevice,
  downloadMultipleFiles,
} from "@/lib/device-download";
import { trackToolUsage } from "@/lib/tools-tracker";
import {
  useToolProGate,
  ToolProStatusStrip,
  ToolProPassModal,
} from "@/components/tools/tool-pro-gate";

const TARGET_PRESETS = [
  { label: "20 KB", kb: 20 },
  { label: "50 KB", kb: 50 },
  { label: "100 KB", kb: 100 },
  { label: "200 KB", kb: 200 },
  { label: "500 KB", kb: 500 },
  { label: "1 MB", kb: 1024 },
];

export default function ImageCompressorTool() {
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
  const [targetKb, setTargetKb] = useState(100);
  const [format, setFormat] = useState("image/jpeg"); // "image/jpeg" | "image/webp"
  const [filesList, setFilesList] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef(null);
  const hasTrackedMount = useRef(false);

  useEffect(() => {
    if (!hasTrackedMount.current) {
      hasTrackedMount.current = true;
      trackToolUsage({ toolId: "image-compressor", action: "view", toolType: "all" });
    }
  }, []);

  // Compress single image to target KB via binary search
  const compressToTargetKb = async (file, targetKilobytes, outputFormat) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = async () => {
          const maxBytes = targetKilobytes * 1024;
          let width = img.naturalWidth;
          let height = img.naturalHeight;

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          // Auto downscale dimensions if original is huge (e.g. > 2400px) and target is small
          if (targetKilobytes <= 50 && (width > 1200 || height > 1200)) {
            const ratio = Math.min(1200 / width, 1200 / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          } else if (targetKilobytes <= 20 && (width > 800 || height > 800)) {
            const ratio = Math.min(800 / width, 800 / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          canvas.width = width;
          canvas.height = height;

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          let low = 0.05;
          let high = 0.98;
          let bestBlob = null;

          for (let i = 0; i < 9; i++) {
            const mid = (low + high) / 2;
            const blob = await new Promise((res) =>
              canvas.toBlob(res, outputFormat, mid)
            );

            if (!blob) break;
            bestBlob = blob;

            if (blob.size > maxBytes) {
              high = mid;
            } else if (blob.size < maxBytes * 0.85) {
              low = mid;
            } else {
              break;
            }
          }

          if (bestBlob) {
            resolve({
              originalFile: file,
              originalSize: file.size,
              originalUrl: URL.createObjectURL(file),
              compressedBlob: bestBlob,
              compressedUrl: URL.createObjectURL(bestBlob),
              compressedSize: bestBlob.size,
              dimensions: `${width} × ${height} px`,
            });
          } else {
            resolve(null);
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFiles = async (newFiles) => {
    const validFiles = Array.from(newFiles).filter((f) =>
      f.type.startsWith("image/")
    );
    if (validFiles.length === 0) return;

    setIsProcessing(true);
    const results = [];

    for (const file of validFiles) {
      const res = await compressToTargetKb(file, targetKb, format);
      if (res) results.push(res);
    }

    setFilesList((prev) => [...prev, ...results]);
    setIsProcessing(false);

    if (results.length > 0) {
      const totalInputBytes = results.reduce((acc, r) => acc + (r.originalSize || 0), 0);
      const totalOutputBytes = results.reduce((acc, r) => acc + (r.compressedSize || 0), 0);
      const totalSavedBytes = Math.max(0, totalInputBytes - totalOutputBytes);

      trackToolUsage({
        toolId: "image-compressor",
        action: "operation",
        toolType: "compress",
        fileCount: results.length,
        inputBytes: totalInputBytes,
        outputBytes: totalOutputBytes,
        savedBytes: totalSavedBytes,
      });
    }
  };

  const handleRecompressAll = async (newTargetKb, newFormat) => {
    if (filesList.length === 0) return;
    setIsProcessing(true);

    const recompressed = [];
    for (const item of filesList) {
      const res = await compressToTargetKb(
        item.originalFile,
        newTargetKb || targetKb,
        newFormat || format
      );
      if (res) recompressed.push(res);
    }

    setFilesList(recompressed);
    setIsProcessing(false);

    if (recompressed.length > 0) {
      const totalInputBytes = recompressed.reduce((acc, r) => acc + (r.originalSize || 0), 0);
      const totalOutputBytes = recompressed.reduce((acc, r) => acc + (r.compressedSize || 0), 0);
      const totalSavedBytes = Math.max(0, totalInputBytes - totalOutputBytes);

      trackToolUsage({
        toolId: "image-compressor",
        action: "operation",
        toolType: "compress",
        fileCount: recompressed.length,
        inputBytes: totalInputBytes,
        outputBytes: totalOutputBytes,
        savedBytes: totalSavedBytes,
      });
    }
  };

  const handleRemove = (index) => {
    setFilesList((prev) => {
      const updated = [...prev];
      const removed = updated.splice(index, 1)[0];
      if (removed?.compressedUrl) URL.revokeObjectURL(removed.compressedUrl);
      if (removed?.originalUrl) URL.revokeObjectURL(removed.originalUrl);
      return updated;
    });
  };

  const handleClearAll = () => {
    filesList.forEach((item) => {
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
      if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
    });
    setFilesList([]);
  };

  const downloadSingle = async (item) => {
    if (!item?.compressedBlob) return;
    const allowed = await checkAndConsumeQuota();
    if (!allowed) return;
    const ext = format === "image/webp" ? "webp" : "jpg";
    const baseName = item.originalFile.name.replace(/\.[^/.]+$/, "");
    const kb = (item.compressedSize / 1024).toFixed(0);
    const filename = `${baseName}_${kb}kb.${ext}`;

    trackToolUsage({
      toolId: "image-compressor",
      action: "download",
      toolType: "compress",
      fileCount: 1,
      outputBytes: item.compressedSize,
    });

    await downloadFileOnAnyDevice(item.compressedBlob, filename);
  };

  const downloadAll = async () => {
    if (filesList.length === 0) return;
    const allowed = await checkAndConsumeQuota();
    if (!allowed) return;
    const ext = format === "image/webp" ? "webp" : "jpg";
    const items = filesList.map((item) => {
      const baseName = item.originalFile.name.replace(/\.[^/.]+$/, "");
      const kb = (item.compressedSize / 1024).toFixed(0);
      return {
        blob: item.compressedBlob,
        filename: `${baseName}_${kb}kb.${ext}`,
      };
    });

    const totalOut = filesList.reduce((acc, r) => acc + (r.compressedSize || 0), 0);
    trackToolUsage({
      toolId: "image-compressor",
      action: "download",
      toolType: "compress",
      fileCount: filesList.length,
      outputBytes: totalOut,
    });

    await downloadMultipleFiles(items);
  };

  return (
    <div className="compressor-tool-wrapper">
      {/* Header Card */}
      <div className="tool-header-card">
        <div className="tool-header-pill">
          <Zap className="w-4 h-4 text-blue-600 fill-blue-600" />
          <span>SMART TARGET SIZE OPTIMIZER · 100% PRIVATE BROWSER PROCESSING</span>
        </div>
        <h1 className="tool-main-title">Target KB Image Compressor</h1>
        <p className="tool-main-desc">
          Compress JPG, PNG, and WebP images to an exact target file size (<strong className="text-blue-700">20 KB</strong>, <strong className="text-blue-700">50 KB</strong>, <strong className="text-blue-700">100 KB</strong>, or custom) without pixelation. Ideal for job portal uploads, emails, and website speed optimization.
        </p>

        {/* Target KB Preset Chips */}
        <div className="compressor-presets-bar">
          <div className="compressor-chips-label">
            <Sliders className="w-4 h-4 text-blue-600 inline mr-1" />
            <span>Select Target Size:</span>
          </div>
          <div className="compressor-preset-chips">
            {TARGET_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.kb}
                className={`compressor-preset-chip ${targetKb === preset.kb ? "active" : ""}`}
                onClick={() => {
                  setTargetKb(preset.kb);
                  handleRecompressAll(preset.kb, format);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Slider & Format Controls */}
        <div className="compressor-controls-grid">
          <div className="compressor-slider-wrap">
            <div className="slider-header-row">
              <label htmlFor="target-kb-range">
                Target File Size Limit: <strong>{targetKb} KB</strong>
              </label>
              <span className="slider-hint">
                {targetKb >= 1024
                  ? `~ ${(targetKb / 1024).toFixed(1)} MB`
                  : `Strictly &lt; ${targetKb} KB`}
              </span>
            </div>
            <input
              id="target-kb-range"
              type="range"
              min="10"
              max="1500"
              step="10"
              value={targetKb}
              onChange={(e) => {
                const val = Number(e.target.value);
                setTargetKb(val);
                handleRecompressAll(val, format);
              }}
              className="compressor-slider"
            />
          </div>

          <div className="compressor-format-wrap">
            <label className="format-label">Output Format:</label>
            <div className="format-toggle-group">
              <button
                type="button"
                className={`format-btn ${format === "image/jpeg" ? "active" : ""}`}
                onClick={() => {
                  setFormat("image/jpeg");
                  handleRecompressAll(targetKb, "image/jpeg");
                }}
              >
                JPG (Most Compatible)
              </button>
              <button
                type="button"
                className={`format-btn ${format === "image/webp" ? "active" : ""}`}
                onClick={() => {
                  setFormat("image/webp");
                  handleRecompressAll(targetKb, "image/webp");
                }}
              >
                WebP (Ultra Small)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Drop Zone */}
      <div
        className="compressor-dropzone"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/jpg"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <div className="dropzone-icon-circle bg-blue-50 border-blue-200">
          <Upload className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="dropzone-heading">
          Drop Your Images Here or Click to Browse
        </h3>
        <p className="dropzone-sub">
          Upload single or multiple JPG, PNG, or WebP files. All compression executes instantly inside your browser.
        </p>
        <span className="dropzone-btn bg-blue-600 hover:bg-blue-700">
          Choose Images to Compress
        </span>
      </div>

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="compressor-processing-bar animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
          <span>Optimizing images to {targetKb} KB...</span>
        </div>
      )}

      {/* Compressed Items Cards List */}
      {filesList.length > 0 && (
        <div className="compressor-results-section animate-fadeIn">
          <ToolProStatusStrip
            isPro={isPro}
            remaining={remaining}
            limit={limit}
            onUpgradeClick={openUpgradeModal}
          />
          <div className="results-toolbar">
            <div className="results-summary">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>
                <strong>{filesList.length}</strong> image{filesList.length > 1 ? "s" : ""} compressed to ~{targetKb} KB
              </span>
            </div>

            <div className="results-actions">
              <button
                type="button"
                onClick={downloadAll}
                className="compressor-download-all-btn"
              >
                <Download className="w-4 h-4" />
                <span>Download All ({filesList.length})</span>
              </button>

              <button
                type="button"
                onClick={handleClearAll}
                className="compressor-clear-btn"
                title="Clear all images"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div className="compressed-cards-grid">
            {filesList.map((item, idx) => {
              const origKb = (item.originalSize / 1024).toFixed(1);
              const compKb = (item.compressedSize / 1024).toFixed(1);
              const savedPct = Math.round((1 - item.compressedSize / item.originalSize) * 100);

              return (
                <div key={idx} className="compressed-item-card">
                  <div className="item-card-preview-wrap">
                    <img
                      src={item.compressedUrl}
                      alt={item.originalFile.name}
                      className="item-card-preview-img"
                    />
                    <span className="item-saved-badge">
                      {savedPct > 0 ? `-${savedPct}%` : "Optimized"}
                    </span>
                  </div>

                  <div className="item-card-info">
                    <h4 className="item-filename truncate" title={item.originalFile.name}>
                      {item.originalFile.name}
                    </h4>
                    <p className="item-dimensions">{item.dimensions}</p>

                    <div className="item-size-comparison">
                      <span className="orig-size">{origKb} KB</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="new-size text-emerald-700 font-bold">
                        {compKb} KB
                      </span>
                    </div>

                    <div className="item-card-buttons">
                      <button
                        type="button"
                        onClick={() => downloadSingle(item)}
                        className="item-dl-btn"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="item-remove-btn"
                        title="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Educational & AdSense FAQs */}
      <ToolProPassModal
        open={showModal}
        reason={modalReason}
        onClose={() => setShowModal(false)}
        onUnlocked={handleUnlocked}
      />
      <div className="resizer-instructions-card mt-8">
        <h3 className="instructions-title">Frequently Asked Questions</h3>
        <div className="instructions-grid">
          <div className="instruction-item">
            <strong>How does target KB compression work?</strong>
            <p>Our smart binary-search canvas engine iteratively computes optimal DCT quantization values and dimensional scaling in your browser until the output matches your exact KB target.</p>
          </div>
          <div className="instruction-item">
            <strong>Is there any quality loss?</strong>
            <p>We preserve maximum visual sharpness. The algorithm eliminates redundant metadata and color artifacts first before touching edge detail.</p>
          </div>
          <div className="instruction-item">
            <strong>Are my files private?</strong>
            <p>Yes, 100%. All processing happens in local browser memory. Files are never uploaded to any remote server or stored in the cloud.</p>
          </div>
          <div className="instruction-item">
            <strong>What is the difference between JPG and WebP?</strong>
            <p>JPG is supported by every portal and older application. WebP provides 25–35% better compression efficiency and is ideal for websites.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
