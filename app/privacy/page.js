import PublicInfoPage from "@/components/public-info-page";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const generateMetadata = () => getStaticPageMetadata("/privacy");

export default function PrivacyPage() {
  const structuredData = getStaticPageStructuredData("/privacy");

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicInfoPage
        eyebrow="PRIVACY POLICY & AD DISCLOSURES"
        title="Your privacy and transparency are our"
        highlight="priority."
        description="This Privacy Policy explains how GaavConnect collects, uses, protects, and discloses information when you browse our local discovery platform, submit business profiles, or interact with advertisements served on our website."
        breadcrumbs={[{ label: "Privacy Policy" }]}
        sections={[
          {
            title: "1. About GaavConnect & Scope",
            body: "GaavConnect (gaavconnect.in) is an independent hyper-local business discovery and tourism platform operating across Nashik District, Maharashtra (including Ghoti, Igatpuri, Trimbakeshwar, and rural highways). This policy applies to all visitors, registered business owners, and users of our digital directory.",
          },
          {
            title: "2. Google AdSense & Third-Party Advertising (Mandatory Disclosures)",
            body: "We partner with Google AdSense and third-party advertising partners to display advertisements when you visit our website. These companies may use information about your visits to this and other websites in order to provide advertisements about goods and services of interest to you.",
            points: [
              "Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to GaavConnect or other websites on the Internet.",
              "Google's use of advertising cookies (including the DoubleClick cookie) enables it and its partners to serve ads to users based on their visit to GaavConnect and/or other sites across the web.",
              "Users may opt out of personalized advertising at any time by visiting Google Ads Settings (https://adssettings.google.com).",
              "Alternatively, users can opt out of third-party vendor cookies used for personalized advertising by visiting www.aboutads.info or http://optout.networkadvertising.org.",
            ],
            link: { href: "https://adssettings.google.com", label: "Manage Google Ad Settings" },
          },
          {
            title: "3. Cookies, Web Beacons & Browser Storage",
            body: "A cookie is a small text file placed on your device to remember user settings, analyze traffic patterns, and deliver tailored advertising.",
            points: [
              "Essential Cookies & Local Storage: Used to remember your cookie consent preferences and keep directory navigation smooth. These do not track personal identity.",
              "Analytics & Performance: Helps us understand aggregated metrics such as page visits, popular business categories, and peak traffic hours.",
              "Advertising Cookies: Deployed by Google AdSense and ad exchange networks to measure ad effectiveness and prevent the same ad from repeatedly appearing to you.",
              "Managing Cookies: You can update your preferences anytime via the 'Cookie Preferences' link in the footer or configure your web browser to reject cookies.",
            ],
            link: { href: "/cookies", label: "Read the Cookie Policy" },
          },
          {
            title: "4. Log Files & Automated Technical Data",
            body: "Like standard online services, our hosting servers automatically log non-personally identifiable technical requests. This includes internet protocol (IP) addresses, browser type, internet service provider (ISP), referring/exit pages, date and time stamps, and clickstream data. This information is used strictly to analyze trends, administer the website, monitor server health, and prevent abusive bot crawling.",
          },
          {
            title: "5. Information You Choose to Submit",
            body: "When you interact directly with GaavConnect, you may provide information voluntarily:",
            points: [
              "Business Listings: Shop name, owner name, business category, location, phone numbers, WhatsApp links, operating hours, photos, and UPI payment details for customer transactions.",
              "User Inquiries: Feedback, reporting inaccurate listings, or requesting advertising information via our contact helpline.",
              "Accuracy & Public Nature: Information submitted for a business profile is published publicly to help consumers connect with your business. Do not submit sensitive personal identifiers, banking passwords, or confidential records.",
            ],
            link: { href: "/for-businesses", label: "Learn how listings work" },
          },
          {
            title: "6. How We Use and Safeguard Your Data",
            body: "We do not sell, rent, or trade your personal contact details to third-party data brokers. Submitted information is used strictly to:",
            points: [
              "Publish and maintain your verified business listing on GaavConnect.",
              "Enable direct phone and WhatsApp customer inquiries with 0% intermediary commission.",
              "Prevent fraudulent submissions, spam listings, or platform misuse.",
              "Ensure compliance with applicable laws and maintain system security.",
            ],
          },
          {
            title: "7. Your Rights & Profile Removal",
            body: "You have complete control over your business data. Business owners can request modifications, corrections, or immediate deletion of their listing at any time. Under applicable data privacy laws, you have the right to request access to the data we hold, rectify inaccurate records, or withdraw listing consent.",
            link: { href: "/contact", label: "Request Listing Update or Removal" },
          },
          {
            title: "8. Children's Information",
            body: "Protecting children's privacy online is paramount. GaavConnect does not knowingly collect personally identifiable information from children under the age of 13. If a parent or guardian believes that GaavConnect contains personal information of a child, please contact us immediately for prompt deletion.",
          },
          {
            title: "9. Grievance Officer & Contact Information",
            body: "For questions regarding this Privacy Policy, Google AdSense disclosures, cookie settings, or to exercise your privacy rights, please reach out directly to our founder and grievance officer:",
            points: [
              "Grievance Officer & Founder: Om Vilas Shinde",
              "Official Email: omshinde0412@gmail.com",
              "Instagram Community: @gaavconnect.in",
              "Platform: GaavConnect (गाव कनेक्ट)",
              "Location: Ghoti / Igatpuri, Nashik District, Maharashtra 422402, India",
            ],
            link: { href: "/contact", label: "Contact Helpline" },
          },
        ]}
      />
    </>
  );
}
