import { notFound } from "next/navigation";
import PublicDetail from "@/components/public-detail";
import StructuredData from "@/components/structured-data";
import { buildEntityMetadata, getEntityStructuredData } from "@/lib/seo/public-metadata";
import { connectDB } from "@/lib/db";
import Location from "@/models/Location";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return buildEntityMetadata({ type: "location", slug, path: "locations" });
}

export default async function PublicEntityPage({ params }) {
  const { slug } = await params;
  
  let loc = null;
  try {
    await connectDB();
    loc = await Location.findOne({ slug, status: "active" }).select("_id").lean().exec();
  } catch (err) {
    console.error("[LOCATION SSR CHECK]", err.message);
  }

  if (!loc) {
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
