/**
 * Client-side anonymous tracking utility for free & Pro online tools.
 * 100% privacy-compliant: Never sends file content or sensitive metadata.
 * Uses Beacon API with fetch keepalive fallback.
 */

const PRO_STORAGE_KEY = "gc_tool_pro_token_v1";

export function trackToolUsage({
  toolId = "pdf",
  action = "view",
  toolType = "all",
  fileCount = 1,
  inputBytes = 0,
  outputBytes = 0,
  savedBytes = 0,
  sessionId = "",
} = {}) {
  try {
    if (typeof window === "undefined") return;

    let proToken = "";
    try {
      proToken = window.localStorage.getItem(PRO_STORAGE_KEY) || "";
    } catch {}

    const body = JSON.stringify({
      toolId,
      action,
      toolType,
      fileCount: Number(fileCount) || 1,
      inputBytes: Math.max(0, Math.round(Number(inputBytes) || 0)),
      outputBytes: Math.max(0, Math.round(Number(outputBytes) || 0)),
      savedBytes: Math.max(0, Math.round(Number(savedBytes) || 0)),
      sessionId: String(sessionId || ""),
      ...(proToken ? { proToken } : {}),
    });

    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/tools/track", blob)) {
        return;
      }
    }

    fetch("/api/tools/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Fail silently in client
  }
}
