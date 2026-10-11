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
        title="Simple choices. No"
        highlight="surprises."
        description="GaavConnect provides a preference panel so you can decide how optional browser storage should be treated."
        breadcrumbs={[{ label: "Cookie policy" }]}
        sections={[
          {
            title: "What the preference panel stores",
            body: "When you save your choice, GaavConnect stores a small preference record in your browser’s local storage. It records whether optional analytics or marketing preferences were selected.",
          },
          {
            title: "Essential storage",
            body: "Essential storage is treated as always on because it is needed to remember the preference interface state. Clearing browser storage may cause the banner to appear again.",
          },
          {
            title: "Optional analytics and marketing",
            body: "These preference categories are available for future integrations, but the preference panel does not activate tracking code without explicit user consent.",
          },
          {
            title: "Change or withdraw your choice",
            body: "Use “Cookie settings” in the website footer to reopen the preference panel and save a different choice. You can also clear site data in your browser settings.",
          },
          {
            title: "Questions",
            body: "For questions about browser preferences or website data handling, reach out to founder Om Vilas Shinde (+91 9373545169).",
            link: { href: "/contact", label: "Contact guidance" },
          },
        ]}
      />
    </>
  );
}
