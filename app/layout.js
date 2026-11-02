import { Suspense } from "react";
import "./globals.css";
import CookieConsent from "@/components/cookie-consent";
import AnalyticsTracker from "@/components/analytics-tracker";
import { getGlobalSeoSettings, getOrganizationStructuredData } from "@/lib/seo/public-metadata";
import { HOMEPAGE_KEYWORDS } from "@/lib/seo/keywords";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const title = settings.defaultTitle || "GaavConnect (गाव कनेक्ट) — Local Businesses, Places & Free Tools across Maharashtra";
  const description =
    settings.defaultDescription ||
    "Discover verified local businesses, highway dhabas, farmstays, shops, healthcare, and free public utilities across Nashik, Pune, Mumbai, Thane, and all of Maharashtra with GaavConnect (गाव कनेक्ट).";
  const image = settings.defaultImage || `${siteUrl}/logo-512x512.png`;
  const allowIndex = settings.robotsIndex !== false;

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: settings.titleTemplate || "%s | GaavConnect" },
    description,
    applicationName: "GaavConnect",
    creator: "Om Vilas Shinde",
    publisher: "GaavConnect",
    category: "local business directory",
    keywords: HOMEPAGE_KEYWORDS,
    alternates: {
      canonical: `${siteUrl}`,
      languages: {
        "en-IN": `${siteUrl}`,
        "mr-IN": `${siteUrl}`,
        "x-default": `${siteUrl}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: "GaavConnect",
      title,
      description,
      url: siteUrl,
      locale: "en_IN",
      images: [{ url: image, width: 512, height: 512, alt: "GaavConnect (गाव कनेक्ट) — Local Business Discovery across Maharashtra", type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: "@gaavconnect.in",
      creator: "@gaavconnect.in",
      images: [image],
    },
    robots: {
      index: allowIndex,
      follow: true,
      googleBot: {
        index: allowIndex,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
        { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: ["/favicon.ico"],
    },
    verification: {
      google: "google4fd98efd21827253",
    },
    other: {
      "geo.region": "IN-MH",
      "geo.placename": "Maharashtra, Nashik, Pune, Mumbai, Igatpuri, Ghoti, India",
      "geo.position": "19.9975;73.7898",
      "ICBM": "19.9975, 73.7898",
      monetag: "ebccf2a2b85ebcc9ad9012aca22183e4",
    },
  };
}

export default async function RootLayout({ children }) {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const orgData = await getOrganizationStructuredData();

  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: settings.siteName || "GaavConnect",
    alternateName: [
      "गाव कनेक्ट",
      "Gav Connect",
      "GavConnect",
      "Gaav Connect",
      "Gaaavconnect",
      "GaavConnect India",
      "GaavConnect Maharashtra",
      "GaavConnect Nashik",
    ],
    disambiguatingDescription: "Official website for GaavConnect (गाव कनेक्ट) — Maharashtra's premier hyper-local business discovery platform and digital utility suite connecting Nashik, Pune, Mumbai, Thane, and rural towns. Independent directory, not a vehicle booking or transport service.",
    url: siteUrl,
    description: settings.defaultDescription,
    inLanguage: ["en-IN", "mr-IN"],
    publisher: { "@id": `${siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/businesses?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const rootStructuredData = {
    "@context": "https://schema.org",
    "@graph": [orgData, websiteData],
  };

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <meta name="monetag" content="ebccf2a2b85ebcc9ad9012aca22183e4" />
        <link rel="dns-prefetch" href="https://nap5k.com" />
        <link rel="preconnect" href="https://nap5k.com" crossOrigin="anonymous" />
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
        <link rel="sitemap" type="application/xml" title="Image Sitemap" href="/sitemap-images.xml" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7778964423995383"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(rootStructuredData).replace(/</g, "\\u003c") }}
        />
        {children}
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        <CookieConsent />
        {/* Monetag In-Page Push Native Banner (Zone: 12158006) — Safe non-intrusive ad format */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(typeof window!=="undefined"&&!window.location.pathname.startsWith("/admin")){var initM=function(){if(!document.getElementById("monetag-tag-script")){var s=document.createElement("script");s.id="monetag-tag-script";s.dataset.zone="12158006";s.src="https://nap5k.com/tag.min.js";(document.body||document.documentElement).appendChild(s);}};if(document.readyState==="complete"){initM();}else{window.addEventListener("load",initM);}}}catch(e){}`,
          }}
        />
        {/* Monetag Vignette Banner (Zone: 12173648) temporarily paused during Google AdSense review verification */}
        {/*
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(typeof window!=="undefined"&&!window.location.pathname.startsWith("/admin")){(function(s){s.dataset.zone="12173648",s.src="https://n6wxm.com/vignette.min.js"})([document.documentElement,document.body].filter(Boolean).pop().appendChild(document.createElement("script")))}}catch(e){}`,
          }}
        />
        */}
        {/* Infolinks script temporarily paused during Google AdSense review verification */}
        {/*
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: "var infolinks_pid = 3448569; var infolinks_wsid = 0;",
          }}
        />
        <script
          type="text/javascript"
          src="https://resources.infolinks.com/js/infolinks_main.js"
          async
        />
        */}
      </body>
    </html>
  );
}
