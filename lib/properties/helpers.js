export const DEFAULT_CONTACT_PHONE = "9373545169";
export const SECONDARY_CONTACT_PHONE = "9850461763";
export const DEFAULT_WHATSAPP_NUMBER = "919373545169";

export const MICRO_MARKET_LABELS = Object.freeze({
  vaitarna: "Vaitarna Dam & Backwaters",
  bhavali: "Bhavali Dam & Waterfall Valley",
  bhandardara: "Bhandardara & Arthur Lake",
  ghoti: "Ghoti & Samruddhi Corridor",
  igatpuri: "Igatpuri Hill Station",
  nashik_other: "Nashik District",
});

export const PROPERTY_TYPE_LABELS = Object.freeze({
  lake_touch: "Lake / Dam-Front Land",
  agricultural: "Agricultural Land",
  farmhouse: "Farmhouse Land / Plot",
  na_plot: "Collector NA Plot",
  commercial: "Highway / Commercial Land",
  resort_land: "Resort / Eco-Tourism Land",
});

export const PROPERTY_STATUS_LABELS = Object.freeze({
  published: "Available for Sale",
  under_offer: "Under Offer / Token Done",
  sold: "Sold Out",
  draft: "Draft (Hidden)",
});

export const NEGOTIATION_LABELS = Object.freeze({
  open: "Open to Negotiation",
  slightly_negotiable: "Slightly Negotiable",
  fixed: "Fixed / Non-Negotiable",
});

export function slugifyPropertyTitle(input) {
  if (!input || typeof input !== "string") return "";
  return input
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

/**
 * Extracts YouTube video ID from watch, youtu.be, shorts, or embed URLs.
 */
export function extractYouTubeVideoId(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function detectVideoSourceType(url) {
  if (!url || typeof url !== "string") return "external";
  if (extractYouTubeVideoId(url)) return "youtube";
  if (/res\.cloudinary\.com\/[^/]+\/video\/upload\//i.test(url)) return "cloudinary";
  return "external";
}

export function getYouTubeEmbedUrl(url) {
  const id = extractYouTubeVideoId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
}

/**
 * Extracts latitude/longitude coordinates from common Google Maps URLs
 * or raw "lat, lng" coordinate strings.
 */
export function extractCoordinatesFromInput(input) {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();

  const validateCoords = (latStr, lngStr) => {
    const lat = Number(latStr);
    const lng = Number(lngStr);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      return {
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
      };
    }
    return null;
  };

  // Raw "19.7123, 73.5123"
  const rawMatch = trimmed.match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (rawMatch) return validateCoords(rawMatch[1], rawMatch[2]);

  // Google Maps !3dLAT!4dLNG (exact pin)
  const bangMatch = trimmed.match(/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/);
  if (bangMatch) return validateCoords(bangMatch[1], bangMatch[2]);

  // Google Maps @LAT,LNG
  const atMatch = trimmed.match(/@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
  if (atMatch) return validateCoords(atMatch[1], atMatch[2]);

  // Google Maps ?q=LAT,LNG or &ll=LAT,LNG or ?center=LAT,LNG
  const queryMatch = trimmed.match(/[?&](?:q|ll|center)=(-?\d{1,2}(?:\.\d+)?)(?:,|%2C|\s+)(-?\d{1,3}(?:\.\d+)?)/i);
  if (queryMatch) return validateCoords(queryMatch[1], queryMatch[2]);

  return null;
}

export function buildGoogleMapsHref(property) {
  if (property?.googleMapsUrl) return property.googleMapsUrl;
  const lat = property?.coordinates?.latitude;
  const lng = property?.coordinates?.longitude;
  if (typeof lat === "number" && typeof lng === "number") {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return "";
}

export function buildGoogleMapsEmbedUrl(property) {
  const lat = property?.coordinates?.latitude;
  const lng = property?.coordinates?.longitude;
  if (typeof lat === "number" && typeof lng === "number") {
    return `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
  }
  const urlCoords = extractCoordinatesFromInput(property?.googleMapsUrl || "");
  if (urlCoords) {
    return `https://maps.google.com/maps?q=${urlCoords.latitude},${urlCoords.longitude}&z=15&output=embed`;
  }
  return "";
}

export function normalizeWhatsappNumber(raw) {
  const digits = String(raw || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, "");
  if (!digits) return DEFAULT_WHATSAPP_NUMBER;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function normalizeCallNumber(raw) {
  const digits = String(raw || DEFAULT_CONTACT_PHONE).replace(/\D/g, "");
  if (!digits) return DEFAULT_CONTACT_PHONE;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return digits;
}

export function buildPropertyInquiryWhatsappUrl(property, siteUrl = "https://www.gaavconnect.in") {
  const waNumber = normalizeWhatsappNumber(property?.contactWhatsapp || property?.contactPhone);
  const cleanSiteUrl = siteUrl.replace(/\/$/, "");
  const pageUrl = property?.slug ? `${cleanSiteUrl}/properties/${property.slug}` : `${cleanSiteUrl}/categories/real-estate-property`;

  const lines = [
    `Hello GaavConnect Real Estate Desk,`,
    `I am interested in this verified property listing:`,
    ``,
    `🏞️ *${property?.title || "Land Property"}*`,
    property?.locationText ? `📍 Location: ${property.locationText}` : "",
    property?.totalLand ? `📏 Total Land: ${property.totalLand}` : "",
    property?.landForSale ? `📐 For Sale: ${property.landForSale}` : "",
    property?.expectedPrice ? `💰 Price: ${property.expectedPrice}` : "",
    property?.specialFeature ? `🌊 Feature: ${property.specialFeature}` : "",
    ``,
    `🔗 Property Link: ${pageUrl}`,
    `Please share 7/12 Satbara details and schedule a site visit.`,
  ]
    .filter((line) => line !== "")
    .join("\n");

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(lines)}`;
}

export function buildPropertyShareText(property, siteUrl = "https://www.gaavconnect.in") {
  const cleanSiteUrl = siteUrl.replace(/\/$/, "");
  const pageUrl = property?.slug ? `${cleanSiteUrl}/properties/${property.slug}` : `${cleanSiteUrl}/categories/real-estate-property`;
  const phone = normalizeCallNumber(property?.contactPhone);

  return [
    `🏞️ *${property?.title || "LAND FOR SALE"}*`,
    ``,
    property?.locationText ? `📍 *Location:* ${property.locationText}` : "",
    property?.totalLand ? `📏 *Total Land:* ${property.totalLand}` : "",
    property?.landForSale ? `📐 *Available for Sale:* ${property.landForSale}` : "",
    property?.expectedPrice ? `💰 *Expected Price:* ${property.expectedPrice}` : "",
    property?.negotiationLabel ? `🤝 *Negotiation:* ${property.negotiationLabel}` : "",
    property?.specialFeature ? `🌊 *Special Feature:* ${property.specialFeature}` : "",
    property?.connectivity ? `🛣️ *Connectivity:* ${property.connectivity}` : "",
    ``,
    `📸 Photos, Video & Map Details:`,
    pageUrl,
    ``,
    `📞 Direct Contact: +91 ${phone}`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

export function buildPropertyWhatsappShareUrl(property, siteUrl = "https://www.gaavconnect.in") {
  return `https://wa.me/?text=${encodeURIComponent(buildPropertyShareText(property, siteUrl))}`;
}
