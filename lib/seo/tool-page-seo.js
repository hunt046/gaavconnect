/**
 * Shared SEO metadata & WebPage/Speakable JSON-LD builders for /tools routes.
 * Keeps titles, OpenGraph, Twitter, hreflang, and Googlebot directives consistent.
 */

export function buildToolMetadata({
  path,
  title,
  description,
  keywords,
  siteName = "GaavConnect Tools",
  imageAlt,
}) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in").replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const canonical = `${siteUrl}${cleanPath}`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: {
      canonical,
      languages: {
        "en-IN": canonical,
        "mr-IN": canonical,
        "x-default": canonical,
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonical,
      siteName,
      locale: "en_IN",
      images: [
        {
          url: logoUrl,
          width: 512,
          height: 512,
          alt: imageAlt || title,
          type: "image/png",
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
  };
}

export function buildToolWebPageSchema({
  siteUrl,
  path,
  title,
  description,
  speakableSelectors = ["h1", ".tool-seo-lead", ".safedocs-section-header p"],
}) {
  const baseUrl = (siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const canonical = `${baseUrl}${cleanPath}`;

  return {
    "@type": "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: ["en-IN", "mr-IN"],
    isPartOf: { "@id": `${baseUrl}/#website` },
    primaryImageOfPage: `${baseUrl}/logo-512x512.png`,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: speakableSelectors,
    },
  };
}
