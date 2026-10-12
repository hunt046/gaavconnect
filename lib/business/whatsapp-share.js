/**
 * WhatsApp Share Utility for GaavConnect Businesses
 * Formats a high-conversion digital card summary for WhatsApp chats & status.
 */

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
