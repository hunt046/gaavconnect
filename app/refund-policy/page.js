import PublicInfoPage from "@/components/public-info-page";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const generateMetadata = () => getStaticPageMetadata("/refund-policy");

export default function RefundPolicyPage() {
  const structuredData = getStaticPageStructuredData("/refund-policy");

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicInfoPage
        eyebrow="CANCELLATION & REFUND POLICY"
        title="Transparent billing & refunds for"
        highlight="GaavConnect."
        description="Effective immediately for all paid business verification plans, sponsored ad campaigns, property showcase listings, and digital utility services on gaavconnect.in."
        breadcrumbs={[{ label: "Refund & Cancellation Policy" }]}
        sections={[
          {
            title: "1. Digital Services Covered Under This Policy",
            body: "This Cancellation & Refund Policy applies to all paid digital services and platform plans offered by GaavConnect (gaavconnect.in), operated by Om Vilas Shinde, including:",
            points: [
              "Annual Verified Business Directory Listings (e.g., Standard Plan: ₹699/year)",
              "Featured Spotlight & Sponsored Promotion Campaigns (e.g., ₹1,499/year or custom 7/14/30-day ad boosts)",
              "Verified Real Estate & Land Property Showcase Listings",
              "Document & PDF Utility Access Passes",
            ],
          },
          {
            title: "2. Order & Listing Cancellation Policy",
            body: "Customers and business owners may request a cancellation before their business profile, advertisement, or featured placement goes live on GaavConnect.",
            points: [
              "Cancellation requests must be submitted within 24 hours of payment or prior to listing publication/campaign activation, whichever is earlier.",
              "Once a paid listing or sponsored promotion has been verified and published live, cancellation applies only to subsequent renewal cycles and will not trigger pro-rata mid-cycle refunds.",
              "To cancel an active request before publication, email omshinde0412@gmail.com or call +91 9373545169 with your transaction ID and registered phone number.",
            ],
          },
          {
            title: "3. Eligibility for 100% Refund",
            body: "We issue a full 100% refund without deductions in the following situations:",
            points: [
              "Duplicate Transaction: Your bank account, UPI, or card was charged twice for the same submission or plan.",
              "Payment Deducted Without Activation: An amount was debited due to a network/gateway timeout and your listing or service was not activated.",
              "Verification Rejection: Your submitted business listing does not pass our editorial/verification criteria (e.g., unsupported category or incomplete documentation) and is rejected prior to publishing.",
            ],
          },
          {
            title: "4. Non-Refundable Scenarios",
            body: "Refunds are not applicable once digital verification, editorial publishing, or sponsored ad placement has been delivered and made live on gaavconnect.in for the agreed subscription duration, unless a verified technical fault occurred on our platform.",
          },
          {
            title: "5. Refund Processing Method & Timeline (5–7 Working Days)",
            body: "Once a refund request is verified and approved by our support desk:",
            points: [
              "All refunds are processed strictly back to the original payment source (UPI ID, Bank Account, Debit/Credit Card, or NetBanking via Razorpay).",
              "Approved refunds are initiated within 48 hours and credited within 5 to 7 working (business) days, depending on your issuing bank or UPI provider.",
              "No cash refunds are issued for online digital transactions.",
            ],
          },
          {
            title: "6. Billing Support & Grievance Contact",
            body: "For any billing clarification, failed UPI transaction, cancellation, or refund status inquiry, reach our merchant support desk directly:",
            points: [
              "Merchant / Proprietor Name: Om Vilas Shinde (GaavConnect — गाव कनेक्ट)",
              "Support Email: omshinde0412@gmail.com",
              "Direct Helpline / WhatsApp: +91 9373545169",
              "Registered Location: Main Road, Ghoti / Igatpuri, Nashik District, Maharashtra 422402, India",
              "Response SLA: Within 24 business hours",
            ],
            link: { href: "/contact", label: "Contact Billing & Merchant Desk" },
          },
        ]}
      />
    </>
  );
}
