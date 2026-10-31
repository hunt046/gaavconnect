/**
 * Cross-platform, device-safe download utility.
 * Solves iOS Safari / WebKit blocking programmatic `a.download` on Blob URLs.
 * Uses Web Share API (Save Image / Save to Files) on mobile, falling back to
 * anchor download and new tab preview for 100% device compatibility.
 */

export function isIOSDevice() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function isMobileDevice() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  return (
    isIOSDevice() ||
    /Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  );
}

/**
 * Download or save a single file across iOS, Android, macOS, Windows, and Linux.
 * @param {Blob} blob - The file blob to download.
 * @param {string} filename - Target filename (e.g. "photo_48kb.jpg").
 * @returns {Promise<boolean>} True if action succeeded or was handled.
 */
export async function downloadFileOnAnyDevice(blob, filename) {
  if (!blob) return false;

  const isIOS = isIOSDevice();
  const isMobile = isMobileDevice();
  const mimeType =
    blob.type || (filename.endsWith(".pdf") ? "application/pdf" : "image/jpeg");

  // 1. Mobile Web Share API (ONLY for mobile phones / tablets where direct anchor downloads are often blocked by iOS WebKit)
  // On desktop (macOS / Windows / Linux), skip this so files download straight to Chrome's download shelf
  if (isMobile && typeof navigator !== "undefined" && typeof navigator.canShare === "function") {
    try {
      const file = new File([blob], filename, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: filename,
        });
        return true;
      }
    } catch (err) {
      // User tapped Cancel on the share sheet - this is normal behavior
      if (err.name === "AbortError") {
        return true;
      }
      console.warn("Mobile share failed, trying anchor fallback:", err);
    }
  }

  // 2. Standard Anchor Download (Desktop Chrome, Firefox, Edge, Android)
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";

    // iOS WebKit needs target="_blank" if programmatic download is restricted
    if (isIOS) {
      a.target = "_blank";
    }

    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 2000);
    return true;
  } catch (downloadErr) {
    console.warn("Direct download link failed, trying new window fallback:", downloadErr);

    // 3. Fallback: Open in new tab so user can long-press / save
    try {
      const fallbackUrl = URL.createObjectURL(blob);
      const newWin = window.open(fallbackUrl, "_blank");
      if (!newWin) {
        window.location.href = fallbackUrl;
      }
      return true;
    } catch (openErr) {
      console.error("All download strategies failed:", openErr);
      return false;
    }
  }
}

/**
 * Batch download multiple files.
 * Supports iOS multi-file share when supported, or sequential downloads on desktop.
 * @param {Array<{ blob: Blob, filename: string }>} fileItems
 */
export async function downloadMultipleFiles(fileItems) {
  if (!Array.isArray(fileItems) || fileItems.length === 0) return;

  // On mobile: try multi-file share first
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    isMobileDevice()
  ) {
    try {
      const files = fileItems.map(
        (item) =>
          new File([item.blob], item.filename, {
            type: item.blob.type || "image/jpeg",
          })
      );

      if (navigator.canShare({ files })) {
        await navigator.share({
          files,
          title: "Download Processed Files",
        });
        return;
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      console.warn("Multi-share failed, falling back to sequential download:", err);
    }
  }

  // Fallback: sequential download with timing delay
  fileItems.forEach((item, index) => {
    setTimeout(() => {
      downloadFileOnAnyDevice(item.blob, item.filename);
    }, index * 300);
  });
}
