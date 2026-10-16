import mongoose from "mongoose";
import dotenv from "dotenv";
import { TOWN_GUIDES } from "../lib/data/town-guides.js";

dotenv.config({ path: ".env.local" });

const CREATOR_ID = "6ac8771980657e353d95ca16";

// Landmark cover images are managed dynamically via Admin Panel (/admin/places)
async function seedLandmarks() {
  const devUri = process.env.MONGODB_URI;
  if (!devUri) {
    console.error("MONGODB_URI is not set!");
    process.exit(1);
  }
  const prodUri = devUri.replace("SEO-Om-dev", "SEO-Om");

  for (const [envName, uri] of [["DEV", devUri], ["PROD", prodUri]]) {
    console.log(`\n========================================`);
    console.log(`SEEDING LANDMARKS INTO [${envName}] DB...`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    const ContentItem = conn.model("ContentItem", new mongoose.Schema({}, { strict: false }), "contentitems");
    const Location = conn.model("Location", new mongoose.Schema({ slug: String, name: String }, { strict: false }), "locations");

    const locations = await Location.find().lean();
    const locMap = {};
    locations.forEach((l) => { locMap[l.slug] = l._id; });

    let count = 0;
    for (const [townSlug, guide] of Object.entries(TOWN_GUIDES)) {
      if (!Array.isArray(guide.landmarks)) continue;

      const locId = locMap[townSlug] || null;
      const townName = townSlug.charAt(0).toUpperCase() + townSlug.slice(1).replace(/-/g, " ");

      for (const lm of guide.landmarks) {
        const doc = {
          kind: "place",
          title: lm.title,
          slug: lm.slug,
          summary: lm.desc,
          body: `# ${lm.title} — Visitor & Travel Guide

${lm.desc}

---

## Quick Landmark Snapshot
- **Location:** ${lm.title}, ${guide.taluka || townName}
- **Region / District:** ${guide.taluka || townName}
- **Category:** ${lm.tag}
- **Best Season to Visit:** ${guide.bestSeason || "October to March"}
- **Transit Corridors:** ${guide.transit || "Highway and Rail Corridors"}
- **Verified Listing:** Curated Destination on GaavConnect

---

## Why Visit ${lm.title}
${lm.desc}

As an essential cultural, historical, and commercial highlight of **${townName}**, this destination connects visitors with authentic Maharashtrian heritage and scenic beauty.

### Key Highlights
1. **Scenic & Cultural Prominence:** A signature destination representing the regional identity of ${townName}.
2. **Effortless Regional Access:** Positioned near vital transit highways and local transport networks.
3. **Local Commerce & Food:** Surrounded by verified local eateries, dhabas, tea stalls, and essential service merchants listed on GaavConnect.

---

## Step-by-Step Directions & Travel Advice
- **By Road:** Follow major arterial highways connecting ${townName} with surrounding districts.
- **Local Services:** Explore direct contacts for nearby accommodations, garages, medical clinics, and retail stores directly on GaavConnect with zero middleman fees.

---

## Frequently Asked Questions
### Is ${lm.title} open to visitors throughout the year?
Yes, ${lm.title} welcomes visitors year-round. Autumn and winter (October to March) offer the most pleasant daytime climate for outdoor walking and sightseeing.

### How do I find verified local services near ${lm.title}?
You can browse verified local businesses, restaurants, hotels, and auto mechanics near ${townName} directly on GaavConnect.
`,
          status: "published",
          location: locId,
          seo: {
            title: `${lm.title} | ${townName} Landmark & Travel Guide`,
            description: lm.desc,
            noIndex: false,
            canonicalUrl: `https://www.gaavconnect.in/places/${lm.slug}`,
          },
          publishedAt: new Date(),
          updatedBy: new mongoose.Types.ObjectId(CREATOR_ID),
          updatedAt: new Date(),
        };

        const res = await ContentItem.updateOne(
          { kind: "place", slug: lm.slug },
          {
            $set: doc,
            $setOnInsert: {
              createdAt: new Date(),
              createdBy: new mongoose.Types.ObjectId(CREATOR_ID),
              coverImage: { url: "", publicId: "", alt: lm.title },
            },
          },
          { upsert: true }
        );

        count++;
        console.log(`✔ [${envName}] ${lm.title} (${lm.slug}) -> ${res.upsertedCount > 0 ? "INSERTED" : "UPDATED"}`);
      }
    }

    console.log(`\n🎉 Processed ${count} landmarks in ${envName}!`);
    await conn.close();
  }
}

seedLandmarks().catch((err) => {
  console.error("Error seeding landmarks:", err);
  process.exit(1);
});
