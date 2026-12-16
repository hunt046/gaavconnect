import Lead from "@/models/Lead";
import { runDbProspectsAdapter } from "./db-prospects-adapter";

export async function runFreePublicDiscovery({
  targetCity = "Nashik",
  maxResults = 15,
  minScore = 0,
}) {
  const dbLeads = await runDbProspectsAdapter({ targetCity, maxResults });
  const filtered = dbLeads.filter((l) => l.leadScore >= minScore);

  const urls = filtered.map((l) => l.sourceUrl).filter(Boolean);
  const existingDocs = urls.length
    ? await Lead.find({ sourceUrl: { $in: urls } }).select("sourceUrl").lean()
    : [];
  const existingSet = new Set(existingDocs.map((d) => d.sourceUrl));

  let duplicateCount = 0;
  const previewLeads = filtered.map((l) => {
    const isDuplicate = existingSet.has(l.sourceUrl);
    if (isDuplicate) duplicateCount += 1;
    return { ...l, isDuplicate };
  });

  return {
    previewLeads,
    sourcesChecked: ["GaavConnect Directory (Businesses Without Website)"],
    failedSources: [],
    leadsDiscovered: previewLeads.length,
    duplicateRecords: duplicateCount,
  };
}
