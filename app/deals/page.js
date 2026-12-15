import Link from "next/link";
import { connectDB } from "@/lib/db";
import AffiliateProduct from "@/models/AffiliateProduct";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import StructuredData from "@/components/structured-data";
import { SponsoredProductCard } from "@/components/sponsored-product-card";
import { getGlobalSeoSettings } from "@/lib/seo/public-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/deals`;
  const logoUrl = `${siteUrl}/logo-512x512.png`;

  const title = "Best Amazon India Deals 2026: Grooming, Sneakers & Office Essentials | GaavConnect";
  const description =
    "Curated daily Amazon.in deals with up to 60% OFF on men's grooming, trimmers, sneakers, skincare, printers, and office essentials. Verified prices & direct Amazon links.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "best amazon india deals today",
      "mens grooming deals india",
      "philips trimmer offer amazon",
      "puma sneakers discount india",
      "skincare deals india",
      "office printer laminator deals",
      "gaavconnect deals",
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
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "GaavConnect",
      url: canonical,
      locale: "en_IN",
      images: [{ url: logoUrl, width: 512, height: 512, alt: "GaavConnect Deals" }],
    },
  };
}

export default async function DealsPage() {
  const settings = await getGlobalSeoSettings();
  const siteUrl = (settings.siteUrl || "https://www.gaavconnect.in").replace(/\/$/, "");
  const canonical = `${siteUrl}/deals`;

  await connectDB();
  const rawProducts = await AffiliateProduct.find({ status: "active" })
    .sort({ priority: -1, createdAt: -1 })
    .limit(60)
    .lean();

  const products = JSON.parse(JSON.stringify(rawProducts));

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: "Best Amazon India Deals 2026 | GaavConnect",
        description:
          "Curated Amazon.in deals on grooming, footwear, skincare, and office essentials.",
        inLanguage: "en-IN",
      },
      {
        "@type": "ItemList",
        name: "Featured Amazon India Deals",
        numberOfItems: products.length,
        itemListElement: products.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Product",
            name: p.title,
            description: p.tagline || p.title,
            ...(p.image?.url ? { image: p.image.url } : {}),
            offers: {
              "@type": "Offer",
              priceCurrency: "INR",
              price: String(p.price),
              availability: "https://schema.org/InStock",
              url: p.affiliateUrl,
            },
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Deals", item: canonical },
        ],
      },
    ],
  };

  return (
    <div className="site-shell min-h-screen flex flex-col bg-[#f8fafc]">
      <PublicNavbar activePath="/deals" />
      <StructuredData data={structuredData} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-3xl bg-[#07120c] p-6 sm:p-10 text-white shadow-xl">
          <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-950/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#d8ed91]">
            Curated Amazon.in Deals · Updated Live
          </span>
          <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">
            Best Amazon India Deals &amp; Daily Steals (2026)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Handpicked discounts on men&apos;s grooming, sneakers, skincare, and office essentials—updated automatically from our catalog.
          </p>
        </header>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            No active deals right now. Check back soon or{" "}
            <Link href="/tools" className="font-bold text-emerald-700 underline">
              explore free tools
            </Link>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <SponsoredProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
