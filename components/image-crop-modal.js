"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Check,
  X,
  Move,
  Sparkles,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Sliders,
} from "lucide-react";

/**
 * ImageCropModal
 *
 * Professional Instagram & Swiggy-style image cropper.
 * Supports:
 * 1. Direct Touch & Mouse Dragging on canvas
 * 2. Dedicated 4-Way D-Pad Arrow Buttons (Up, Down, Left, Right, Center)
 * 3. Quick Board Alignment Presets (Top Board, Center, Bottom)
 * 4. Fine-Tune Position & Zoom Sliders
 * 5. 90° Clockwise Rotation
 * 6. Aspect Ratio presets: 16:9 Banner, 4:3 Standard, 1:1 Square
 * 7. Supports either local File OR existing image URL (re-cropping)
 */
export default function ImageCropModal({
  file,
  imageUrl,
  aspectRatio: initialAspect = "16:9",
  title = "Crop & Frame Photo / फोटो ॲडजस्ट करा",
  subtitle = "Drag or use arrows to position your board & photo perfectly",
  onCropComplete,
  onClose,
}) {
  const [aspect, setAspect] = useState(initialAspect);
  const [imageSrc, setImageSrc] = useState(null);
  const [loadedFile, setLoadedFile] = useState(file || null);
  const [isLoadingImage, setIsLoadingImage] = useState(!file && Boolean(imageUrl));
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSliders, setShowSliders] = useState(false);

  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const pinchStartDistRef = useRef(null);

  // Load File or fetch Image URL into object URL
  useEffect(() => {
    let active = true;

    if (file) {
      setLoadedFile(file);
      const url = URL.createObjectURL(file);
      setImageSrc(url);
      return () => URL.revokeObjectURL(url);
    } else if (imageUrl) {
      setIsLoadingImage(true);
      fetch(imageUrl)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch image");
          return res.blob();
        })
        .then((blob) => {
          if (!active) return;
          const extName = (imageUrl.split("/").pop() || "photo.jpg").split("?")[0];
          const fetchedFile = new File([blob], extName, {
            type: blob.type || "image/jpeg",
          });
          setLoadedFile(fetchedFile);
          const url = URL.createObjectURL(blob);
          setImageSrc(url);
          setIsLoadingImage(false);
        })
        .catch((err) => {
          if (!active) return;
          console.warn("Could not blob-fetch imageUrl, fallback to direct URL:", err);
          setImageSrc(imageUrl);
          setIsLoadingImage(false);
        });
    }

    return () => {
      active = false;
    };
  }, [file, imageUrl]);

  const getTargetRatio = useCallback((aspectKey) => {
    switch (aspectKey) {
      case "16:9":
        return 16 / 9;
      case "4:3":
        return 4 / 3;
      case "1:1":
        return 1;
      default:
        return 16 / 9;
    }
  }, []);

  const resetTransform = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRotation(0);
  }, []);

  const onImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setNaturalSize({ width: naturalWidth, height: naturalHeight });
    resetTransform();
  };

  // Calculate pan boundaries based on current zoom and container size
  const getBounds = useCallback(() => {
    if (!containerRef.current || !naturalSize.width || !naturalSize.height) {
      return { maxPanX: 250, maxPanY: 350 };
    }
    const box = containerRef.current.getBoundingClientRect();
    const isRot = rotation === 90 || rotation === 270;
    const effW = isRot ? naturalSize.height : naturalSize.width;
    const effH = isRot ? naturalSize.width : naturalSize.height;

    const fitScale = Math.max(box.width / effW, box.height / effH) * zoom;
    const renderedW = effW * fitScale;
    const renderedH = effH * fitScale;

    const maxPanX = Math.max(60, Math.round(Math.abs(renderedW - box.width) / 2));
    const maxPanY = Math.max(60, Math.round(Math.abs(renderedH - box.height) / 2));
    return { maxPanX, maxPanY };
  }, [naturalSize, rotation, zoom]);

  // Nudge pan by delta
  const nudge = (dx, dy) => {
    setPan((prev) => ({
      x: Math.round(prev.x + dx),
      y: Math.round(prev.y + dy),
    }));
  };

  // Quick Preset Alignments (Top Board, Center, Bottom)
  const alignPosition = (vertical) => {
    const { maxPanY } = getBounds();
    if (vertical === "top") {
      // In CSS, positive translate Y shifts the image DOWNwards, bringing the TOP of the image into frame!
      setPan((p) => ({ ...p, y: Math.round(maxPanY * 0.9) }));
    } else if (vertical === "bottom") {
      setPan((p) => ({ ...p, y: -Math.round(maxPanY * 0.9) }));
    } else {
      setPan((p) => ({ ...p, y: 0 }));
    }
  };

  // Handle pointer down (Mouse & Touch Drag on Canvas)
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignored
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || pinchStartDistRef.current) return;
    setPan({
      x: Math.round(e.clientX - dragStart.x),
      y: Math.round(e.clientY - dragStart.y),
    });
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    try {
      if (e?.pointerId && e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignored
    }
  };

  // Mouse wheel zoom (Desktop / Laptop trackpad)
  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((prev) => Math.min(3.5, Math.max(0.6, parseFloat((prev + delta).toFixed(2)))));
  };

  // Touch Pinch-to-zoom support (Mobile / Tablet)
  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartDistRef.current = dist;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = dist / pinchStartDistRef.current;
      setZoom((prev) => Math.min(3.5, Math.max(0.6, prev * delta)));
      pinchStartDistRef.current = dist;
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };

  // Rotate 90 degrees clockwise
  const handleRotate = () => {
    setRotation((r) => (r + 90) % 360);
  };

  // Zoom in / out steps
  const handleZoomChange = (newZoom) => {
    setZoom(Math.min(3.5, Math.max(0.6, parseFloat(newZoom))));
  };

  // Render crop to Canvas and Export File
  const handleApplyCrop = async () => {
    if (!imageRef.current || !containerRef.current) return;

    setIsProcessing(true);

    try {
      const img = imageRef.current;
      const cropBox = containerRef.current.getBoundingClientRect();
      const targetRatio = getTargetRatio(aspect);

      // Determine output canvas size (crisp resolution)
      let exportWidth = 1280;
      let exportHeight = Math.round(exportWidth / targetRatio);
      if (aspect === "1:1") {
        exportWidth = 800;
        exportHeight = 800;
      } else if (aspect === "4:3") {
        exportWidth = 1200;
        exportHeight = 900;
      }

      const canvas = document.createElement("canvas");
      canvas.width = exportWidth;
      canvas.height = exportHeight;
      const ctx = canvas.getContext("2d");

      if (!ctx) throw new Error("Could not initialize canvas context");

      // Fill canvas with soft blurred image backdrop so zooming out never bakes solid black bars
      ctx.fillStyle = "#eef3eb";
      ctx.fillRect(0, 0, exportWidth, exportHeight);
      ctx.save();
      ctx.filter = "blur(28px) saturate(1.15)";
      const bgScale = Math.max((exportWidth + 48) / naturalSize.width, (exportHeight + 48) / naturalSize.height);
      const bgW = naturalSize.width * bgScale;
      const bgH = naturalSize.height * bgScale;
      ctx.drawImage(img, (exportWidth - bgW) / 2, (exportHeight - bgH) / 2, bgW, bgH);
      ctx.restore();

      // Scale ratio from preview container to exported canvas
      const scaleToExport = exportWidth / cropBox.width;

      // Transform context
      ctx.save();
      ctx.translate(exportWidth / 2, exportHeight / 2);
      ctx.translate(pan.x * scaleToExport, pan.y * scaleToExport);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(zoom, zoom);

      // Fit image into preview box as base reference
      const fitScale = Math.max(cropBox.width / naturalSize.width, cropBox.height / naturalSize.height);
      const drawWidth = naturalSize.width * fitScale * scaleToExport;
      const drawHeight = naturalSize.height * fitScale * scaleToExport;

      ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      ctx.restore();

      // Convert Canvas to Blob
      const blob = await new Promise((resolve) => {
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92);
      });

      if (!blob) throw new Error("Failed to generate cropped image");

      const baseName = loadedFile?.name
        ? loadedFile.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_")
        : "photo";
      const croppedFileName = `${baseName}-cropped.jpg`;

      const croppedFile = new File([blob], croppedFileName, {
        type: "image/jpeg",
        lastModified: Date.now(),
      });

      if (onCropComplete) {
        await onCropComplete(croppedFile, blob);
      }
    } catch (err) {
      console.error("[CROPPER ERROR]", err);
      alert("Failed to process image crop: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const targetRatio = getTargetRatio(aspect);
  const { maxPanX, maxPanY } = getBounds();

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cropper-title"
    >
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto text-slate-100 max-h-[94vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-800 bg-slate-900/95 shrink-0">
          <div>
            <h3 id="cropper-title" className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>{title}</span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Workspace */}
        <div className="p-3 sm:p-5 flex flex-col items-center bg-slate-950 overflow-y-auto flex-1">
          {/* Ratio Selector Buttons */}
          <div className="flex items-center justify-center gap-1.5 mb-2.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-semibold w-full max-w-md">
            <span className="text-slate-400 px-1 text-[11px] uppercase tracking-wider hidden xs:inline">Frame:</span>
            {[
              { id: "16:9", label: "16:9 Banner (बॅनर)" },
              { id: "4:3", label: "4:3 Standard" },
              { id: "1:1", label: "1:1 Square (लोगो)" },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setAspect(r.id);
                  resetTransform();
                }}
                className={`px-2.5 py-1 rounded-lg transition text-xs font-medium ${
                  aspect === r.id
                    ? "bg-emerald-600 text-white shadow-sm font-semibold"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Quick Board Position Presets (Top / Center / Bottom) */}
          <div className="flex items-center justify-center gap-2 mb-2.5 text-xs w-full max-w-md">
            <span className="text-[11px] text-slate-400 font-medium">Quick Align:</span>
            <button
              type="button"
              onClick={() => alignPosition("top")}
              className="px-2.5 py-1 bg-emerald-950/70 border border-emerald-700/60 hover:bg-emerald-900 text-emerald-300 rounded-lg text-xs font-semibold transition"
              title="Show top board/signage of shop"
            >
              ⬆️ Top Board (वरचा बोर्ड)
            </button>
            <button
              type="button"
              onClick={() => alignPosition("center")}
              className="px-2.5 py-1 bg-slate-850 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold transition"
            >
              🎯 Center (मध्य)
            </button>
            <button
              type="button"
              onClick={() => alignPosition("bottom")}
              className="px-2.5 py-1 bg-slate-850 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold transition"
            >
              ⬇️ Bottom (तळ)
            </button>
          </div>

          {/* Cropper Viewport Box */}
          <div
            className="relative w-full overflow-hidden rounded-xl border-2 border-emerald-500/80 shadow-2xl bg-slate-900 flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
            style={{
              aspectRatio: `${targetRatio}`,
              maxHeight: "320px",
            }}
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Guide Grid Overlay (Rule of Thirds) */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none z-20 border border-emerald-500/20">
              <div className="border-r border-b border-emerald-500/20" />
              <div className="border-r border-b border-emerald-500/20" />
              <div className="border-b border-emerald-500/20" />
              <div className="border-r border-b border-emerald-500/20" />
              <div className="border-r border-b border-emerald-500/20" />
              <div className="border-b border-emerald-500/20" />
              <div className="border-r border-emerald-500/20" />
              <div className="border-r border-emerald-500/20" />
              <div />
            </div>

            {/* Hint Chip */}
            <div className="absolute top-2.5 left-2.5 z-30 pointer-events-none bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-medium text-emerald-300 flex items-center gap-1.5 border border-emerald-500/30">
              <Move className="w-3 h-3 text-emerald-400" />
              <span>✋ Drag photo or use arrow buttons below</span>
            </div>

            {/* Target Image */}
            {isLoadingImage ? (
              <div className="flex flex-col items-center justify-center gap-2 text-slate-400 py-12">
                <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
                <span className="text-xs">Loading image…</span>
              </div>
            ) : imageSrc ? (
              <img
                ref={imageRef}
                src={imageSrc}
                alt="Crop candidate"
                onLoad={onImageLoad}
                draggable={false}
                className="pointer-events-none select-none max-w-none transition-transform duration-75"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) rotate(${rotation}deg) scale(${zoom})`,
                  transformOrigin: "center center",
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : null}
          </div>

          {/* D-Pad Directional Arrow Buttons & Zoom Controls */}
          <div className="w-full mt-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            {/* Row 1: Directional D-Pad & Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* 4-Way Arrow Controls */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Move className="w-3 h-3 text-emerald-400" />
                  <span>Move / सरकवा:</span>
                </span>
                <div className="inline-flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1">
                  <button
                    type="button"
                    onClick={() => nudge(0, -25)}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-200 hover:text-white transition active:scale-90"
                    title="Move Up (वर)"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudge(0, 25)}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-200 hover:text-white transition active:scale-90"
                    title="Move Down (खाली)"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudge(-25, 0)}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-200 hover:text-white transition active:scale-90"
                    title="Move Left (डावीकडे)"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudge(25, 0)}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-200 hover:text-white transition active:scale-90"
                    title="Move Right (उजवीकडे)"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Rotate, Sliders Toggle & Reset */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition border border-slate-700"
                  title="Rotate 90 degrees clockwise"
                >
                  <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Rotate 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSliders(!showSliders)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition border ${
                    showSliders
                      ? "bg-emerald-950 border-emerald-600 text-emerald-300"
                      : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                  }`}
                  title="Toggle fine position sliders"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Sliders</span>
                </button>
                <button
                  type="button"
                  onClick={resetTransform}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition border border-slate-700"
                  title="Reset position and zoom"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Row 2: Zoom Slider */}
            <div className="flex items-center gap-2.5 pt-1 border-t border-slate-800/80">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider w-16">
                Zoom (झूम):
              </span>
              <button
                type="button"
                onClick={() => handleZoomChange(zoom - 0.15)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="0.6"
                max="3.0"
                step="0.05"
                value={zoom}
                onChange={(e) => handleZoomChange(e.target.value)}
                className="flex-1 accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                aria-label="Zoom scale"
              />
              <button
                type="button"
                onClick={() => handleZoomChange(zoom + 0.15)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono text-slate-400 w-12 text-right">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            {/* Optional Fine-Tune Position Sliders */}
            {showSliders && (
              <div className="pt-2 border-t border-slate-800 flex flex-col gap-2 animate-fade-in">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400 w-24 text-[11px]">↕ Vertical (वर/खाली):</span>
                  <input
                    type="range"
                    min={-maxPanY}
                    max={maxPanY}
                    step="5"
                    value={pan.y}
                    onChange={(e) => setPan((p) => ({ ...p, y: parseInt(e.target.value, 10) }))}
                    className="flex-1 accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <span className="text-slate-400 font-mono w-12 text-right text-[11px]">{pan.y}px</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400 w-24 text-[11px]">↔ Horizontal (आडवे):</span>
                  <input
                    type="range"
                    min={-maxPanX}
                    max={maxPanX}
                    step="5"
                    value={pan.x}
                    onChange={(e) => setPan((p) => ({ ...p, x: parseInt(e.target.value, 10) }))}
                    className="flex-1 accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <span className="text-slate-400 font-mono w-12 text-right text-[11px]">{pan.x}px</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-4 sm:px-5 py-3 border-t border-slate-800 bg-slate-900/95 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition disabled:opacity-50"
          >
            Cancel / रद्द करा
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            disabled={isProcessing || isLoadingImage}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-950 transition transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing Crop…</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Confirm & Save / सेव्ह करा</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
