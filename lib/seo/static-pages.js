const DEFAULT_SITE_URL = "https://www.gaavconnect.in";

const pages = {
  "/about": {
    title: "About GaavConnect | Founded by Om Vilas Shinde | India Local Discovery Platform",
    description: "Learn about GaavConnect, founded by Om Vilas Shinde to empower local businesses, highway dhabas, farmstays, clinics, and neighborhood shops across cities, towns, and villages throughout India.",
    keywords: [
      "About GaavConnect",
      "Om Vilas Shinde",
      "India local business directory",
      "pan-India business discovery",
      "hyperlocal businesses India",
      "tier 2 tier 3 cities directory",
      "rural business empowerment",
      "गाव कनेक्ट",
      "ओम विलास शिंदे",
      "भारत लोकल डिरेक्टरी",
    ],
  },
  "/contact": {
    title: "Contact GaavConnect | Verified Support & Founder Desk | India",
    description: "Connect with GaavConnect founder Om Vilas Shinde via Email or Instagram (@gaavconnect.in). Business listings, advertising, and verified local commerce support across India.",
    keywords: [
      "Contact GaavConnect",
      "GaavConnect helpline",
      "Om Vilas Shinde email",
      "GaavConnect Instagram @gaavconnect.in",
      "India business support",
      "local directory contact",
      "business listing help India",
      "गाव कनेक्ट संपर्क",
    ],
  },
  "/how-it-works": {
    title: "How GaavConnect Works | Discovering Local Businesses Across India",
    description: "Learn how to find verified shops, dhabas, hotels, and essential services across Indian cities, towns, and highways, and list your business on GaavConnect.",
    keywords: [
      "How GaavConnect works",
      "local discovery guide India",
      "find local shops India",
      "city and town business finder",
      "highway dhabas discovery India",
      "local business discovery process",
    ],
  },
  "/for-businesses": {
    title: "For Business Owners | Grow Your Business Across India | GaavConnect",
    description: "Get direct phone and WhatsApp customer inquiries with 0% commission. List your shop, hotel, dhaba, clinic, or service anywhere in India on GaavConnect.",
    keywords: [
      "GaavConnect for businesses",
      "list business in India",
      "Indian local business promotion",
      "shop owners directory India",
      "promote restaurant dhaba India",
      "0 commission business listing",
      "स्थानिक व्यवसाय नोंदणी",
      "व्यवसाय जाहिरात भारत",
    ],
  },
  "/promote": {
    title: "Promote Your Business with Sponsored Ads Across India | Top Rank on GaavConnect",
    description: "Feature your business as a #1 Top Sponsored Ad on GaavConnect. Reach thousands of daily shoppers, travelers, and local customers across Indian cities and towns.",
    keywords: [
      "Promote business India",
      "sponsored ads GaavConnect",
      "local business advertisements India",
      "highway restaurant marketing India",
      "top rank business ads",
      "pan-India local advertising",
    ],
  },
  "/add-business": {
    title: "List Your Business | Reach Customers Across India | GaavConnect",
    description: "Submit your shop, restaurant, farmstay, medical store, or service to GaavConnect. Connect directly with local buyers and travelers across cities, towns, and rural India.",
    keywords: [
      "business listing India",
      "add business online India",
      "register local shop India",
      "GaavConnect business registration",
      "local SEO for Indian shops",
      "व्यवसाय नोंदणी",
    ],
  },
  "/help": {
    title: "Help Centre & Support | GaavConnect Local Platform India",
    description: "Frequently asked questions and guides on finding local businesses, claiming listings, updating phone numbers, and advertising on GaavConnect across India.",
    keywords: [
      "GaavConnect help centre",
      "business directory FAQs India",
      "India local support",
      "how to register shop GaavConnect",
      "गाव कनेक्ट मदत केंद्र",
    ],
  },
  "/safety": {
    title: "Trust & Safety Guidelines | Verified Local Listings | GaavConnect",
    description: "Learn how GaavConnect verifies businesses, guards customer trust, and maintains safe, authentic local commerce across India.",
    keywords: [
      "GaavConnect trust and safety",
      "verified businesses India",
      "safe local discovery",
      "scam prevention local shopping",
    ],
  },
  "/privacy": {
    title: "Privacy Policy | GaavConnect & Google AdSense Disclosures",
    description: "Read how GaavConnect handles user privacy, business listings, browser cookies, and our compliance with Google AdSense and third-party advertising standards.",
    keywords: [
      "GaavConnect privacy policy",
      "Google AdSense privacy policy",
      "advertising cookies disclosure",
      "data protection India",
      "listing privacy policy",
    ],
  },
  "/terms": {
    title: "Terms of Service | GaavConnect Local Platform",
    description: "Read the Terms of Service for using GaavConnect, discovering local businesses, submitting merchant listings, and advertising policies across India.",
    keywords: [
      "GaavConnect terms of service",
      "user agreement",
      "business listing terms",
      "advertising terms India",
      "local directory rules",
    ],
  },
  "/refund-policy": {
    title: "Cancellation & Refund Policy | GaavConnect (gaavconnect.in)",
    description: "Read GaavConnect's transparent Cancellation & Refund Policy for paid business listings, sponsored promotions, and digital plans in INR (5-7 working days processing).",
    keywords: [
      "GaavConnect refund policy",
      "GaavConnect cancellation policy",
      "business listing refund terms",
      "Razorpay merchant refund policy",
    ],
  },
  "/cookies": {
    title: "Cookie Policy & Preferences | GaavConnect & Advertising Cookies",
    description: "Understand browser storage, essential preferences, Google AdSense cookies, and advertising opt-out options on GaavConnect.",
    keywords: ["GaavConnect cookie policy", "cookie preferences", "Google AdSense cookies", "opt out personalized ads"],
  },
  "/accessibility": {
    title: "Accessibility Commitment | GaavConnect",
    description: "Our commitment to ensuring the GaavConnect local discovery platform is usable and accessible for all community members.",
    keywords: ["GaavConnect accessibility", "usable directory"],
  },
  "/guides": {
    title: "Local Discovery Guides | Best Food, Stays & Places Across India | GaavConnect",
    description: "Curated local guides for discovering highway dhabas, scenic camping spots, local food favorites, and essential services across Indian cities, towns, and highways.",
    keywords: [
      "India local guides",
      "travel and food guide India",
      "best highway dhabas India",
      "city discovery guides",
      "hidden gems local India",
    ],
  },
  "/places": {
    title: "Explore Attractions, Scenic Places & Stays Across India | GaavConnect",
    description: "Discover picturesque viewpoints, heritage landmarks, farmstays, and scenic tourist destinations across cities, hill stations, and rural regions in India.",
    keywords: [
      "Places to visit in India",
      "scenic attractions India",
      "farmstays and getaways India",
      "hill stations and retreats",
      "local tourist spots India",
    ],
  },
  "/events": {
    title: "Community Events & Local Happenings Across India | GaavConnect",
    description: "Stay updated with local festivals, cultural fairs, farmer markets, and community events across towns and cities on GaavConnect.",
    keywords: [
      "local events India",
      "community happenings",
      "festivals and fairs India",
      "local cultural events",
    ],
  },
  "/explore": {
    title: "Explore Local Businesses & Places Across India | GaavConnect",
    description: "Comprehensive local directory of verified shops, dhabas, resorts, clinics, and services across cities, towns, highways, and villages throughout India.",
    keywords: ["Explore India businesses", "Pan-India local directory", "city and town businesses", "highway dhabas India", "local directory India"],
  },
};

export function getStaticPageMetadata(path) {
  const page = pages[path] || pages["/about"];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  const canonicalUrl = `${siteUrl}${path}`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  return {
    title: { absolute: page.title },
    description: page.description,
    keywords: page.keywords || [
      "India",
      "local business directory",
      "cities and towns",
      "verified shops",
      "highway dhabas",
      "local services",
      "local businesses",
      "GaavConnect",
    ],
    alternates: { canonical: canonicalUrl },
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
      type: "website",
      siteName: "GaavConnect",
      title: page.title,
      description: page.description,
      url: canonicalUrl,
      locale: "en_IN",
      images: [{ url: logoUrl, alt: "GaavConnect — Local Discovery Across India" }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      site: "@gaavconnect.in",
      creator: "@gaavconnect.in",
      images: [logoUrl],
    },
  };
}

export function getStaticPageStructuredData(path) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  const pageUrl = `${siteUrl}${path}`;
  const page = pages[path] || pages["/about"];

  if (path === "/for-businesses") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${pageUrl}#page`,
          name: page.title,
          description: page.description,
          url: pageUrl,
          isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            { "@type": "ListItem", position: 2, name: "For Businesses", item: pageUrl },
          ],
        },
        {
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "How can I register my business on GaavConnect?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "You can submit your business details in under 2 minutes at gaavconnect.in/add-business by providing your business name, mobile number, category, opening hours, and location.",
              },
            },
            {
              "@type": "Question",
              name: "Does GaavConnect charge commissions on customer calls or orders?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No, GaavConnect charges 0% commission on customer calls, WhatsApp inquiries, or sales, operating on a nominal listing & verification plan.",
              },
            },
            {
              "@type": "Question",
              name: "How does GaavConnect help local and highway businesses get discovered?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "GaavConnect indexes local shops, dhabas, hotels, garages, and medical stores across Indian cities, towns, and national highways on Google Search and Maps, giving customers direct 1-click Call and WhatsApp buttons.",
              },
            },
            {
              "@type": "Question",
              name: "What business categories are supported across India?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "GaavConnect supports highway family dhabas, farmstays, restaurants, vehicle repair garages, retail & kirana stores, clinics, pharmacies, and professional services across cities, towns, and rural belts throughout India.",
              },
            },
          ],
        },
      ],
    };
  }

  if (path === "/how-it-works") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${pageUrl}#page`,
          name: page.title,
          description: page.description,
          url: pageUrl,
          isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            { "@type": "ListItem", position: 2, name: "How It Works", item: pageUrl },
          ],
        },
        {
          "@type": "HowTo",
          name: "How to Discover and Connect with Local Businesses on GaavConnect",
          description: "A simple 3-step guide for local residents and travelers to find verified businesses across India.",
          step: [
            {
              "@type": "HowToStep",
              position: 1,
              name: "Search by Service or Category",
              text: "Browse verified categories such as Restaurants & Dhabas, Stays & Resorts, Auto Garages, or Medical Stores.",
            },
            {
              "@type": "HowToStep",
              position: 2,
              name: "Filter by City, Town or Highway",
              text: "Narrow your search to any city, town, district, or highway corridor across India.",
            },
            {
              "@type": "HowToStep",
              position: 3,
              name: "Connect Directly with 0% Middleman Fees",
              text: "Use 1-click Call or WhatsApp to reach the business owner directly, check live open hours, and get directions.",
            },
          ],
        },
      ],
    };
  }

  if (path === "/help") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${pageUrl}#page`,
          name: page.title,
          description: page.description,
          url: pageUrl,
          isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            { "@type": "ListItem", position: 2, name: "Help Centre", item: pageUrl },
          ],
        },
        {
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "How do I find a business on GaavConnect?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Open the business directory at gaavconnect.in/businesses and search by business name, service, town, or category.",
              },
            },
            {
              "@type": "Question",
              name: "How can I add my business to GaavConnect?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Click 'List your business' in the navigation bar or visit gaavconnect.in/add-business to submit your listing details for verification.",
              },
            },
            {
              "@type": "Question",
              name: "What are GaavConnect Sponsored Ads?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Sponsored Ads feature your business as the #1 top-ranked listing in your category and town, giving you guaranteed visibility to highway travelers and local shoppers.",
              },
            },
            {
              "@type": "Question",
              name: "How can I speak directly to GaavConnect support?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "You can reach founder Om Vilas Shinde directly via email at omshinde0412@gmail.com or via Instagram (@gaavconnect.in).",
              },
            },
            {
              "@type": "Question",
              name: "How does GaavConnect verify business listings?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Our local review team checks operating hours, phone numbers, Google Maps location, and authenticity before publishing a verified listing.",
              },
            },
          ],
        },
      ],
    };
  }

  if (path === "/safety") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${pageUrl}#page`,
          name: page.title,
          description: page.description,
          url: pageUrl,
          isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            { "@type": "ListItem", position: 2, name: "Trust & Safety", item: pageUrl },
          ],
        },
        {
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "How does GaavConnect protect users?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "We review listing information for accuracy and encourage customers to verify prices, credentials, and availability directly with businesses.",
              },
            },
            {
              "@type": "Question",
              name: "What should I check before paying a local service?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Always confirm scope, cost, and payment terms in advance. Never share OTPs, banking passwords, or send unverified upfront deposits.",
              },
            },
            {
              "@type": "Question",
              name: "How do I report an inaccurate listing?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Contact our team at omshinde0412@gmail.com, DM @gaavconnect.in, or use the contact form at gaavconnect.in/contact with the listing URL.",
              },
            },
          ],
        },
      ],
    };
  }

  // Default fallback schema for other static pages (guides, places, events, privacy, cookies, accessibility)
  const breadcrumbTitle = path.replace(/^\//, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["/guides", "/places", "/events"].includes(path) ? "CollectionPage" : "WebPage",
        "@id": `${pageUrl}#page`,
        name: page.title,
        description: page.description,
        url: pageUrl,
        isPartOf: { "@type": "WebSite", name: "GaavConnect", url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: breadcrumbTitle, item: pageUrl },
        ],
      },
    ],
  };
}
