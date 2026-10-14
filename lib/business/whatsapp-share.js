/**
 * WhatsApp Share Utility for GaavConnect Businesses
 * Formats a high-conversion digital card summary for WhatsApp chats & status.
 */

/**
 * Normalizes any phone number into a valid WhatsApp E.164 international phone number.
 * Ensures India country code (91) is present for 10-digit Indian numbers and strips any leading 0.
 */
export function normalizeWhatsAppNumber(raw) {
  if (!raw) return "";
  let digits = String(raw).trim();
  
  // Strip URL prefixes if user entered a full URL
  digits = digits.replace(/^https?:\/\/(wa\.me|api\.whatsapp\.com\/send\/?\??phone=)\/?/i, "");
  
  // Extract only digits
  digits = digits.replace(/\D/g, "");
  
  // Strip leading zero(s) (e.g. 09823456789 -> 9823456789)
  digits = digits.replace(/^0+/, "");
  
  // If 10 digits (standard Indian mobile starting with 6, 7, 8, or 9), prefix with 91
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  
  // If 12 digits starting with 91 (already includes India country code)
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits;
  }
  
  return digits;
}

/**
 * Generates a bulletproof WhatsApp URL that opens reliably on WhatsApp Desktop, Mobile, and Web.
 */
export function getBusinessWhatsAppUrl(rawPhone, businessName = "", withText = true) {
  const cleanNumber = normalizeWhatsAppNumber(rawPhone);
  if (!cleanNumber) return "";
  
  if (!withText) {
    return `https://api.whatsapp.com/send/?phone=${cleanNumber}`;
  }
  
  const greeting = businessName
    ? `Namaskar, I found ${businessName} on GaavConnect.in and would like to inquire about your products/services.`
    : `Namaskar, I found your listing on GaavConnect.in and would like to connect.`;
    
  return `https://api.whatsapp.com/send/?phone=${cleanNumber}&text=${encodeURIComponent(greeting)}`;
}

export function buildBusinessWhatsAppShareText(item, siteUrl = "") {
  if (!item) return "";

  const name = item.name || "Local Business";
  const place = [item.address?.area, item.address?.city, item.location?.name]
    .filter(Boolean)
    .filter((value, i, all) => all.indexOf(value) === i)
    .join(", ");

  const phone = item.contact?.phone;
  const whatsapp = item.contact?.whatsapp;
  const offer = item.isSponsored && item.sponsoredTagline ? item.sponsoredTagline.trim() : null;
  const services =
    Array.isArray(item.services) && item.services.length > 0
      ? item.services.slice(0, 3).join(" • ")
      : null;

  const baseUrl =
    siteUrl ||
    (typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://www.gaavconnect.in");
  const businessUrl = `${baseUrl}/businesses/${item.slug}`;

  const lines = [
    `🏪 *${name}*`,
    place ? `📍 Location: ${place}` : null,
    offer ? `🏷️ *Special Offer:* ${offer}` : null,
    services ? `✨ Services: ${services}` : null,
    phone ? `📞 Call: ${phone}` : null,
    whatsapp && whatsapp !== phone ? `💬 WhatsApp: ${whatsapp}` : null,
    "",
    "✅ *Verified on GaavConnect Local Directory*",
    `👉 View photos, timings & get directions:\n${businessUrl}`,
  ].filter((line) => line !== null);

  return lines.join("\n");
}

export function openBusinessWhatsAppShare(item) {
  if (typeof window === "undefined") return;
  const text = buildBusinessWhatsAppShareText(item);
  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
}

export async function copyBusinessShareText(item) {
  if (typeof window === "undefined" || !navigator.clipboard) return false;
  try {
    const text = buildBusinessWhatsAppShareText(item);
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
