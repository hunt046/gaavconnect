import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import RealEstateLandingView from "@/components/real-estate/real-estate-landing-view";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const canonical = `${siteUrl}/categories/real-estate-property`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  const title =
    "Land for Sale in Igatpuri, Vaitarna & Bhavali | Real Estate & Farmhouse Plots — GaavConnect";
  const description =
    "Buy and sell verified land, lake-touch plots in Vaitarna, and farmhouse plots in Bhavali, Bhandardara & Igatpuri. 100% verified 7/12 Satbara, non-tribal clearance, and direct landowner connections. Call/WhatsApp 9373545169.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "land for sale in igatpuri",
      "vaitarna lake touch plots",
      "plots for sale in vaitarna",
      "bhavali dam farmhouse plots",
      "agricultural land for sale igatpuri",
      "bhandardara land for sale",
      "ghoti plots nashik highway",
      "buy land igatpuri contact number",
      "sell property in igatpuri 9373545169",
      "collector na plots igatpuri",
      "farmhouse land near mumbai nashik",
      "gaavconnect real estate",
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
      images: [
        {
          url: logoUrl,
          width: 512,
          height: 512,
          alt: "GaavConnect Real Estate & Land Advisory Igatpuri",
        },
      ],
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

export default async function RealEstateCategoryPage() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const canonical = `${siteUrl}/categories/real-estate-property`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        "@id": `${canonical}#agency`,
        name: "GaavConnect Real Estate & Land Advisory (Igatpuri & Vaitarna Belt)",
        url: canonical,
        telephone: "+91-9373545169",
        priceRange: "₹₹ - ₹₹₹₹",
        image: `${siteUrl}/logo-512x512.png`,
        description:
          "Specialized local advisory for buying and selling agricultural land, lake-touch plots, and farmhouse land across Vaitarna, Bhavali, Igatpuri, and Bhandardara.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Igatpuri",
          addressRegion: "Maharashtra",
          addressCountry: "IN",
        },
        areaServed: [
          "Igatpuri",
          "Vaitarna",
          "Bhavali",
          "Bhandardara",
          "Ghoti",
          "Trimbakeshwar",
          "Nashik District",
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "08:00",
            closes: "21:00",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Categories",
            item: `${siteUrl}/categories`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Real Estate & Property",
            item: canonical,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Can non-farmers buy land in Igatpuri and Vaitarna?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under the Maharashtra Land Revenue Code (Section 63), purely agricultural land requires agriculturist status. However, non-farmers can legally purchase Collector-sanctioned Non-Agricultural (NA) plots, residential layouts, or apply under special permissions for bona fide industrial/tourism purposes.",
            },
          },
          {
            "@type": "Question",
            name: "How can I verify the 7/12 (Satbara Utara) before giving a token amount?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Always verify three documents: (1) Fresh digital 7/12 extract with official QR code, (2) 8-A khata extract showing the seller's total holding, and (3) Ferfar (Mutation Entry) trail of the last 30 years to ensure there are no unserved family disputes or court stays.",
            },
          },
          {
            "@type": "Question",
            name: "What is the rule regarding Tribal Land (Sections 36 & 36A) in Igatpuri?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under Sections 36 and 36A of the MLRC, land belonging to Scheduled Tribes cannot be sold to non-tribals without prior mandatory sanction from the District Collector and the State Government. GaavConnect strictly verifies that properties recommended are 100% General/Non-Tribal.",
            },
          },
          {
            "@type": "Question",
            name: "What are the price ranges for land around Vaitarna, Bhavali, and Igatpuri?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Pricing depends on water proximity (lake-touch commands a high premium), road width, and legal status (NA vs Agricultural). Contact GaavConnect direct helpline at 9373545169 for live village-specific market rates.",
            },
          },
          {
            "@type": "Question",
            name: "How do I sell my land in Igatpuri or Vaitarna through GaavConnect?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Landowners and farmers can call or WhatsApp 9373545169 with their village name, plot size (Gunthas/Acres), and expected price. GaavConnect connects sellers directly with verified buyers from Mumbai, Thane, Pune, and Nashik.",
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="site-shell min-h-screen flex flex-col bg-[#fbfaf7]">
      <PublicNavbar />
      <StructuredData data={structuredData} />
      <main className="flex-1">
        <RealEstateLandingView />
      </main>
      <PublicFooter />
    </div>
  );
}
