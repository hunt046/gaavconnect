import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import RealEstateLandingView from "@/components/real-estate/real-estate-landing-view";
import { connectDB } from "@/lib/db";
import Property from "@/models/Property";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";
import { toDomainImageUrl } from "@/lib/cloudinary/url";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const canonical = `${siteUrl}/categories/real-estate-property`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  const title =
    "Land & Plots for Sale in Igatpuri & Vaitarna | GaavConnect";
  const description =
    "Verified lake-touch plots, dam-view acreage & NA farmhouse land in Igatpuri, Vaitarna, Walvihir & Ghoti. 100% 7/12 Satbara check. Call +91 9373545169.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "land broker in igatpuri",
      "real estate agent in igatpuri",
      "property consultants in igatpuri",
      "property dealer in igatpuri",
      "top estate agents for land in igatpuri",
      "best land broker vaitarna",
      "land advisory ghoti igatpuri",
      "land for sale in igatpuri",
      "land for sale in vaitarna igatpuri",
      "vaitarna lake touch plots",
      "vaitarna dam front land for sale",
      "upper vaitarna plots for sale",
      "vaitarna nagar farmland",
      "dhargaon zarwad land igatpuri",
      "vaviharsha talegaon plots igatpuri",
      "plots for sale in vaitarna",
      "bhavali dam farmhouse plots",
      "agricultural land for sale igatpuri",
      "bhandardara land for sale",
      "ghoti plots nashik highway",
      "samruddhi mahamarg land ghoti",
      "buy land igatpuri contact number",
      "sell agricultural land in igatpuri",
      "sell plot in vaitarna nashik",
      "list land for sale igatpuri ghoti",
      "sell property in igatpuri 9373545169",
      "collector na plots igatpuri",
      "farmhouse land near mumbai nashik",
      "7/12 satbara verification igatpuri",
      "shet jameen kharedi vikri igatpuri",
      "shet jameen vikri vaitarna ghoti",
      "farmer land selling direct contact igatpuri",
      "land broker near me igatpuri",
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
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/categories/real-estate-property`;

  let properties = [];
  try {
    await connectDB();
    const docs = await Property.find({ status: { $in: ["published", "under_offer", "sold"] } })
      .sort({ isFeatured: -1, priority: -1, createdAt: -1 })
      .lean()
      .exec();
    properties = JSON.parse(JSON.stringify(docs));
  } catch (err) {
    console.error("[REAL ESTATE PAGE PROPERTIES LOAD]", err.message);
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["RealEstateAgent", "LocalBusiness"],
        "@id": `${canonical}#agency`,
        name: "GaavConnect Real Estate & Land Advisory (Igatpuri & Vaitarna Belt)",
        alternateName: [
          "GaavConnect Land Broker Igatpuri",
          "Igatpuri Real Estate Agent & Land Consultants",
          "Vaitarna Lake Plots & Farmhouse Property Advisory",
          "Ghoti Real Estate Advisory Desk",
        ],
        url: canonical,
        telephone: "+91-9373545169",
        priceRange: "₹₹ - ₹₹₹₹",
        image: `${siteUrl}/logo-512x512.png`,
        description:
          "Top local land broker and property advisory for buying, selling, and verifying agricultural land, lake-touch plots, and farmhouse land across Vaitarna, Bhavali, Igatpuri, Ghoti, and Bhandardara.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Igatpuri",
          addressRegion: "Maharashtra",
          postalCode: "422402",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 19.6967,
          longitude: 73.5629,
        },
        areaServed: [
          "Igatpuri",
          "Vaitarna",
          "Upper Vaitarna",
          "Vaitarna Nagar",
          "Dhargaon",
          "Zarwad",
          "Vaviharsha",
          "Talegaon",
          "Shenit",
          "Khambale",
          "Bhavali",
          "Kadav",
          "Walvihir",
          "Bhandardara",
          "Ghoti",
          "Takeghoti",
          "Trimbakeshwar",
          "Nashik District",
          "Mumbai",
          "Thane",
          "Pune",
        ],
        knowsAbout: [
          "Land Brokerage in Igatpuri",
          "Real Estate Agent Services in Igatpuri & Vaitarna",
          "Agricultural Farmland 7/12 Satbara Verification",
          "Lake-Touch Plots for Sale in Vaitarna Dam Backwaters",
          "Farmhouse Plots near Bhavali Dam & Kadav",
          "Collector Non-Agricultural (NA) Residential Layouts",
          "Samruddhi Mahamarg Commercial Land in Ghoti",
          "Non-Tribal Land Legal Clearance (MLRC Section 36 & 36A)",
          "Gat Number & Mutation Trail Due Diligence",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Verified Land & Property Parcels in Igatpuri Taluka",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Lake-Touch Land Acquisition in Vaitarna Backwaters",
                description: "Direct water-front land parcels ideal for boutique resorts and luxury private farmhouses.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Scenic Farmhouse Land near Bhavali Dam",
                description: "Mist-covered mountain-view parcels with motorable road access and clear 7/12 Satbara.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Highway Commercial Land in Ghoti & NH 160 Corridor",
                description: "Commercial frontage land near Mumbai-Nashik highway and Samruddhi expressway interchange.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "7/12 Satbara & Revenue Record Verification",
                description: "On-ground physical and legal title check of Gat numbers, Mutation 6, and 8-A khata.",
              },
            },
          ],
        },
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
            name: "Who is the most trusted land broker in Igatpuri and Vaitarna?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "GaavConnect (Direct Helpline: +91 9373545169) is the leading on-ground local land advisory and property consultancy in Igatpuri, Vaitarna, and Ghoti. Unlike traditional unverified brokers, GaavConnect operates an on-ground verification desk that cross-checks 100% 7/12 Satbara extracts, Non-Tribal status (MLRC 36/36A), and motorable road access, connecting serious buyers from Mumbai, Pune, and Nashik directly with genuine landowners.",
            },
          },
          {
            "@type": "Question",
            name: "What are the plot and land rates in Igatpuri, Vaitarna, and Bhavali?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Land rates in Igatpuri taluka vary by water proximity, access road width, and legal status (Collector NA vs Agricultural). Lake-touch parcels near Vaitarna Dam backwaters command a high premium due to tourism and boutique resort demand. Scenic farmhouse land in Bhavali and Kadav offers mountain views at attractive rates, while commercial land along Mumbai-Nashik Highway and Samruddhi Mahamarg near Ghoti trades at prime commercial valuation. For live on-ground rates per Guntha or Acre, call 9373545169.",
            },
          },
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
          {
            "@type": "Question",
            name: "Why showcase my plot on GaavConnect instead of portals like 99acres, MagicBricks, or Justdial?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "National portals mix unverified duplicate listings and cause broker spam calls. On GaavConnect, your land gets a dedicated verified page with photos, videos, GPS pin, and direct Ghoti-Igatpuri ground visit coordination for Mumbai, Pune, and Nashik buyers.",
            },
          },
          {
            "@type": "Question",
            name: "Which villages around Vaitarna and Igatpuri does GaavConnect cover?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Our advisory desk covers Upper Vaitarna, Vaitarna Nagar, Zarwad Bk, Dhargaon, Vaviharsha, Talegaon, Shenit, Khambale, Bhavali Dam, Kadav, Walvihir, Takeghoti, Ghoti Highway (NH-160), Samruddhi Mahamarg interchange, and Bhandardara belt.",
            },
          },
          {
            "@type": "Question",
            name: "How many square feet is 1 Guntha and 1 Acre in Igatpuri land deals?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "In Maharashtra revenue records, 1 Guntha equals 1,089 square feet (101.17 sq. meters), and 40 Gunthas equal 1 Acre (43,560 sq.ft). 1 Hectare equals approximately 2.47 Acres or 98.8 Gunthas.",
            },
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: "Land & Plots for Sale in Igatpuri & Vaitarna | GaavConnect",
        inLanguage: ["en-IN", "mr-IN"],
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${canonical}#agency` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".directory-hero-subtitle", "summary"],
        },
      },
      ...(properties.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${canonical}#listings`,
              name: "Verified Land & Property Listings in Igatpuri & Vaitarna",
              numberOfItems: properties.length,
              itemListElement: properties.map((prop, index) => {
                const propUrl = `${siteUrl}/properties/${prop.slug}`;
                const propImg = prop.coverImage?.url
                  ? toDomainImageUrl(prop.coverImage.url, siteUrl)
                  : `${siteUrl}/logo-512x512.png`;
                return {
                  "@type": "ListItem",
                  position: index + 1,
                  url: propUrl,
                  item: {
                    "@type": "RealEstateListing",
                    name: prop.title,
                    url: propUrl,
                    image: propImg,
                    datePosted: prop.createdAt,
                    description: `${prop.landForSale} for sale at ${prop.locationText} — ${prop.expectedPrice} (${prop.specialFeature || "Verified Parcel"})`,
                    offers: {
                      "@type": "Offer",
                      priceCurrency: "INR",
                      availability:
                        prop.status === "sold"
                          ? "https://schema.org/SoldOut"
                          : "https://schema.org/InStock",
                      seller: { "@id": `${canonical}#agency` },
                    },
                  },
                };
              }),
            },
          ]
        : []),
      {
        "@type": "Service",
        "@id": `${canonical}#feature-property`,
        serviceType: "Land & Property Showcase and Seller Advisory",
        name: "Display & Sell Verified Land in Igatpuri, Vaitarna & Ghoti",
        url: `${canonical}#feature-property`,
        provider: { "@id": `${canonical}#agency` },
        areaServed: ["Igatpuri", "Vaitarna", "Upper Vaitarna", "Bhavali", "Ghoti", "Bhandardara", "Nashik District"],
        description:
          "Verified landowner showcase connecting agricultural landowners, farmhouse plot sellers, and NA developers in Igatpuri-Vaitarna directly with serious buyers from Mumbai, Pune, Thane, and Nashik.",
      },
      {
        "@type": "HowTo",
        "@id": `${canonical}#sell-land-howto`,
        name: "How to Display and Sell Your Land on GaavConnect",
        description: "3-step on-ground verification and buyer showcase workflow for landowners in Igatpuri, Vaitarna, and Ghoti.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Share Village, Plot Size & Photos",
            text: "Call or WhatsApp +91 9373545169 with your village name, plot area (Gunthas/Acres), Google Maps pin, and expected price.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "On-Ground 7/12 & Approach Road Check",
            text: "Our local Ghoti-Igatpuri team checks the digital 7/12 Satbara extract, Non-Tribal status, and road connectivity.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Featured Showcase to Mumbai, Pune & Nashik Buyers",
            text: "Your property goes live with photos, videos, GPS pin, and direct WhatsApp/call inquiry links.",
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
        <RealEstateLandingView properties={properties} siteUrl={siteUrl} />
      </main>
      <PublicFooter />
    </div>
  );
}
