import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function backfillDatabase(uri, label) {
  console.log(`\n========================================`);
  console.log(`[${label}] Connecting to: ${uri.replace(/\/\/.*@/, "//<credentials>@")}`);
  console.log(`========================================`);

  const conn = await mongoose.createConnection(uri, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 10000,
  }).asPromise();

  const eventsCol = conn.collection("analyticsevents");
  const contentCol = conn.collection("contentitems");
  const locationsCol = conn.collection("locations");

  // 1. Aggregate ContentItem views (Places & Guides)
  const contentViewsAgg = await eventsCol.aggregate([
    {
      $match: {
        $or: [
          { pageType: { $in: ["place", "guide"] } },
          { eventType: { $in: ["place_view", "guide_view"] } },
          { pagePath: { $regex: "^/(places|guides)/" } },
        ],
      },
    },
    {
      $project: {
        slug: {
          $cond: [
            { $and: [{ $ne: ["$entitySlug", ""] }, { $ne: ["$entitySlug", null] }] },
            "$entitySlug",
            {
              $arrayElemAt: [
                { $split: [{ $arrayElemAt: [{ $split: ["$pagePath", "?"] }, 0] }, "/"] },
                2,
              ],
            },
          ],
        },
        kind: {
          $cond: [
            {
              $or: [
                { $eq: ["$pageType", "place"] },
                { $eq: ["$eventType", "place_view"] },
                { $regexMatch: { input: "$pagePath", regex: "^/places/" } },
              ],
            },
            "place",
            "guide",
          ],
        },
      },
    },
    {
      $group: {
        _id: { kind: "$kind", slug: "$slug" },
        count: { $sum: 1 },
      },
    },
  ]).toArray();

  console.log(`[${label}] Found ${contentViewsAgg.length} place/guide slugs with historical views.`);

  let updatedContent = 0;
  for (const item of contentViewsAgg) {
    const { kind, slug } = item._id || {};
    if (!slug) continue;
    const cleanSlug = slug.split(/[?#]/)[0].toLowerCase().trim();
    const count = item.count || 0;

    const res = await contentCol.updateOne(
      { kind, slug: cleanSlug },
      {
        $set: {
          "metrics.lifetimeViews": count,
        },
      }
    );
    if (res.matchedCount > 0) {
      updatedContent++;
      console.log(`  ✓ [${kind.toUpperCase()}] ${cleanSlug}: ${count} lifetime views recorded.`);
    }
  }

  // Ensure all other content items have metrics initialized to 0 if not set
  await contentCol.updateMany(
    { "metrics.lifetimeViews": { $exists: false } },
    { $set: { "metrics.lifetimeViews": 0, "metrics.baselineViewsOffset": 0 } }
  );

  // 2. Aggregate Location views
  const locationViewsAgg = await eventsCol.aggregate([
    {
      $match: {
        $or: [
          { pageType: "location" },
          { eventType: "location_view" },
          { pagePath: { $regex: "^/locations/" } },
        ],
      },
    },
    {
      $project: {
        slug: {
          $cond: [
            { $and: [{ $ne: ["$entitySlug", ""] }, { $ne: ["$entitySlug", null] }] },
            "$entitySlug",
            {
              $arrayElemAt: [
                { $split: [{ $arrayElemAt: [{ $split: ["$pagePath", "?"] }, 0] }, "/"] },
                2,
              ],
            },
          ],
        },
      },
    },
    {
      $group: {
        _id: "$slug",
        count: { $sum: 1 },
      },
    },
  ]).toArray();

  console.log(`[${label}] Found ${locationViewsAgg.length} location slugs with historical views.`);

  let updatedLocations = 0;
  for (const item of locationViewsAgg) {
    const slug = item._id;
    if (!slug) continue;
    const cleanSlug = slug.split(/[?#]/)[0].toLowerCase().trim();
    const count = item.count || 0;

    const res = await locationsCol.updateOne(
      { slug: cleanSlug },
      {
        $set: {
          "metrics.lifetimeViews": count,
        },
      }
    );
    if (res.matchedCount > 0) {
      updatedLocations++;
      console.log(`  ✓ [LOCATION] ${cleanSlug}: ${count} lifetime views recorded.`);
    }
  }

  // Ensure all other locations have metrics initialized to 0 if not set
  await locationsCol.updateMany(
    { "metrics.lifetimeViews": { $exists: false } },
    { $set: { "metrics.lifetimeViews": 0, "metrics.baselineViewsOffset": 0 } }
  );

  console.log(`[${label}] Done! Content items updated: ${updatedContent}, Locations updated: ${updatedLocations}`);
  await conn.close();
}

async function run() {
  const devUri = process.env.MONGODB_URI;
  if (!devUri) {
    console.error("Missing MONGODB_URI in environment.");
    process.exit(1);
  }

  const prodUri = devUri.includes("/SEO-Om-dev")
    ? devUri.replace("/SEO-Om-dev", "/SEO-Om")
    : devUri;

  // 1. Dev DB
  await backfillDatabase(devUri, "DEVELOPMENT (SEO-Om-dev)");

  // 2. Prod DB
  if (prodUri !== devUri) {
    await backfillDatabase(prodUri, "PRODUCTION (SEO-Om)");
  }

  console.log("\nHistorical lifetime views backfill complete for all databases!");
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Backfill failed:", err);
    process.exit(1);
  });
