import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import WebDevelopmentView from "@/components/web-development-view";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/web-development`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  const title = "Website Development Cost in India (₹14,999+) | Next.js, Mobile App & SEO — GaavConnect Studio";
  const description =
    "Compare 2026 website development cost in India: Next.js business websites from ₹14,999, Razorpay e-commerce & booking portals (₹24,999), Real Estate portals (₹29,999), and Android/web apps (₹55,000+) across Nashik, Pune, Mumbai & India. 100% ownership + Google & AI SEO. Call +91 9373545169 / +91 9850461763.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "website development cost in India",
      "website development company in Nashik",
      "website development company in Pune",
      "website developer in Mumbai",
      "Next.js developer India",
      "ecommerce website with Razorpay cost India",
      "real estate website development India",
      "mobile app development cost India",
      "WordPress vs Next.js website India",
      "Google SEO and AI llms.txt developer",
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
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: "Website Development Cost in India (₹14,999+) | Next.js, Mobile App & SEO — GaavConnect Studio",
        description:
          "Transparent 2026 India website & mobile app development pricing comparison, fixed-price Next.js & Razorpay packages, live production proofs, and SEO + AI search engineering.",
        inLanguage: "en-IN",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${canonical}#service` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${siteUrl}/logo-512x512.png`,
        },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "#cost-comparison", "#faqs"],
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${canonical}#service`,
        name: "GaavConnect Studio — Custom Website, App & SEO Development",
        url: canonical,
        image: `${siteUrl}/logo-512x512.png`,
        telephone: ["+91-9373545169", "+91-9850461763"],
        email: "omshinde0412@gmail.com",
        priceRange: "₹14,999 - ₹1,50,000+",
        serviceType: [
          "Next.js Website Development",
          "E-Commerce & Razorpay Integration",
          "Real Estate Portal Development",
          "Mobile & Android App Development",
          "Technical Google & AI SEO (/llms.txt)",
        ],
        knowsAbout: [
          "Next.js App Router",
          "React",
          "Razorpay Payment Gateway",
          "PostgreSQL",
          "Schema.org JSON-LD",
          "Technical SEO",
          "AI Search Optimization (GEO / llms.txt)",
          "Android & Mobile App Development",
        ],
        areaServed: [
          { "@type": "Country", name: "India" },
          { "@type": "State", name: "Maharashtra" },
          { "@type": "City", name: "Nashik" },
          { "@type": "City", name: "Pune" },
          { "@type": "City", name: "Mumbai" },
          { "@type": "City", name: "Thane" },
          { "@type": "City", name: "Bengaluru" },
          { "@type": "City", name: "Delhi NCR" },
          { "@type": "City", name: "Surat" },
          { "@type": "City", name: "Nagpur" },
        ],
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
            name: "What is the website development cost in India in 2026?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "In India, typical agencies charge ₹40,000 to ₹1,80,000+ for custom Next.js business websites plus 12%–15% annual maintenance. GaavConnect Studio builds high-speed, server-rendered Next.js websites at transparent fixed rates: ₹14,999 for a Launch Business Website, ₹24,999 for a Razorpay Booking/Storefront portal, ₹29,999 for a Real Estate & Plotting Portal, and ₹55,000+ for custom SaaS or Mobile Apps.",
            },
          },
          {
            "@type": "Question",
            name: "How much does an e-commerce or Razorpay booking website cost?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "While standard Indian agencies quote ₹40,000 to ₹3,50,000+ for custom e-commerce, GaavConnect Studio delivers a complete Razorpay-integrated booking or e-commerce website with admin dashboard, order tracking, and Google + AI SEO for ₹24,999 fixed in 7–10 days — with 0% commission per order.",
            },
          },
          {
            "@type": "Question",
            name: "How much does mobile app development cost in Pune, Nashik or Mumbai?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Hybrid mobile apps in Pune, Nashik, and Mumbai typically cost ₹75,000–₹1,50,000 at agencies and ₹2,00,000–₹5,00,000+ for custom native builds. GaavConnect Studio starts custom web + Android companion apps at ₹55,000+ with direct database backend, push/WhatsApp alerts, and weekly live staging builds.",
            },
          },
          {
            "@type": "Question",
            name: "What is the difference between WordPress templates and custom Next.js websites?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Generic WordPress templates rely on heavy plugins that slow down mobile Core Web Vitals, get hacked easily, and struggle in modern AI search. Custom Next.js App Router websites load in under 1 second, output clean Schema.org JSON-LD + /llms.txt feeds, and rank higher on Google and ChatGPT/Perplexity without bloated plugin fees.",
            },
          },
          {
            "@type": "Question",
            name: "How fast can you launch my website or portal?",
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
            name: "Do I own my domain, source code, and customer leads with zero AMC lock-in?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "100%. Your domain, source code repository, Google Analytics, Razorpay merchant account, and every customer lead stay directly in your control with zero middleman cut and zero mandatory annual AMC lock-in.",
            },
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "How GaavConnect Studio Builds & Launches Your Custom Website or App",
        description:
          "4-step transparent software engineering process from discovery call to 100% source code handover.",
        totalTime: "P7D",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Architecture & Scope",
            text: "15-minute discovery call to lock features, domain, SEO keywords, and fixed delivery date.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "UI/UX & Live Staging",
            text: "We deploy a live staging URL within 72 hours so you test every screen on your own phone.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Production & SEO",
            text: "Full Next.js SSR, Schema.org JSON-LD, XML sitemaps, Razorpay, and Core Web Vitals tuning.",
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "100% Code Handover",
            text: "Domain, Git repository, analytics, and customer leads stay 100% in your name with zero lock-in.",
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
    <div
      className={`site-shell min-h-screen flex flex-col bg-[#f8fafc] ${jakarta.variable} ${jetbrainsMono.variable}`}
      style={{ fontFamily: "var(--font-jakarta), system-ui, sans-serif" }}
    >
      <PublicNavbar activePath="/web-development" />
      <StructuredData data={structuredData} />
      <main className="flex-1">
        <WebDevelopmentView />
      </main>
      <PublicFooter />
    </div>
  );
}
