import Lead from "@/models/Lead";
import ResearchSource from "@/models/ResearchSource";
import { runRssDiscoveryAdapter } from "./rss-adapter";

export async function runFreePublicDiscovery({
  targetCity = "Nashik",
  targetState = "Maharashtra",
  selectedServices = [],
  searchKeywords = [],
  maxResults = 15,
  minScore = 0,
}) {
  const customRss = await ResearchSource.find({
    enabled: true,
    category: "RSS Feed",
    baseUrl: { $ne: "" },
  }).lean();

  const customFeeds = customRss.map((s) => ({ name: s.name, url: s.baseUrl }));

  const rssResult = await runRssDiscoveryAdapter({
    targetCity,
    targetState,
    selectedServices,
    searchKeywords,
    customFeeds,
    maxResults,
  });

  const filtered = rssResult.leads.filter((l) => l.leadScore >= minScore);

  // Deterministic duplicate check against existing Leads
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
    sourcesChecked: rssResult.sourcesChecked,
    failedSources: rssResult.failedSources,
    leadsDiscovered: previewLeads.length,
    duplicateRecords: duplicateCount,
  };
}
