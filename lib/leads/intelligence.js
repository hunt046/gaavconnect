export const LEAD_STATUSES = [
  "New",
  "Under Review",
  "Verified",
  "Contacted",
  "Interested",
  "Follow-up Required",
  "Converted",
  "Rejected",
];

export const LEAD_QUALITIES = ["Hot", "Warm", "Cold"];

export const VERIFICATION_STATUSES = [
  "Unverified",
  "Source Verified",
  "Business Verified",
  "Contact Verified",
  "Admin Approved",
  "Needs Review",
];

export const MONITORED_SERVICES = [
  "Website Development",
  "College / Final-Year Project",
  "E-commerce Development",
  "Mobile Application Development",
  "Custom Software Development",
  "Web Application Development",
  "Website Redesign",
  "SEO Services",
  "Digital Marketing",
  "Business Website Development",
  "Software Automation",
];

export function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

export function normalizeEmail(raw) {
  return String(raw || "").trim().toLowerCase();
}

export function extractDomain(rawUrl) {
  const val = String(rawUrl || "").trim();
  if (!val) return "";
  try {
    const u = new URL(val.startsWith("http") ? val : `https://${val}`);
    return u.hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

export function isSafeHttpUrl(rawUrl) {
  const val = String(rawUrl || "").trim();
  if (!val) return true;
  try {
    const u = new URL(val);
    if (!["http:", "https:"].includes(u.protocol)) return false;
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host === "169.254.169.254"
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function computeLeadScore(input) {
  let score = 0;
  const reasons = [];

  const intentText = `${input.buyingIntentEvidence || ""} ${input.requirementDescription || ""} ${input.originalPostTitle || ""}`.toLowerCase();
  const hasExplicitIntent =
    /\b(looking for|need|require|required|want|hire|hiring|quote|budget|developer|agency|redesign)\b/i.test(
      intentText
    );

  if (hasExplicitIntent && input.buyingIntentEvidence) {
    score += 35;
    reasons.push("Explicit public buying-intent requirement provided");
  } else if (input.requirementDescription) {
    score += 15;
    reasons.push("Service requirement described (potential prospect)");
  }

  if (input.requiredService && MONITORED_SERVICES.includes(input.requiredService)) {
    score += 15;
    reasons.push(`Specific monitored service: ${input.requiredService}`);
  }

  const city = String(input.city || "").trim().toLowerCase();
  if (["nashik", "ghoti", "igatpuri", "sinnar", "trimbakeshwar"].includes(city)) {
    score += 20;
    reasons.push(`Primary target location: ${input.city}`);
  } else if (["pune", "mumbai", "thane", "nagpur"].includes(city)) {
    score += 15;
    reasons.push(`Maharashtra expansion city: ${input.city}`);
  } else if (city) {
    score += 8;
    reasons.push(`Location specified: ${input.city}`);
  }

  if (input.phone || input.email) {
    score += 15;
    reasons.push("Public contact information available");
  }

  if (input.sourceUrl) {
    score += 10;
    reasons.push("Traceable public source URL attached");
  }

  if (input.sourcePublishedAt) {
    const daysOld = (Date.now() - new Date(input.sourcePublishedAt).getTime()) / 86400000;
    if (daysOld <= 14) {
      score += 5;
      reasons.push("Recent requirement (within 14 days)");
    }
  }

  score = Math.min(100, Math.max(0, score));
  const leadQuality = score >= 75 ? "Hot" : score >= 40 ? "Warm" : "Cold";
  const intentType = hasExplicitIntent && input.buyingIntentEvidence ? "Active Buyer" : "Potential Prospect";

  let confidence = 30;
  if (input.sourceUrl) confidence += 25;
  if (input.phone) confidence += 20;
  if (input.email) confidence += 15;
  if (input.businessName) confidence += 10;
  confidence = Math.min(100, confidence);

  return {
    leadScore: score,
    leadQuality,
    intentType,
    dataConfidenceScore: confidence,
    scoringReasons: reasons,
  };
}

export function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
