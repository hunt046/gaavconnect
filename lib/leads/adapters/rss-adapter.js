import { computeLeadScore, isSafeHttpUrl } from "../intelligence";

function buildDefaultFeeds(targetCity, searchKeywords = []) {
  const city = encodeURIComponent(targetCity || "Nashik");
  const kw = encodeURIComponent(
    (searchKeywords.slice(0, 3).join(" OR ") || "website developer OR ecommerce").trim()
  );
  return [
    {
      name: `Google News (${targetCity} Tech/Business)`,
      url: `https://news.google.com/rss/search?q=${city}+(${kw})&hl=en-IN&gl=IN&ceid=IN:en`,
    },
    {
      name: "Google News (India Website/App Requirements)",
      url: `https://news.google.com/rss/search?q=(%22looking+for+website+developer%22+OR+%22need+ecommerce+website%22+OR+%22website+development+company%22)+${city}&hl=en-IN&gl=IN&ceid=IN:en`,
    },
    {
      name: "Hacker News (Jobs/Freelance)",
      url: "https://hnrss.org/whoishiring/jobs",
    },
  ];
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function parseRssEntries(xml) {
  const entries = [];
  const itemRegex = /<(?:item|entry)[\s\S]*?<\/(?:item|entry)>/gi;
  const matches = xml.match(itemRegex) || [];

  for (const block of matches) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch =
      block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i) ||
      block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const descMatch =
      block.match(/<content[^>]*>([\s\S]*?)<\/content>/i) ||
      block.match(/<description[^>]*>([\s\S]*?)<\/description>/i);
    const dateMatch =
      block.match(/<published[^>]*>([\s\S]*?)<\/published>/i) ||
      block.match(/<updated[^>]*>([\s\S]*?)<\/updated>/i) ||
      block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);

    const title = stripHtml(titleMatch?.[1] || "");
    const url = stripHtml(linkMatch?.[1] || "");
    const summary = stripHtml(descMatch?.[1] || "").slice(0, 400);
    const publishedAt = dateMatch?.[1] ? new Date(dateMatch[1].trim()) : null;

    if (title && url && isSafeHttpUrl(url)) {
      entries.push({ title, url, summary, publishedAt });
    }
  }
  return entries;
}

export async function runRssDiscoveryAdapter({
  targetCity = "Nashik",
  targetState = "Maharashtra",
  selectedServices = [],
  searchKeywords = [],
  customFeeds = [],
  maxResults = 15,
}) {
  const feeds =
    customFeeds.length > 0
      ? customFeeds
      : buildDefaultFeeds(targetCity, searchKeywords);
  const leads = [];
  const failedSources = [];
  const sourcesChecked = [];

  const cityLower = targetCity.toLowerCase();
  const intentRegex =
    /\b(looking for|need|require|required|want|hire|hiring|developer|website|app|seo|ecommerce|e-commerce|redesign|software)\b/i;

  for (const feed of feeds) {
    if (!isSafeHttpUrl(feed.url)) {
      failedSources.push({ source: feed.name, reason: "Unsafe URL blocked" });
      continue;
    }
    sourcesChecked.push(feed.name);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(feed.url, {
        headers: { "User-Agent": "GaavConnectLeadBot/1.0 (+https://www.gaavconnect.in)" },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        failedSources.push({ source: feed.name, reason: `HTTP ${res.status}` });
        continue;
      }

      const xml = await res.text();
      const entries = parseRssEntries(xml);

      for (const entry of entries) {
        const hay = `${entry.title} ${entry.summary}`.toLowerCase();
        const matchesIntent = intentRegex.test(hay);
        const matchesCity = hay.includes(cityLower) || feed.name.toLowerCase().includes(cityLower);
        const matchesKw =
          searchKeywords.length === 0 ||
          searchKeywords.some((kw) => hay.includes(kw.toLowerCase()));

        if (!matchesIntent && !matchesCity && !matchesKw) continue;

        const requiredService =
          selectedServices.find((s) => hay.includes(s.toLowerCase().split(" ")[0])) ||
          selectedServices[0] ||
          "Website Development";

        const scoring = computeLeadScore({
          buyingIntentEvidence: matchesIntent ? entry.title : "",
          requirementDescription: entry.summary || entry.title,
          originalPostTitle: entry.title,
          requiredService,
          city: targetCity,
          sourceUrl: entry.url,
          sourcePublishedAt: entry.publishedAt,
        });

        leads.push({
          personName: "",
          businessName: "",
          city: targetCity,
          state: targetState,
          country: "India",
          requiredService,
          requirementDescription: entry.summary || entry.title,
          originalPostTitle: entry.title,
          buyingIntentEvidence: matchesIntent ? entry.title : "",
          intentType: scoring.intentType,
          sourcePlatform: feed.name,
          sourceUrl: entry.url,
          sourcePublishedAt: entry.publishedAt,
          leadScore: scoring.leadScore,
          leadQuality: scoring.leadQuality,
          dataConfidenceScore: scoring.dataConfidenceScore,
          scoringReasons: scoring.scoringReasons,
        });

        if (leads.length >= maxResults) break;
      }
    } catch (err) {
      failedSources.push({
        source: feed.name,
        reason: err?.name === "AbortError" ? "Request timeout" : "Fetch failed",
      });
    }
    if (leads.length >= maxResults) break;
  }

  return { leads, sourcesChecked, failedSources };
}
