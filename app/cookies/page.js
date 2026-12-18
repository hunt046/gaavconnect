import PublicInfoPage from "@/components/public-info-page";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const generateMetadata = () => getStaticPageMetadata("/cookies");

export default function CookiesPage() {
  const structuredData = getStaticPageStructuredData("/cookies");

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicInfoPage
        eyebrow="COOKIE & STORAGE POLICY"
        title="Clear choices. Complete"
        highlight="control."
        description="This Cookie Policy explains what cookies, web beacons, and local storage mechanisms are used on GaavConnect, including essential site preferences and third-party advertising cookies."
        breadcrumbs={[{ label: "Cookie Policy" }]}
        sections={[
          {
            title: "1. What are cookies & local storage?",
            body: "Cookies are small text files stored on your computer or mobile device when you visit websites. Local storage allows web applications to store small amounts of data locally within your browser. These technologies allow websites to remember user preferences, facilitate navigation, and deliver relevant advertisements.",
          },
          {
            title: "2. Essential browser storage",
            body: "Essential storage is required for the technical operation of GaavConnect. It records your cookie consent preferences so you are not prompted repeatedly on every page. Essential cookies do not track personal identities or browsing activity across external websites.",
          },
          {
            title: "3. Advertising cookies (Google AdSense)",
            body: "We display ads provided by Google AdSense and third-party advertising partners to help keep local business discovery fast and accessible for residents and travelers across Nashik District.",
            points: [
              "Google uses cookies (such as DoubleClick) to serve ads based on prior visits to GaavConnect or other websites on the Internet.",
              "Advertising cookies help prevent the same ad from showing repetitively, detect click fraud, and display ads that match user interests.",
              "You can opt out of personalized Google advertising at any time by visiting Google Ads Settings (https://adssettings.google.com).",
              "You can also opt out of third-party advertising cookies through the Digital Advertising Alliance at https://www.aboutads.info.",
            ],
            link: { href: "https://adssettings.google.com", label: "Manage Google Ad Preferences" },
          },
          {
            title: "4. Aggregated analytics & performance",
            body: "We measure anonymized site performance, such as most-viewed business categories, search queries, and page load latency. This helps us ensure that travelers on highway NH-160 can quickly find food stops and medical emergencies without delay.",
          },
          {
            title: "5. How to control or disable cookies",
            body: "You can modify your cookie settings at any time:",
            points: [
              "Footer Controls: Click 'Cookie Preferences' at the bottom of any GaavConnect page to update your on-site preferences.",
              "Browser Controls: You can configure your browser (Chrome, Safari, Firefox, Edge) to block third-party cookies or delete existing cookies via your browser's security settings.",
            ],
          },
          {
            title: "6. Questions & Contact",
            body: "If you have questions regarding our cookie practices, please contact founder Om Vilas Shinde via email (omshinde0412@gmail.com) or Instagram (@gaavconnect.in).",
            link: { href: "/contact", label: "Contact Helpline" },
          },
        ]}
      />
    </>
  );
}
