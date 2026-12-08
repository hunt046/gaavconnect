import { connectDB } from "@/lib/db";
import { SEOSettings } from "@/models/SEOConfig";

export const dynamic = "force-dynamic";

export default async function robots() {
  let base = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in").replace(/\/$/, "");

  try {
    await connectDB();
    const settings = await SEOSettings.findOne({ key: "global" }).select("siteUrl robotsIndex").lean().exec();
    base = (settings?.siteUrl || base).replace(/\/$/, "");

    if (settings?.robotsIndex === false) {
      return {
        rules: { userAgent: "*", disallow: "/" },
        ...(base ? { sitemap: [`${base}/sitemap.xml`, `${base}/sitemap-images.xml`], host: base } : {}),
      };
    }
  } catch (error) {
    console.error("[ROBOTS]", error.message);
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api", "/api/"],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api", "/api/"],
      },
      {
        userAgent: "Mediapartners-Google",
        allow: "/",
      },
      {
        userAgent: "Googlebot-Image",
        allow: "/",
      },
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Google-Extended",
          "CCBot",
          "cohere-ai",
        ],
        allow: [
          "/",
          "/llms.txt",
          "/llms-full.txt",
          "/categories/real-estate-property",
          "/properties/",
        ],
        disallow: ["/admin", "/admin/", "/api", "/api/"],
      },
    ],
    sitemap: [
      `${base}/sitemap.xml`,
      `${base}/sitemap-images.xml`,
    ],
    host: (() => {
      try {
        return new URL(base).hostname;
      } catch {
        return "www.gaavconnect.in";
      }
    })(),
  };
}
