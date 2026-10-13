"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ZoomIn, ZoomOut, RotateCw, Check, X, Move, Sparkles, RefreshCw } from "lucide-react";

/**
 * ImageCropModal
 *
 * Professional Instagram & Swiggy-style image cropper.
 * Allows users and admins to crop, zoom, pan, and rotate any photo
 * before uploading to Cloudinary, ensuring all business cards and banners
 * look pixel-perfect across desktop, tablet, and mobile screens.
 */
export default function ImageCropModal({
  file,
  aspectRatio: initialAspect = "16:9", // "16:9", "4:3", "1:1", "free"
  title = "Crop & Frame Photo",
  subtitle = "Drag and zoom to frame your business photo perfectly",
  onCropComplete,
  onClose,
}) {
  const [aspect, setAspect] = useState(initialAspect);
  const [imageSrc, setImageSrc] = useState(null);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState(false);

  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const pinchStartDistRef = useRef(null);

  // Load File to Object URL
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Read image natural dimensions
  const onImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setNaturalSize({ width: naturalWidth, height: naturalHeight });
    resetTransform(naturalWidth, naturalHeight, aspect);
  };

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

  const resetTransform = useCallback((w = naturalSize.width, h = naturalSize.height, asp = aspect) => {
    if (!w || !h) return;
    const targetRatio = getTargetRatio(asp);
    const imgRatio = w / h;

    // Default zoom to fill the frame
    let defaultZoom = 1;
    if (imgRatio > targetRatio) {
      defaultZoom = 1;
    } else {
      defaultZoom = 1;
    }
    setZoom(defaultZoom);
    setPan({ x: 0, y: 0 });
    setRotation(0);
  }, [naturalSize, aspect, getTargetRatio]);

  // Handle pointer down (Mouse & Touch Drag)
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignored if unsupported
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || pinchStartDistRef.current) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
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
    if (!imageRef.current || !containerRef.current || !file) return;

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

      // Fill canvas background (clean dark neutral)
      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, exportWidth, exportHeight);

      // Calculate scale from preview container to output canvas
      const scaleToExport = exportWidth / cropBox.width;

      // Transform context
      ctx.save();
      // Move origin to center of export canvas
      ctx.translate(exportWidth / 2, exportHeight / 2);

      // Apply pan
      ctx.translate(pan.x * scaleToExport, pan.y * scaleToExport);

      // Apply rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply zoom
      ctx.scale(zoom, zoom);

      // Draw the image centered
      // We calculate displayed dimensions based on container base size
      const isRotated = rotation === 90 || rotation === 270;
      const sourceW = isRotated ? naturalSize.height : naturalSize.width;
      const sourceH = isRotated ? naturalSize.width : naturalSize.height;

      // Fit image into preview box as base reference
      const fitScale = Math.max(cropBox.width / naturalSize.width, cropBox.height / naturalSize.height);
      const drawWidth = naturalSize.width * fitScale * scaleToExport;
      const drawHeight = naturalSize.height * fitScale * scaleToExport;

      ctx.drawImage(
        img,
        -drawWidth / 2,
        -drawHeight / 2,
        drawWidth,
        drawHeight
      );

      ctx.restore();

      // Convert Canvas to Blob
      const blob = await new Promise((resolve) => {
        canvas.toBlob(
          (b) => resolve(b),
          "image/jpeg",
          0.92
        );
      });

      if (!blob) throw new Error("Failed to generate cropped image");

      const croppedFileName = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_") + "-cropped.jpg";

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

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cropper-title"
    >
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/80 bg-slate-900/90">
          <div>
            <h3 id="cropper-title" className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>{title}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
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

        {/* Workspace Canvas */}
        <div className="p-4 sm:p-5 flex flex-col items-center bg-slate-950">
          {/* Ratio Selector Buttons */}
          <div className="flex items-center gap-2 mb-3 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            <span className="text-slate-400 px-2 text-[11px] uppercase tracking-wider">Aspect Ratio:</span>
            {[
              { id: "16:9", label: "16:9 Banner" },
              { id: "4:3", label: "4:3 Standard" },
              { id: "1:1", label: "1:1 Square" },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setAspect(r.id);
                  resetTransform(naturalSize.width, naturalSize.height, r.id);
                }}
                className={`px-2.5 py-1 rounded-lg transition ${
                  aspect === r.id
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Cropper Viewport Box */}
          <div
            className="relative w-full overflow-hidden rounded-xl border-2 border-emerald-500/70 shadow-inner bg-slate-900 flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
            style={{
              aspectRatio: `${targetRatio}`,
              maxHeight: "360px",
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
            {/* Guide Grid Overlay */}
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
            <div className="absolute top-2.5 left-2.5 z-30 pointer-events-none bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-medium text-slate-300 flex items-center gap-1.5">
              <Move className="w-3 h-3 text-emerald-400" />
              <span>Drag to move • Zoom to resize</span>
            </div>

            {/* Target Image */}
            {imageSrc && (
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
            )}
          </div>

          {/* Interactive Controls Bar */}
          <div className="w-full mt-4 flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            {/* Zoom Slider */}
            <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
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
                className="w-full accent-emerald-500 h-1.5 bg-slate-750 rounded-lg cursor-pointer"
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
              <span className="text-xs font-mono text-slate-400 w-10 text-right">{Math.round(zoom * 100)}%</span>
            </div>

            {/* Rotate & Reset Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRotate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition border border-slate-700"
                title="Rotate 90 degrees clockwise"
              >
                <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Rotate 90°</span>
              </button>
              <button
                type="button"
                onClick={() => resetTransform()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition border border-slate-700"
                title="Reset zoom and position"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-slate-800 bg-slate-900/90">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition disabled:opacity-50"
          >
            Cancel / रद्द करा
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            disabled={isProcessing}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-950 transition transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing Crop…</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Confirm & Upload / सेव्ह करा</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
