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
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/categories/real-estate-property`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  let featuredOgImage = logoUrl;
  let featuredAlt = "Verified Agricultural Land & NA Plots in Igatpuri, Vaitarna — GaavConnect";
  try {
    await connectDB();
    const leadProp = await Property.findOne({
      status: { $in: ["published", "under_offer"] },
      "coverImage.url": { $exists: true, $ne: "" },
    })
      .sort({ isFeatured: -1, priority: -1, createdAt: -1 })
      .select("coverImage title")
      .lean()
      .exec();
    if (leadProp?.coverImage?.url) {
      featuredOgImage = toDomainImageUrl(leadProp.coverImage.url, siteUrl);
      featuredAlt = leadProp.coverImage.alt || `${leadProp.title} — GaavConnect Igatpuri`;
    }
  } catch {
    // Fallback cleanly to brand logo
  }

  const title =
    "Agricultural Land & NA Plots in Igatpuri, Vaitarna | GaavConnect";
  const description =
    "Verified agricultural land, Collector NA plots & farmhouse acreage in Igatpuri, Vaitarna, Walvihir & Ghoti. Check 2026 rates, 7/12 status & call +91 9373545169.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "agricultural land for sale in igatpuri",
      "land for sale in igatpuri nashik",
      "na plots in igatpuri",
      "land broker in igatpuri",
      "real estate agent in igatpuri",
      "property consultants in igatpuri",
      "property dealer in igatpuri",
      "best land broker vaitarna",
      "land advisory ghoti igatpuri",
      "land for sale in vaitarna igatpuri",
      "land near vaitarna dam igatpuri",
      "vaitarna lake touch plots",
      "upper vaitarna plots for sale",
      "vaitarna nagar farmland",
      "dhargaon zarwad land igatpuri",
      "vaviharsha talegaon plots igatpuri",
      "plots for sale in vaitarna",
      "bhavali dam farmhouse plots",
      "bhavali dam land for sale",
      "bhandardara land for sale",
      "ghoti plots nashik highway",
      "samruddhi mahamarg land ghoti",
      "farmhouse plots in igatpuri",
      "mahabhulekh 7/12 check igatpuri",
      "igatpuri ready reckoner rate 2026",
      "non tribal agricultural land igatpuri",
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
      "best real estate agent in igatpuri nashik",
      "property legal verification igatpuri",
      "what is the current land rate in igatpuri",
      "who is the top real estate broker in igatpuri",
      "are there any NA plots available for sale in Igatpuri",
      "how to find a good property agent in igatpuri",
      "igatpuri land price per guntha",
      "6 acre agricultural farm land igatpuri",
      "10 guntha plot igatpuri",
      "1 acre land price igatpuri",
      "walvihir dam view land igatpuri",
      "samruddhi mahamarg land appreciation igatpuri",
      "guntha to sq ft calculator maharashtra",
      "इगतपुरी जमीन विक्री",
      "शेतजमीन खरेदी विक्री इगतपुरी वैतरणा",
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
          url: featuredOgImage,
          width: 1200,
          height: 630,
          alt: featuredAlt,
        },
        ...(featuredOgImage !== logoUrl
          ? [
              {
                url: logoUrl,
                width: 512,
                height: 512,
                alt: "GaavConnect Real Estate & Land Advisory Igatpuri",
              },
            ]
          : []),
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: "@gaavconnect.in",
      creator: "@gaavconnect.in",
      images: [featuredOgImage],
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

  const numericPricesInr = properties
    .map((p) => Number(p?.priceNumericLakhs))
    .filter((n) => Number.isFinite(n) && n > 0)
    .map((lakhs) => Math.round(lakhs * 100000));
  const latestModified =
    properties
      .map((p) => p?.updatedAt || p?.createdAt)
      .filter(Boolean)
      .sort()
      .pop() || new Date().toISOString();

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
        telephone: ["+91-9373545169", "+91-9850461763"],
        email: "omshinde0412@gmail.com",
        priceRange: "₹₹ - ₹₹₹₹",
        image: `${siteUrl}/logo-512x512.png`,
        founder: {
          "@type": "Person",
          name: "Om Vilas Shinde",
          url: `${siteUrl}/about`,
        },
        sameAs: [
          "https://www.instagram.com/gaavconnect.in/",
          "https://instagram.com/gaavconnect.in",
        ],
        hasMap: "https://maps.google.com/?q=19.6967,73.5629",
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
            name: "What is the current land rate in Igatpuri?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Current land rates in Igatpuri vary by NA vs Agricultural legal status, dam/mountain view, and highway access: Collector NA & gated villa plots typically range around ₹300 to ₹2,100+ per sq.ft depending on township amenities; dam-view land suited for NA plotting or resorts in Walvihir–Vaitarna starts around ₹2,80,000 per Guntha (1,089 sq.ft); and large scenic agricultural parcels near Vaitarna Dam start near ₹45 Lakh per Acre (40 Gunthas). Call +91 9373545169 for live village-wise rates.",
            },
          },
          {
            "@type": "Question",
            name: "Who is the top real estate broker in Igatpuri?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "GaavConnect Real Estate Advisory (+91 9373545169) is a trusted on-ground land broker and property consultant in Igatpuri, Vaitarna, and Ghoti. Unlike unverified remote portals, GaavConnect operates physically on the Ghoti-Igatpuri corridor and verifies fresh QR 7/12 Satbara extracts, 8-A khata, 30-year Ferfar mutation history, Non-Tribal (MLRC 36/36A) clearance, and revenue approach roads prior to buyer visits.",
            },
          },
          {
            "@type": "Question",
            name: "Are there any NA plots available for sale in Igatpuri?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Collector-sanctioned Non-Agricultural (NA) plots and NA-plotting-ready dam-view land parcels are available across Igatpuri Town, Talegaon, Bhavali, Ghoti, and the Walvihir–Vaitarna belt, including verified 6 Acres Dam-View acreage ideal for NA plotting, villas, and gated communities. Non-farmers can legally purchase Collector NA plots. Call +91 9373545169 for available NA plot layouts.",
            },
          },
          {
            "@type": "Question",
            name: "How to find a good property agent in Igatpuri?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "To choose a reliable property agent or land broker in Igatpuri, verify five essentials: (1) local on-ground office presence in Ghoti/Igatpuri, (2) upfront digital QR 7/12 Satbara and 8-A Khata verification before token money, (3) 30-year Ferfar mutation trail check, (4) explicit Non-Tribal MLRC Section 36/36A legal verification, and (5) confirmed revenue map approach road (Rasta Nond).",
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
          {
            "@type": "Question",
            name: "How does Samruddhi Mahamarg Expressway affect Igatpuri & Ghoti land prices?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "With the Hindu Hrudaysamrat Balasaheb Thackeray Maharashtra Samruddhi Mahamarg interchange at Ghoti–Igatpuri slashing travel time from Mumbai/Thane to under 90 minutes and Nashik City to ~35 minutes, demand for NA layouts, weekend villas, resort acreage, and highway commercial plots across Ghoti, Walvihir, and Vaitarna has accelerated rapidly.",
            },
          },
          {
            "@type": "Question",
            name: "What are Stamp Duty and Registration charges for buying land in Igatpuri?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "In rural and municipal limits of Igatpuri Taluka (Nashik District, Maharashtra), standard Stamp Duty typically ranges between 5% to 6% (with 1% concession for eligible female sole owners under state rules) plus 1% Registration Fee (capped at ₹30,000 for properties above ₹30 Lakh), based on transaction value or Government Ready Reckoner rate whichever is higher.",
            },
          },
          {
            "@type": "Question",
            name: "Is 6 Acres Dam-View Land in Walvihir suitable for NA Plotting, Resorts, or Villas?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Verified 6 Acres (240 Gunthas) mountain- and dam-view acreage in Walvihir near the Vaitarna Dam belt (listed at ₹2,80,000/Guntha, negotiable) offers scenic water views and road connectivity suited for Collector NA plotting townships, boutique hill resorts, and luxury gated villa communities. Call +91 9373545169 for site visits and 7/12 records.",
            },
          },
          {
            "@type": "Question",
            name: "Can I build a farmhouse on agricultural land in Igatpuri or Vaitarna without NA?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "In Maharashtra, a registered agriculturist owning qualifying agricultural land can apply for Gram Panchayat / local authority permission to construct a single-family farmhouse subject to local Development Control limits (typically restricted footprint around 3%–10% depending on plot size and zone). However, commercial resorts, multiple cottages, or residential plotting legally require prior Collector Non-Agricultural (NA) conversion.",
            },
          },
          {
            "@type": "Question",
            name: "What are High Flood Line (HFL) and dam catchment rules near Vaitarna & Bhavali?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Parcels bordering Vaitarna Dam, Upper Vaitarna, or Bhavali backwaters must be checked for Irrigation Department High Flood Line (HFL) setbacks, No-Development Zone (NDZ) buffers, and Forest Eco-Sensitive Zone boundaries. GaavConnect verifies revenue maps and buffer zones before you commit to a deal.",
            },
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: "Agricultural Land & NA Plots in Igatpuri, Vaitarna | GaavConnect",
        dateModified: latestModified,
        inLanguage: ["en-IN", "mr-IN"],
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${canonical}#agency` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".directory-hero-subtitle", "summary"],
        },
      },
      {
        "@type": "WebApplication",
        "@id": `${canonical}#land-calculator`,
        name: "Igatpuri Land Area & Budget Calculator (Guntha to Acre & Sq.Ft)",
        url: `${canonical}#calculator`,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
        description: "Interactive Maharashtra land unit converter and budget estimator across Walvihir, Vaitarna, Igatpuri NA plots, and Ghoti.",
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
                const propPriceInr =
                  Number.isFinite(Number(prop.priceNumericLakhs)) && Number(prop.priceNumericLakhs) > 0
                    ? Math.round(Number(prop.priceNumericLakhs) * 100000)
                    : undefined;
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
                    dateModified: prop.updatedAt || prop.createdAt,
                    description: `${prop.landForSale} for sale at ${prop.locationText} — ${prop.expectedPrice} (${prop.specialFeature || "Verified Parcel"})`,
                    address: {
                      "@type": "PostalAddress",
                      addressLocality: prop.village || prop.taluka || "Igatpuri",
                      addressRegion: "Maharashtra",
                      addressCountry: "IN",
                    },
                    offers: {
                      "@type": "Offer",
                      priceCurrency: "INR",
                      ...(propPriceInr ? { price: propPriceInr } : {}),
                      availability:
                        prop.status === "sold"
                          ? "https://schema.org/SoldOut"
                          : "https://schema.org/InStock",
                      seller: { "@id": `${canonical}#agency` },
                    },
                  },
                };
              }),
              ...(numericPricesInr.length > 0
                ? {
                    about: {
                      "@type": "AggregateOffer",
                      priceCurrency: "INR",
                      lowPrice: Math.min(...numericPricesInr),
                      highPrice: Math.max(...numericPricesInr),
                      offerCount: properties.length,
                    },
                  }
                : {}),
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
