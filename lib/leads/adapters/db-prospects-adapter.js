import Business from "@/models/Business";
import { computeLeadScore } from "../intelligence";

export async function runDbProspectsAdapter({
  targetCity = "Nashik",
  maxResults = 15,
}) {
  const filter = {
    $or: [{ website: { $exists: false } }, { website: "" }, { website: null }],
    phone: { $nin: ["", null] },
  };

  if (targetCity && targetCity.toLowerCase() !== "all") {
    filter["address.city"] = new RegExp(targetCity, "i");
  }

  const businesses = await Business.find(filter)
    .sort({ createdAt: -1 })
    .limit(maxResults)
    .lean();

  return businesses.map((b) => {
    const city = b.address?.city || targetCity || "Nashik";
    const scoring = computeLeadScore({
      requirementDescription: `${b.name} (${b.category?.name || "Local Business"}) has no website listed`,
      requiredService: "Website Development",
      city,
      phone: b.phone,
      email: b.email || "",
      sourceUrl: `https://www.gaavconnect.in/businesses/${b.slug}`,
    });

    return {
      personName: "",
      businessName: b.name,
      businessCategory: b.category?.name || "",
      phone: b.phone || "",
      email: b.email || "",
      city,
      state: b.address?.state || "Maharashtra",
      country: "India",
      requiredService: "Website Development",
      requirementDescription: `${b.name} is listed on GaavConnect without a website. Pitch custom Next.js website + Google SEO.`,
      originalPostTitle: `${b.name} — No Website Listed`,
      buyingIntentEvidence: "",
      intentType: "Potential Prospect",
      sourcePlatform: "GaavConnect Directory (No Website)",
      sourceUrl: `https://www.gaavconnect.in/businesses/${b.slug}`,
      leadScore: scoring.leadScore,
      leadQuality: scoring.leadQuality,
      dataConfidenceScore: scoring.dataConfidenceScore,
      scoringReasons: scoring.scoringReasons,
    };
  });
}
