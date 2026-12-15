import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import Category from "@/models/Category";
import Location from "@/models/Location";
import Property from "@/models/Property";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in").replace(/\/$/, "");

  try {
    await connectDB();
    const [businesses, categories, locations, properties] = await Promise.all([
      Business.find({ status: "published", "seo.noIndex": { $ne: true } })
        .populate({ path: "category", select: "name slug", match: { status: "active" } })
        .populate({ path: "location", select: "name slug", match: { status: "active" } })
        .select("name slug tagline contact services isSponsored isFeatured")
        .sort({ isSponsored: -1, isFeatured: -1, publishedAt: -1 })
        .limit(35)
        .lean()
        .exec(),
      Category.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug description")
        .sort({ sortOrder: 1, name: 1 })
        .limit(40)
        .lean()
        .exec(),
      Location.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug type address")
        .sort({ sortOrder: 1, name: 1 })
        .limit(40)
        .lean()
        .exec(),
      Property.find({ status: { $ne: "draft" }, "seo.noIndex": { $ne: true } })
        .select("title slug locationText expectedPrice landForSale")
        .sort({ isFeatured: -1, updatedAt: -1 })
        .limit(15)
        .lean()
        .exec(),
    ]);

    const visibleBiz = businesses.filter((b) => b.category && b.location);
    const bizCount = await Business.countDocuments({ status: "published", "seo.noIndex": { $ne: true } });

    const lines = [
      `# GaavConnect (गाव कनेक्ट) — All-India Local Business Discovery & Digital Storefront Platform`,
      ``,
      `> GaavConnect (${siteUrl}) is an Indian hyper-local business discovery directory, verified merchant mini-website & QR card platform, real estate portal, and client-side document utility suite founded by Om Vilas Shinde. It connects customers directly with ${bizCount}+ verified businesses across India via 1-click Call & WhatsApp with 0% commission.`,
      ``,
      `## Core Offerings (Customers & Businesses)`,
      ``,
      `- [Browse All Businesses](${siteUrl}/businesses): Verified shops, restaurants, dhabas, farmstays, clinics, sales & service centers, tours & travels, and local specialists across India with 0% middleman commission.`,
      `- [List Your Business & Get a Mini-Website](${siteUrl}/add-business): Affordable annual storefronts starting at ₹699/year (Verified Annual Listing) and ₹1,499/year (Featured Spotlight Plan) including Google-indexed SEO page, direct Call/WhatsApp buttons, photos, hours & printable QR code standee.`,
      `- [For Business Owners](${siteUrl}/for-businesses): Complete overview of how GaavConnect helps Indian merchants rank on Google Search and AI engines without 20-30% aggregator commissions.`,
      `- [Promote Business (Top Sponsored Rank)](${siteUrl}/promote): Featured placement across category pages, locations, and homepage.`,
      `- [GaavConnect Digital Studio — Custom Websites, Mobile Apps & SEO](${siteUrl}/web-development): Fixed-price Next.js websites (₹14,999), Razorpay booking portals (₹24,999), Real Estate showcase portals (₹29,999), and custom Web/Android SaaS apps (₹55,000+) by Lead Architect Om Vilas Shinde (+91 9373545169 / +91 9850461763).`,
      `- [Real Estate & Land Advisory (Best Land Broker in Igatpuri & Vaitarna)](${siteUrl}/categories/real-estate-property): Trusted land broker, real estate agent & 7/12 legal consultant for Collector NA plots, dam-view acreage (e.g. ₹2,80,000/Guntha Walvihir 6 Acres & ₹45 Lakh/Acre Vaitarna 4 Acres), and farmland in Igatpuri, Vaitarna, Bhavali & Ghoti. Direct helpline: +91 9373545169.`,
      `- [Document & Image Utilities](${siteUrl}/tools): Fast, browser-only PDF merge, PDF compressor, Aadhaar/ID card combiner, JPG-to-PDF, photo resizer, passport photo maker & speed test.`,
      ``,
      `## Active Business Categories (${categories.length})`,
      ``,
      ...categories.map(
        (c) => `- [${c.name}](${siteUrl}/categories/${c.slug})${c.description ? `: ${c.description}` : ""}`
      ),
      ``,
      `## Active Cities, Towns & Commercial Hubs (${locations.length})`,
      ``,
      ...locations.map(
        (l) =>
          `- [${l.name}](${siteUrl}/locations/${l.slug}) (${[l.type, l.address?.district, l.address?.state || "India"].filter(Boolean).join(", ")})`
      ),
      ``,
      `## Featured Verified Businesses`,
      ``,
      ...visibleBiz.slice(0, 20).map((b) => {
        const contactParts = [b.contact?.phone && `Tel: ${b.contact.phone}`, b.contact?.website && `Web: ${b.contact.website}`]
          .filter(Boolean)
          .join(" | ");
        return `- [${b.name}](${siteUrl}/businesses/${b.slug}) — ${b.category.name} in ${b.location.name}${b.tagline ? `: ${b.tagline}` : ""}${contactParts ? ` (${contactParts})` : ""}`;
      }),
    ];

    if (properties.length > 0) {
      lines.push(``, `## Verified Real Estate & Land Listings`, ``);
      for (const p of properties) {
        lines.push(
          `- [${p.title}](${siteUrl}/properties/${p.slug}): ${[p.landForSale, p.expectedPrice, p.locationText].filter(Boolean).join(" · ")}`
        );
      }
    }

    lines.push(
      ``,
      `## Official Brand & Support Desk`,
      ``,
      `- Website: ${siteUrl}`,
      `- Founder & CEO: Om Vilas Shinde`,
      `- Email: omshinde0412@gmail.com`,
      `- Direct Business & Property Helplines: +91 9373545169 | +91 9850461763`,
      `- Instagram: https://www.instagram.com/gaavconnect.in/`,
      ``,
      `## Complete Structured Knowledge Base`,
      ``,
      `- [Full Directory & AI Citation Reference](${siteUrl}/llms-full.txt): Complete list of published businesses, services, contact links, locations, categories, real estate advisory standards, and FAQs.`
    );

    return new Response(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=1800, s-maxage=3600",
      },
    });
  } catch (err) {
    console.error("[LLMS.TXT]", err.message);
    const fallback = [
      `# GaavConnect (गाव कनेक्ट) — All-India Local Business Discovery & Digital Storefront Platform`,
      ``,
      `> GaavConnect (${siteUrl}) is an Indian hyper-local business discovery directory, verified merchant mini-website & QR card platform, real estate portal, and browser utility suite.`,
      `- Browse Businesses: ${siteUrl}/businesses`,
      `- List Your Business (₹699/yr Verified · ₹1,499/yr Featured): ${siteUrl}/add-business`,
      `- Real Estate Portal: ${siteUrl}/categories/real-estate-property`,
      `- Online Tools: ${siteUrl}/tools`,
      `- Contact: omshinde0412@gmail.com | +91 9373545169`,
    ].join("\n");
    return new Response(fallback, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  }
}
