export const BUSINESS_PLANS = {
  verified_annual: {
    code: "verified_annual",
    name: "Verified Annual Listing",
    label: "Verified Annual Listing (₹699/year)",
    priceInr: 699,
    amountPaise: 69900,
    periodLabel: "per year (under ₹2/day)",
    badge: "Most Popular",
    features: [
      "Google & AI-search indexed storefront page",
      "Direct Call, WhatsApp & Google Maps buttons (0% commission)",
      "Verified Trust Badge, photos & live timings",
    ],
  },
  featured_annual: {
    code: "featured_annual",
    name: "Featured Spotlight Plan",
    label: "Featured Spotlight Plan (₹1,499/year)",
    priceInr: 1499,
    amountPaise: 149900,
    periodLabel: "per year (top placement)",
    badge: "Top Rank",
    features: [
      "Everything in Verified Annual Listing",
      "Priority placement on Category & Location listings",
      "Instant expedited editorial verification",
    ],
  },
};

export function getBusinessPlan(planCode) {
  if (planCode && BUSINESS_PLANS[planCode]) {
    return BUSINESS_PLANS[planCode];
  }
  return BUSINESS_PLANS.verified_annual;
}
