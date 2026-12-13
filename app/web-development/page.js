import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import WebDevelopmentView from "@/components/web-development-view";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/web-development`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  const title = "Custom Website, Mobile App & SEO Development India | GaavConnect Studio";
  const description =
    "High-speed Next.js websites (₹14,999), Razorpay booking portals (₹24,999), Real Estate platforms (₹29,999), custom Android/web apps & Google + AI SEO by Om Vilas Shinde. Call +91 9373545169 / +91 9850461763.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "website development company India",
      "website developer Nashik Pune Mumbai",
      "Next.js developer India",
      "real estate website developer India",
      "hotel resort booking website Razorpay",
      "mobile app development Maharashtra",
      "custom web app developer India",
      "Google SEO and AI search developer",
      "Om Vilas Shinde developer",
      "GaavConnect Studio",
    ],
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "GaavConnect",
      url: canonical,
      locale: "en_IN",
      images: [{ url: logoUrl, width: 512, height: 512, alt: "GaavConnect Studio — Websites, Apps & SEO" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: "@gaavconnect.in",
      creator: "@gaavconnect.in",
      images: [logoUrl],
    },
  };
}

export default async function WebDevelopmentPage() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/web-development`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${canonical}#service`,
        name: "GaavConnect Studio — Custom Website, App & SEO Development",
        url: canonical,
        image: `${siteUrl}/logo-512x512.png`,
        telephone: ["+91-9373545169", "+91-9850461763"],
        email: "omshinde0412@gmail.com",
        priceRange: "₹14,999 - ₹1,50,000+",
        areaServed: { "@type": "Country", name: "India" },
        founder: {
          "@type": "Person",
          name: "Om Vilas Shinde",
          url: `${siteUrl}/about`,
        },
        description:
          "Full-stack Next.js website development, mobile app development, Razorpay payment integrations, Real Estate portals, and Google + AI SEO services across India.",
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Website, App & SEO Packages (INR)",
          itemListElement: [
            {
              "@type": "Offer",
              name: "Launch Business Website",
              priceCurrency: "INR",
              price: "14999",
              url: `${canonical}#packages`,
              description: "Custom Next.js domain website, Google Schema.org SEO, Direct Call & WhatsApp UI in 5-7 days.",
            },
            {
              "@type": "Offer",
              name: "Booking & Razorpay Store",
              priceCurrency: "INR",
              price: "24999",
              url: `${canonical}#packages`,
              description: "Website + Razorpay payment checkout + Admin Dashboard + AI /llms.txt SEO in 7-10 days.",
            },
            {
              "@type": "Offer",
              name: "Real Estate & Plot Showcase Portal",
              priceCurrency: "INR",
              price: "29999",
              url: `${canonical}#packages`,
              description: "Dedicated property showcase portal, plot area calculator, videos & WhatsApp buyer funnels.",
            },
            {
              "@type": "Offer",
              name: "Custom SaaS / Web & Mobile App",
              priceCurrency: "INR",
              price: "55000",
              url: `${canonical}#packages`,
              description: "Full-stack web application, Android/mobile companion app, custom admin & analytics.",
            },
          ],
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How much does a custom website or mobile app cost with GaavConnect Studio?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Fixed packages start at ₹14,999 for a fast Next.js business website on your own domain, ₹24,999 for a Razorpay booking/admin website, ₹29,999 for a full Real Estate / Plotting Showcase portal, and ₹55,000+ for custom SaaS platforms or Android/mobile applications. Call +91 9373545169 or +91 9850461763 for an exact scope quote.",
            },
          },
          {
            "@type": "Question",
            name: "How fast can you launch my website?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Standard business websites go live in 5–7 days, Razorpay booking & real estate portals take 7–10 days, and custom full-stack apps ship with weekly live staging previews from week 1.",
            },
          },
          {
            "@type": "Question",
            name: "Will my website actually rank on Google and AI tools like ChatGPT?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Every site is engineered with server-rendered Next.js, Schema.org structured data, semantic keywords, dynamic XML & image sitemaps, and clean /llms.txt AI feeds — the exact stack powering GaavConnect.in's own live Google & local rankings.",
            },
          },
          {
            "@type": "Question",
            name: "Can I see real live examples of your work before paying?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes — explore https://www.gaavconnect.in/categories/real-estate-property (custom Real Estate portal + Land Calculator), https://www.gaavconnect.in/businesses/shree-swami-samartha-tours-travels (Storefront + QR Standee), and https://www.gaavconnect.in/tools/pdf live on your phone.",
            },
          },
          {
            "@type": "Question",
            name: "Do I own my domain, code, and customer leads?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "100%. Your domain, brand, Google Analytics, Razorpay merchant account, and every customer lead stay directly in your control with zero middleman cut.",
            },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Website & App Development", item: canonical },
        ],
      },
    ],
  };

  return (
    <div className="site-shell min-h-screen flex flex-col bg-[#f6f8f5]">
      <PublicNavbar activePath="/web-development" />
      <StructuredData data={structuredData} />
      <main className="flex-1">
        <WebDevelopmentView />
      </main>
      <PublicFooter />
    </div>
  );
}
