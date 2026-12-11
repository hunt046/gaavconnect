import QRCode from "qrcode";

/**
 * Wrap long text cleanly into max lines that fit inside maxWidth on a 2D canvas.
 */
export function wrapCanvasLines(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word);
        current = "";
      }
      if (lines.length === maxLines - 1) {
        // Put remaining words cleanly into last line, ellipsizing only if overflow occurs
        let remaining = [current, ...words.slice(i + 1)].filter(Boolean).join(" ");
        let trimmed = false;
        while (remaining.length > 3 && ctx.measureText(`${remaining}…`).width > maxWidth) {
          remaining = remaining.slice(0, -1).trimEnd();
          trimmed = true;
        }
        lines.push(trimmed ? `${remaining}…` : remaining);
        return lines;
      }
    }
  }

  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generate a high-resolution (900x1240) branded PNG QR Standee poster suitable
 * for desktop printing, iPhone Photos saving, and WhatsApp sharing.
 */
export async function generateBrandedQrStandeePng({
  title,
  locationText,
  phoneText,
  canonicalUrl,
  isPaidMember,
  isFeaturedListing,
}) {
  const W = 900;
  const H = 1240;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  // 1. Luxury Deep Emerald Gradient Canvas Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#0f241a");
  bgGrad.addColorStop(0.55, "#1c3d2e");
  bgGrad.addColorStop(1, "#0d1f16");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative glow orbs
  const topGlow = ctx.createRadialGradient(W * 0.82, 120, 20, W * 0.82, 120, 340);
  topGlow.addColorStop(0, "rgba(216, 237, 145, 0.22)");
  topGlow.addColorStop(1, "rgba(216, 237, 145, 0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  // Crisp inner metallic border frame
  drawRoundedRectPath(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.strokeStyle = isFeaturedListing ? "rgba(251, 191, 36, 0.45)" : "rgba(216, 237, 145, 0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Top Status Pill
  const badgeText = isFeaturedListing
    ? "✓ VERIFIED & FEATURED PARTNER · GAAVCONNECT"
    : isPaidMember
    ? "✓ VERIFIED PARTNER · GAAVCONNECT"
    : "OFFICIAL DIGITAL STOREFRONT · GAAVCONNECT";
  ctx.font = "800 20px Arial, Helvetica, sans-serif";
  const badgeWidth = Math.min(W - 140, ctx.measureText(badgeText).width + 54);
  const badgeX = (W - badgeWidth) / 2;
  drawRoundedRectPath(ctx, badgeX, 68, badgeWidth, 46, 23);
  ctx.fillStyle = "rgba(216, 237, 145, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(216, 237, 145, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#d8ed91";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, W / 2, 92);

  // 3. Business Title (1–2 wrapped lines centered cleanly)
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 46px Arial, Helvetica, sans-serif";
  const titleLines = wrapCanvasLines(ctx, title || "Business Storefront", W - 120, 2);
  let cursorY = 165;
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += 56;
  }

  // Location Subhead
  if (locationText) {
    ctx.fillStyle = "rgba(236, 253, 245, 0.88)";
    ctx.font = "700 24px Arial, Helvetica, sans-serif";
    ctx.fillText(`📍 ${locationText}, Maharashtra`, W / 2, cursorY + 8);
    cursorY += 44;
  }

  // 4. White Card Container for QR Code
  const cardTop = Math.max(300, cursorY + 18);
  const cardW = 680;
  const cardX = (W - cardW) / 2;
  const cardH = 660;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  drawRoundedRectPath(ctx, cardX, cardTop, cardW, cardH, 36);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  // Render high-res QR code onto offscreen canvas and draw centered
  const qrSize = 480;
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, canonicalUrl, {
    width: qrSize,
    margin: 1,
    errorCorrectionLevel: "H",
    color: {
      dark: "#10261b",
      light: "#ffffff",
    },
  });
  ctx.drawImage(qrCanvas, (W - qrSize) / 2, cardTop + 36, qrSize, qrSize);

  // Scan Callout inside White Card
  ctx.fillStyle = "#1c3d2e";
  ctx.font = "900 24px Arial, Helvetica, sans-serif";
  ctx.fillText("SCAN TO VISIT OUR WEBSITE", W / 2, cardTop + 558);

  ctx.fillStyle = "#475569";
  ctx.font = "700 18px Arial, Helvetica, sans-serif";
  const cleanDisplayUrl = String(canonicalUrl || "").replace(/^https?:\/\//, "");
  const displayUrlLines = wrapCanvasLines(ctx, cleanDisplayUrl, cardW - 64, 2);
  let urlY = cardTop + 596;
  for (const uLine of displayUrlLines) {
    ctx.fillText(uLine, W / 2, urlY);
    urlY += 24;
  }

  // 5. Bottom Contact & Branding Bar
  const footerY = cardTop + cardH + 62;
  if (phoneText) {
    ctx.fillStyle = "#d8ed91";
    ctx.font = "900 30px Arial, Helvetica, sans-serif";
    ctx.fillText(`📞 Call / WhatsApp: ${phoneText}`, W / 2, footerY);
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.font = "700 20px Arial, Helvetica, sans-serif";
  ctx.fillText(
    "0% Commission · Direct Customer Connect · Powered by GaavConnect.in",
    W / 2,
    phoneText ? footerY + 48 : footerY + 18
  );

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode QR poster PNG."))),
      "image/png",
      1
    );
  });
  const dataUrl = canvas.toDataURL("image/png");

  return { blob, dataUrl };
}
