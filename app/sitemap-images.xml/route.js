import { connectDB } from "@/lib/db";
import Business from "@/models/Business";
import Location from "@/models/Location";
import ContentItem from "@/models/ContentItem";
import Category from "@/models/Category";
import Property from "@/models/Property";
import { SEOSettings } from "@/models/SEOConfig";
import { toDomainImageUrl } from "@/lib/cloudinary/url";

export const dynamic = "force-dynamic";

function xmlEscape(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function cleanCaption(alt, fallback) {
  if (
    !alt ||
    typeof alt !== "string" ||
    /^whatsapp[\s_-]?image|^img[\s_-]?\d|^\d+[\s_-]\d+|^screenshot|^untitled|^image[\s_-]?\d|^post$|^logo$/i.test(alt.trim())
  ) {
    return fallback;
  }
  return alt.trim();
}

export async function GET() {
  try {
    await connectDB();
    const [settings, businesses, locations, places, guides, categories, properties] = await Promise.all([
      SEOSettings.findOne({ key: "global" }).select("siteUrl sitemapEnabled robotsIndex").lean().exec(),
      Business.find({ status: "published", "seo.noIndex": { $ne: true } })
        .populate({ path: "location", select: "name slug address", match: { status: "active" } })
        .populate({ path: "category", select: "name slug", match: { status: "active" } })
        .select("name slug tagline description address coverImage logo images location category updatedAt")
        .lean()
        .exec(),
      Location.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug description address coverImage updatedAt")
        .lean()
        .exec(),
      ContentItem.find({ kind: "place", status: "published", "seo.noIndex": { $ne: true } })
        .populate({ path: "location", select: "name slug" })
        .select("title slug summary coverImage location updatedAt")
        .lean()
        .exec(),
      ContentItem.find({ kind: "guide", status: "published", "seo.noIndex": { $ne: true } })
        .select("title slug summary coverImage updatedAt")
        .lean()
        .exec(),
      Category.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("name slug description coverImage icon updatedAt")
        .lean()
        .exec(),
      Property.find({ status: { $ne: "draft" }, "seo.noIndex": { $ne: true } })
        .select("title slug locationText expectedPrice landForSale coverImage images")
        .lean()
        .exec(),
    ]);

    const base = (settings?.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
    xml += `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

    // 1. Homepage & Platform Brand Images
    xml += `  <url>\n`;
    xml += `    <loc>${xmlEscape(base)}/</loc>\n`;
    xml += `    <image:image>\n`;
    xml += `      <image:loc>${xmlEscape(base)}/logo-512x512.png</image:loc>\n`;
    xml += `      <image:title>GaavConnect Official Logo — All-India Local Business Discovery</image:title>\n`;
    xml += `      <image:caption>Official brand logo of GaavConnect (गाव कनेक्ट), connecting verified businesses, shops, and services across India</image:caption>\n`;
    xml += `      <image:geo_location>India</image:geo_location>\n`;
    xml += `      <image:license>${xmlEscape(base)}/terms</image:license>\n`;
    xml += `    </image:image>\n`;
    xml += `    <image:image>\n`;
    xml += `      <image:loc>${xmlEscape(base)}/apple-touch-icon.png</image:loc>\n`;
    xml += `      <image:title>GaavConnect App Icon</image:title>\n`;
    xml += `      <image:caption>GaavConnect local discovery icon</image:caption>\n`;
    xml += `      <image:geo_location>India</image:geo_location>\n`;
    xml += `    </image:image>\n`;

    // Featured business cover images rendered directly on homepage
    const featuredBiz = businesses.filter((b) => b.category && b.location && b.coverImage?.url).slice(0, 8);
    for (const fb of featuredBiz) {
      const locName = fb.location?.name || fb.address?.city || "India";
      const stateName = fb.address?.state || fb.location?.address?.state || "";
      const geo = [locName, stateName, "India"].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
      xml += `    <image:image>\n`;
      xml += `      <image:loc>${xmlEscape(toDomainImageUrl(fb.coverImage.url, base))}</image:loc>\n`;
      xml += `      <image:title>${xmlEscape(fb.name + " — Verified Local Business in " + locName)}</image:title>\n`;
      xml += `      <image:caption>${xmlEscape(cleanCaption(fb.coverImage.alt, fb.name + " on GaavConnect Local Platform"))}</image:caption>\n`;
      xml += `      <image:geo_location>${xmlEscape(geo)}</image:geo_location>\n`;
      xml += `      <image:license>${xmlEscape(base)}/terms</image:license>\n`;
      xml += `    </image:image>\n`;
    }
    xml += `  </url>\n`;

    // 2. Verified Businesses (Cover, Logo & Gallery)
    for (const b of businesses) {
      if (!b.category || !b.location) continue;
      const bUrl = `${base}/businesses/${b.slug}`;
      const locName = b.location?.name || b.address?.city || "India";
      const districtName = b.address?.district || b.location?.address?.district || "";
      const stateName = b.address?.state || b.location?.address?.state || "";
      const catName = b.category?.name || "Local Services";
      const geo = [locName, districtName, stateName, "India"].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
      const regionPhrase = [locName, districtName].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");

      const photos = [];
      if (b.coverImage?.url) {
        photos.push({
          url: b.coverImage.url,
          title: `${b.name} - Storefront & Premises in ${locName}`,
          caption: `${b.name} (${b.tagline || catName}) in ${regionPhrase} — Verified on GaavConnect`,
          geo,
        });
      }
      if (b.logo?.url && (!b.coverImage?.url || b.logo.url !== b.coverImage.url)) {
        photos.push({
          url: b.logo.url,
          title: `${b.name} - Official Verified Brand Logo`,
          caption: `${b.name} verified business logo in ${regionPhrase}`,
          geo,
        });
      }
      if (Array.isArray(b.images)) {
        b.images.forEach((img, idx) => {
          if (img?.url && !photos.some((p) => p.url === img.url)) {
            photos.push({
              url: img.url,
              title: `${b.name} - Photo ${idx + 1} in ${locName}`,
              caption: cleanCaption(img.alt, `${b.name} products, services & facility in ${regionPhrase}`),
              geo,
            });
          }
        });
      }

      if (photos.length > 0) {
        xml += `  <url>\n`;
        xml += `    <loc>${xmlEscape(bUrl)}</loc>\n`;
        for (const p of photos) {
          xml += `    <image:image>\n`;
          xml += `      <image:loc>${xmlEscape(toDomainImageUrl(p.url, base))}</image:loc>\n`;
          xml += `      <image:title>${xmlEscape(p.title)}</image:title>\n`;
          xml += `      <image:caption>${xmlEscape(p.caption)}</image:caption>\n`;
          xml += `      <image:geo_location>${xmlEscape(p.geo)}</image:geo_location>\n`;
          xml += `      <image:license>${xmlEscape(base)}/terms</image:license>\n`;
          xml += `    </image:image>\n`;
        }
        xml += `  </url>\n`;
      }
    }

    // 3. Locations
    for (const loc of locations) {
      if (!loc.coverImage?.url) continue;
      const lUrl = `${base}/locations/${loc.slug}`;
      const stateName = loc.address?.state || "";
      const geo = [loc.name, stateName, "India"].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
      xml += `  <url>\n`;
      xml += `    <loc>${xmlEscape(lUrl)}</loc>\n`;
      xml += `    <image:image>\n`;
      xml += `      <image:loc>${xmlEscape(toDomainImageUrl(loc.coverImage.url, base))}</image:loc>\n`;
      xml += `      <image:title>${xmlEscape(loc.name + " Directory — Verified Businesses & Places")}</image:title>\n`;
      xml += `      <image:caption>${xmlEscape(loc.description || `Explore verified shops, dhabas, stays, and services in ${loc.name}`)}</image:caption>\n`;
      xml += `      <image:geo_location>${xmlEscape(geo)}</image:geo_location>\n`;
      xml += `    </image:image>\n`;
      xml += `  </url>\n`;
    }

    // 4. Places & Attractions
    for (const pl of places) {
      if (!pl.coverImage?.url) continue;
      const plUrl = `${base}/places/${pl.slug}`;
      const locName = pl.location?.name || "India";
      xml += `  <url>\n`;
      xml += `    <loc>${xmlEscape(plUrl)}</loc>\n`;
      xml += `    <image:image>\n`;
      xml += `      <image:loc>${xmlEscape(toDomainImageUrl(pl.coverImage.url, base))}</image:loc>\n`;
      xml += `      <image:title>${xmlEscape(pl.title + " — " + locName)}</image:title>\n`;
      xml += `      <image:caption>${xmlEscape(pl.summary || `${pl.title} destination and local highlight in ${locName}`)}</image:caption>\n`;
      xml += `      <image:geo_location>${xmlEscape(locName + ", India")}</image:geo_location>\n`;
      xml += `    </image:image>\n`;
      xml += `  </url>\n`;
    }

    // 5. Guides
    for (const g of guides) {
      if (!g.coverImage?.url) continue;
      const gUrl = `${base}/guides/${g.slug}`;
      xml += `  <url>\n`;
      xml += `    <loc>${xmlEscape(gUrl)}</loc>\n`;
      xml += `    <image:image>\n`;
      xml += `      <image:loc>${xmlEscape(toDomainImageUrl(g.coverImage.url, base))}</image:loc>\n`;
      xml += `      <image:title>${xmlEscape(g.title + " | Local Guide")}</image:title>\n`;
      xml += `      <image:caption>${xmlEscape(g.summary || `GaavConnect local business discovery guide: ${g.title}`)}</image:caption>\n`;
      xml += `      <image:geo_location>India</image:geo_location>\n`;
      xml += `    </image:image>\n`;
      xml += `  </url>\n`;
    }

    // 6. Categories
    for (const c of categories) {
      const cImg = c.coverImage?.url || c.icon?.url;
      if (!cImg || !/^https?:\/\//i.test(cImg)) continue;
      const cUrl = `${base}/categories/${c.slug}`;
      xml += `  <url>\n`;
      xml += `    <loc>${xmlEscape(cUrl)}</loc>\n`;
      xml += `    <image:image>\n`;
      xml += `      <image:loc>${xmlEscape(toDomainImageUrl(cImg, base))}</image:loc>\n`;
      xml += `      <image:title>${xmlEscape(c.name + " Across India | GaavConnect")}</image:title>\n`;
      xml += `      <image:caption>${xmlEscape(c.description || `Browse verified ${c.name} businesses across cities and towns in India`)}</image:caption>\n`;
      xml += `      <image:geo_location>India</image:geo_location>\n`;
      xml += `    </image:image>\n`;
      xml += `  </url>\n`;
    }

    // 7. Real Estate Hub + Individual Properties
    const hubCoverProps = properties.filter((p) => p.coverImage?.url && /^https?:\/\//i.test(p.coverImage.url));
    if (hubCoverProps.length > 0) {
      xml += `  <url>\n`;
      xml += `    <loc>${xmlEscape(base)}/categories/real-estate-property</loc>\n`;
      for (const p of hubCoverProps) {
        xml += `    <image:image>\n`;
        xml += `      <image:loc>${xmlEscape(toDomainImageUrl(p.coverImage.url, base))}</image:loc>\n`;
        xml += `      <image:title>${xmlEscape(`${p.title} — Igatpuri & Vaitarna Land for Sale`)}</image:title>\n`;
        xml += `      <image:caption>${xmlEscape(cleanCaption(p.coverImage.alt, `${p.title} (${p.landForSale}, ${p.expectedPrice}) at ${p.locationText}`))}</image:caption>\n`;
        xml += `      <image:geo_location>${xmlEscape(`${p.locationText}, Maharashtra, India`)}</image:geo_location>\n`;
        xml += `    </image:image>\n`;
      }
      xml += `  </url>\n`;
    }

    for (const p of properties) {
      const pImages = [
        p.coverImage,
        ...(Array.isArray(p.images) ? p.images : []),
      ].filter((img) => img?.url && /^https?:\/\//i.test(img.url));
      if (pImages.length === 0) continue;
      const pUrl = `${base}/properties/${p.slug}`;
      xml += `  <url>\n`;
      xml += `    <loc>${xmlEscape(pUrl)}</loc>\n`;
      for (const img of pImages) {
        xml += `    <image:image>\n`;
        xml += `      <image:loc>${xmlEscape(toDomainImageUrl(img.url, base))}</image:loc>\n`;
        xml += `      <image:title>${xmlEscape(`${p.title} — ${p.landForSale} in ${p.locationText}`)}</image:title>\n`;
        xml += `      <image:caption>${xmlEscape(cleanCaption(img.alt, `${p.title} (${p.expectedPrice}) at ${p.locationText}`))}</image:caption>\n`;
        xml += `      <image:geo_location>${xmlEscape(`${p.locationText}, Maharashtra, India`)}</image:geo_location>\n`;
        xml += `    </image:image>\n`;
      }
      xml += `  </url>\n`;
    }

    xml += `</urlset>\n`;

    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("[SITEMAP-IMAGES ERROR]", error.message);
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`,
      {
        status: 500,
        headers: { "Content-Type": "application/xml; charset=utf-8" },
      }
    );
  }
}
