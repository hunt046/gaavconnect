import PublicInfoPage from "@/components/public-info-page";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const generateMetadata = () => getStaticPageMetadata("/help");

export default function HelpPage() {
  const structuredData = getStaticPageStructuredData("/help");

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicInfoPage
        eyebrow="HELP CENTRE & FAQS"
        title="Everything you need to know about"
        highlight="GaavConnect."
        description="Quick guidance for finding listings, adding a business, advertising, and contacting support across Nashik District."
        breadcrumbs={[{ label: "Help centre" }]}
        sections={[
          {
            title: "How do I find a business?",
            body: "Open the business directory and search by business name, town, or service. You can also browse categories and locations to explore verified listings available in Ghoti, Igatpuri, and Nashik district.",
            link: { href: "/businesses", label: "Browse businesses" },
          },
          {
            title: "How do I promote my business with top ranking?",
            body: "GaavConnect offers Sponsored Ads for highway dhabas, hotels, clinics, and local stores with guaranteed #1 placement and direct 1-click call/WhatsApp leads.",
            link: { href: "/promote", label: "Promote your business ↗" },
          },
          {
            title: "How do I add a business?",
            body: "Use the business submission form at gaavconnect.in/add-business and provide your details. Listings are verified and published rapidly with Google structured data.",
            link: { href: "/add-business", label: "Add a business free" },
          },
          {
            title: "How do I contact the founder or customer care?",
            body: "You can reach founder Om Vilas Shinde directly via email at omshinde0412@gmail.com or via Instagram (@gaavconnect.in) for fast listing approvals, corrections, or advertising questions.",
            link: { href: "mailto:omshinde0412@gmail.com", label: "Email Support: omshinde0412@gmail.com" },
          },
          {
            title: "Why can’t I find a particular listing?",
            body: "The business may not have been submitted yet, the listing may use a different local trade name, or it may be pending review. Try a broader search or browse the relevant category.",
          },
          {
            title: "What if business information or phone numbers are outdated?",
            body: "If any number, address, or hours changed, let us know via WhatsApp or our contact page and our local team will update it within 24 hours.",
            link: { href: "/contact", label: "Contact support" },
          },
          {
            title: "Does a listing guarantee service quality?",
            body: "A directory listing indicates identity verification and location details. Always confirm terms and prices directly with the business before making large commitments.",
          },
        ]}
      />
    </>
  );
}
