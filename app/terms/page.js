import PublicInfoPage from "@/components/public-info-page";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const generateMetadata = () => getStaticPageMetadata("/terms");

export default function TermsPage() {
  const structuredData = getStaticPageStructuredData("/terms");

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicInfoPage
        eyebrow="TERMS OF SERVICE"
        title="Terms and conditions for using"
        highlight="GaavConnect."
        description="Please read these Terms of Service carefully before browsing GaavConnect, discovering local businesses, submitting shop listings, or advertising on our platform across Nashik District."
        breadcrumbs={[{ label: "Terms of Service" }]}
        sections={[
          {
            title: "1. Acceptance of Terms",
            body: "By accessing or using GaavConnect (gaavconnect.in), you acknowledge that you have read, understood, and agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, please discontinue using the platform.",
          },
          {
            title: "2. Platform Purpose & Scope",
            body: "GaavConnect is an independent hyper-local digital business discovery directory and community guide focused on Nashik District (including Ghoti, Igatpuri, Trimbakeshwar, and highway NH-160 corridors). GaavConnect provides business contact information, locations, and descriptions for general informational and local connectivity purposes.",
          },
          {
            title: "3. Business Submissions & Merchant Responsibilities",
            body: "Business owners, merchants, and service providers who submit listings to GaavConnect agree to:",
            points: [
              "Provide accurate, authentic, and up-to-date business details, operating hours, phone numbers, and addresses.",
              "Possess all necessary commercial licenses, trade registrations, and food safety certifications (FSSAI) required for their respective trade.",
              "Never submit misleading information, fake customer reviews, deceptive pricing, or prohibited goods/services.",
              "Promptly notify GaavConnect if business status, ownership, or phone contact details change.",
            ],
            link: { href: "/for-businesses", label: "Read business registration guidelines" },
          },
          {
            title: "4. Consumer Discretion & Direct Commercial Transactions",
            body: "GaavConnect connects buyers and local merchants with 0% commission. We do not process customer payments, hold funds in escrow, or act as an intermediary for transactions between consumers and listed businesses.",
            points: [
              "Customers are solely responsible for verifying pricing, product quality, warranty terms, and merchant credentials before making payments.",
              "Never share one-time passwords (OTPs), banking credentials, or send advance deposits to unverified individuals.",
              "GaavConnect is not liable for disputes, defective merchandise, or service deficiencies arising from transactions with third-party merchants.",
            ],
            link: { href: "/safety", label: "Review Trust & Safety Guidelines" },
          },
          {
            title: "5. Third-Party Advertising & Google AdSense",
            body: "GaavConnect displays advertisements served by third-party advertising partners, including Google AdSense. We do not endorse or guarantee the products, claims, or services advertised in third-party banners or sponsored links. Clicking on external ad banners redirects you to third-party websites governed by their own independent privacy and terms of service policies.",
            link: { href: "/privacy", label: "Read Google AdSense Disclosures" },
          },
          {
            title: "6. Intellectual Property & Permitted Use",
            body: "The design, layout, graphics, code, and curated content of GaavConnect (including our regional travel and highway food guides) are protected by copyright and intellectual property laws. You may not scrape, harvest, reproduce, or systematically copy directory listings, database entries, or merchant phone numbers for commercial telemarketing or competing platforms without prior written authorization.",
          },
          {
            title: "7. Prohibited Platform Activities",
            body: "Users agree not to engage in any activity that impairs or interferes with GaavConnect, including:",
            points: [
              "Deploying automated scrapers, web crawlers, or denial-of-service bots to extract directory data.",
              "Posting defamatory, obscene, fraudulent, or unlawful content in business descriptions.",
              "Impersonating another business owner, trade entity, or government official.",
              "Attempting unauthorized administrative access to our servers, databases, or API routes.",
            ],
          },
          {
            title: "8. Disclaimers & Limitation of Liability",
            body: "GaavConnect is provided on an 'as-is' and 'as-available' basis without warranties of any kind, either express or implied. While we strive to maintain verified listing accuracy, we do not warrant that all listings are error-free or that platform access will be uninterrupted. To the maximum extent permitted by law, GaavConnect and founder Om Vilas Shinde disclaim liability for any indirect, incidental, or consequential damages resulting from platform use.",
          },
          {
            title: "9. Governing Law & Jurisdiction",
            body: "These Terms of Service are governed by and construed in accordance with the laws of the Republic of India. Any disputes or claims arising out of or in connection with the platform shall be subject to the exclusive jurisdiction of the competent courts in Nashik, Maharashtra.",
          },
          {
            title: "10. Paid Plans, Pricing & Refund Policy",
            body: "Paid verified business directory plans (e.g., Standard Verified Annual Plan at ₹699/year and Featured Spotlight Plan at ₹1,499/year), sponsored promotional slots, and real estate showcase packages are billed in Indian Rupees (INR) via authorized payment partners. Cancellations prior to publication and verified duplicate/failed transactions are refunded to the original payment method within 5–7 working days.",
            link: { href: "/refund-policy", label: "Read Full Cancellation & Refund Policy" },
          },
          {
            title: "11. Contact & Questions",
            body: "If you have questions regarding these Terms of Service or wish to report a violation, please contact our founder directly:",
            points: [
              "Founder & Administrator: Om Vilas Shinde",
              "Official Email: omshinde0412@gmail.com",
              "Helpline / WhatsApp: +91 9373545169",
              "Instagram Community: @gaavconnect.in",
              "Platform: GaavConnect (गाव कनेक्ट)",
              "Location: Main Road, Ghoti / Igatpuri, Nashik District, Maharashtra 422402, India",
            ],
            link: { href: "/contact", label: "Contact Helpline" },
          },
        ]}
      />
    </>
  );
}
