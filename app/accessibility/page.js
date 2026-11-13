import PublicInfoPage from "@/components/public-info-page";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const generateMetadata = () => getStaticPageMetadata("/accessibility");

export default function AccessibilityPage() {
  const structuredData = getStaticPageStructuredData("/accessibility");

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicInfoPage
        eyebrow="ACCESSIBILITY"
        title="Local discovery should be for"
        highlight="everyone."
        description="We want GaavConnect to be clear, readable and usable across devices and input methods. Accessibility is ongoing work, not a one-time checklist."
        breadcrumbs={[{ label: "Accessibility" }]}
        sections={[
          {
            title: "What we aim for",
            body: "We aim for readable contrast, clear navigation, descriptive page titles, responsive layouts, labelled form controls and interfaces that can be used with a keyboard wherever practical.",
          },
          {
            title: "A work in progress",
            body: "We are continually improving semantic structure, focus visibility, helpful error messages and support for assistive technology.",
          },
          {
            title: "If you encounter a barrier",
            body: "If a control is difficult to use, content is unreadable, or a page does not work with your device or assistive technology, please reach out directly to founder Om Vilas Shinde via email (omshinde0412@gmail.com) or Instagram (@gaavconnect.in).",
            link: { href: "/contact", label: "Contact guidance" },
          },
          {
            title: "Helpful browsing options",
            body: "You may be able to improve readability using your browser’s zoom, text-size, contrast or reader features. The website is optimized for common mobile and desktop devices.",
          },
        ]}
      />
    </>
  );
}
