import { Suspense } from "react";
import "./globals.css";
import CookieConsent from "@/components/cookie-consent";
import AnalyticsTracker from "@/components/analytics-tracker";
import { getGlobalSeoSettings, getOrganizationStructuredData } from "@/lib/seo/public-metadata";
import { HOMEPAGE_KEYWORDS } from "@/lib/seo/keywords";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = settings.siteUrl || "https://www.gaavconnect.in";
  const title = settings.defaultTitle || "GaavConnect (गाव कनेक्ट) — Local Businesses, Places & Tools across India";
  const description =
    settings.defaultDescription ||
    "Discover verified local businesses, highway dhabas, farmstays, shops, healthcare, and public utilities across cities, towns, and rural hubs throughout India with GaavConnect (गाव कनेक्ट).";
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
      "google-adsense-account": "ca-pub-7778964423995383",
      "geo.region": "IN",
      "geo.placename": "India, Mumbai, Delhi, Bengaluru, Pune, Nashik, Jaipur",
      "geo.position": "19.9975;73.7898",
      "ICBM": "19.9975, 73.7898",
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
    disambiguatingDescription: "Official website for GaavConnect (गाव कनेक्ट) — India's hyper-local business discovery platform and digital utility suite connecting cities, towns, highways, and villages nationwide. Independent directory, not a vehicle booking or transport service.",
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
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-MLRS6VNR"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'AW-18636721336');",
          }}
        />
        <meta name="google-adsense-account" content="ca-pub-7778964423995383" />
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
        <link rel="sitemap" type="application/xml" title="Image Sitemap" href="/sitemap-images.xml" />
        <link rel="alternate" type="text/markdown" title="LLMs Knowledge Index" href="/llms.txt" />
        <link rel="alternate" type="text/markdown" title="LLMs Full Directory" href="/llms-full.txt" />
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
      </body>
    </html>
  );
}
