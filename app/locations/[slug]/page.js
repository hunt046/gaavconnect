import { notFound } from "next/navigation";
import PublicDetail from "@/components/public-detail";
import StructuredData from "@/components/structured-data";
import { buildEntityMetadata, getEntityStructuredData } from "@/lib/seo/public-metadata";
import { connectDB } from "@/lib/db";
import Location from "@/models/Location";
import Business from "@/models/Business";

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return buildEntityMetadata({ type: "location", slug, path: "locations" });
}

export default async function PublicEntityPage({ params }) {
  const { slug } = await params;
  
  let loc = null;
  let hasBusinesses = false;
  try {
    await connectDB();
    loc = await Location.findOne({ slug, status: "active" }).select("_id").lean().exec();
    if (loc) {
      const count = await Business.countDocuments({
        location: loc._id,
        status: "published",
        "seo.noIndex": { $ne: true },
      });
      hasBusinesses = count > 0;
    }
  } catch (err) {
    console.error("[LOCATION SSR CHECK]", err.message);
  }

  // Prevent serving empty under-construction location pages to Googlebot and AdSense
  if (!loc || !hasBusinesses) {
    notFound();
  }

  const structuredData = await getEntityStructuredData({ type: "location", slug });
  return (
    <>
      <StructuredData data={structuredData} />
      <PublicDetail kind="locations" slug={slug} />
    </>
  );
}
