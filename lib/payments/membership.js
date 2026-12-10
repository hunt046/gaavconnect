import { BUSINESS_PLANS, getBusinessPlan } from "./plans.js";

/**
 * Resolve the authoritative annual plan from order amount / requested plan code,
 * ensuring paid amount always matches the activated tier.
 */
export function resolveAuthorizedPlan({ planCode, amountPaise }) {
  const numericAmount = Number(amountPaise || 0);
  if (numericAmount >= BUSINESS_PLANS.featured_annual.amountPaise) {
    return BUSINESS_PLANS.featured_annual;
  }
  if (numericAmount >= BUSINESS_PLANS.verified_annual.amountPaise) {
    return BUSINESS_PLANS.verified_annual;
  }
  return getBusinessPlan(planCode);
}

/**
 * Mark a published Business document as a Verified Paid Member for 1 year.
 */
export async function applyPaidMembershipToBusiness(
  business,
  { planCode, amountPaise, orderId, paymentId, method, ownerName }
) {
  if (!business) return null;

  const plan = resolveAuthorizedPlan({ planCode, amountPaise });
  const paidAt = new Date();
  const expiresAt = new Date(paidAt.getTime() + 365 * 24 * 60 * 60 * 1000);

  business.verificationStatus = "verified";
  if (plan.code === "featured_annual") {
    business.isFeatured = true;
  }

  business.membership = {
    status: "paid",
    amount: plan.priceInr,
    paidAt,
    expiresAt,
    plan: plan.label,
    paymentMethod: String(method || "Razorpay").slice(0, 50),
    notes: `Verified online via Razorpay Checkout (Order: ${orderId || "n/a"}, Payment: ${paymentId || "n/a"}${ownerName ? `, Owner: ${String(ownerName).slice(0, 60)}` : ""})`,
  };

  await business.save();
  return plan;
}
