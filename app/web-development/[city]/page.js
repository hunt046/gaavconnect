import { notFound } from "next/navigation";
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

const CITY_CONFIG = {
  nashik: {
    name: "Nashik",
    areas: "College Road, Gangapur Road, Satpur MIDC, Ambad MIDC, Indira Nagar & Igatpuri",
    state: "Maharashtra",
  },
  pune: {
    name: "Pune",
    areas: "Hinjewadi, Baner, Wakad, Kothrud, Viman Nagar & Kharadi",
    state: "Maharashtra",
  },
  mumbai: {
    name: "Mumbai",
    areas: "Andheri, Bandra, Mulund, Borivali, Powai & Navi Mumbai",
    state: "Maharashtra",
  },
  thane: {
    name: "Thane",
    areas: "Thane West, Wagle Estate, Ghodbunder Road & Naupada",
    state: "Maharashtra",
  },
  nagpur: {
    name: "Nagpur",
    areas: "Dharampeth, Sitabuldi, MIHAN & Civil Lines",
    state: "Maharashtra",
  },
  igatpuri: {
    name: "Igatpuri",
    areas: "Ghoti, Walvihir, Vaitarna, Bhandardara & NH-160",
    state: "Maharashtra",
  },
};

export function generateStaticParams() {
  return Object.keys(CITY_CONFIG).map((city) => ({ city }));
}

export async function generateMetadata({ params }) {
  const { city } = await params;
  const info = CITY_CONFIG[city?.toLowerCase()];
  if (!info) return {};

  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/web-development/${city.toLowerCase()}`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  const title = `Website Development Company in ${info.name} (₹14,999+) | Next.js, App & SEO — GaavConnect Studio`;
  const description = `Top-rated website development company in ${info.name} (${info.areas}). Custom Next.js websites from ₹14,999, Razorpay e-commerce & booking portals (₹24,999), Real Estate portals (₹29,999), and mobile apps. Call +91 9373545169.`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      `website development company in ${info.name}`,
      `web design company in ${info.name}`,
      `website developer in ${info.name}`,
      `ecommerce website development ${info.name}`,
      `mobile app development ${info.name}`,
      `SEO company in ${info.name}`,
      "Next.js developer India",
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
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "GaavConnect",
      url: canonical,
      locale: "en_IN",
      images: [{ url: logoUrl, width: 512, height: 512, alt: `GaavConnect Studio ${info.name}` }],
    },
  };
}

export default async function CityWebDevelopmentPage({ params }) {
  const { city } = await params;
  const info = CITY_CONFIG[city?.toLowerCase()];
  if (!info) notFound();

  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/web-development/${city.toLowerCase()}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${canonical}#service`,
        name: `GaavConnect Studio — Website Development Company in ${info.name}`,
        url: canonical,
        image: `${siteUrl}/logo-512x512.png`,
        telephone: ["+91-9373545169", "+91-9850461763"],
        email: "omshinde0412@gmail.com",
        priceRange: "₹14,999 - ₹1,50,000+",
        areaServed: { "@type": "City", name: info.name },
        founder: { "@type": "Person", name: "Om Vilas Shinde", url: `${siteUrl}/about` },
        description: `Custom Next.js websites, Razorpay booking portals, Real Estate portals & mobile app development in ${info.name} (${info.areas}).`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Web Development", item: `${siteUrl}/web-development` },
          { "@type": "ListItem", position: 3, name: info.name, item: canonical },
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
