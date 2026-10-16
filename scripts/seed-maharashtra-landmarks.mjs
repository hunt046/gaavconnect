import mongoose from "mongoose";
import dotenv from "dotenv";
import { TOWN_GUIDES } from "../lib/data/town-guides.js";

dotenv.config({ path: ".env.local" });

const CREATOR_ID = "6ac8771980657e353d95ca16";

// High-quality curated landmark visuals
const LANDMARK_IMAGES = {
  "gondeshwar-temple-sinnar": "https://images.unsplash.com/photo-1590077428593-a55bb07c4665?auto=format&fit=crop&w=1200&q=80",
  "sinnar-midc-industrial-hub": "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
  "gargoti-mineral-museum-sinnar": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
  "sai-baba-samadhi-mandir-shirdi": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
  "dwarkamai-chavadi-shirdi": "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80",
  "sai-teerth-spiritual-park-shirdi": "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=80",
  "gateway-of-india-marine-drive": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
  "crawford-market-wholesale-bazaar": "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80",
  "sanjay-gandhi-national-park-kanheri": "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80",
  "shaniwar-wada-pune": "https://images.unsplash.com/photo-1600100397608-f010e42e5828?auto=format&fit=crop&w=1200&q=80",
  "sinhagad-fort-pune": "https://images.unsplash.com/photo-1626014303757-65644775be41?auto=format&fit=crop&w=1200&q=80",
  "aga-khan-palace-pune": "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1200&q=80",
  "upvan-lake-yeoor-hills-thane": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
  "yeoor-hills-national-park-thane": "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
  "ghodbunder-commercial-corridor-thane": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
  "durgadi-fort-kalyan": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
  "kalyan-railway-junction": "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80",
  "kala-talao-kalyan": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  "apmc-vashi-wholesale-market": "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1200&q=80",
  "kharghar-central-park-navi-mumbai": "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=1200&q=80",
  "nerul-balaji-temple-navi-mumbai": "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
  "ellora-caves-kailasa-temple": "https://images.unsplash.com/photo-1599827552599-eadf5fb3c75f?auto=format&fit=crop&w=1200&q=80",
  "bibi-ka-maqbara-sambhajinagar": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
  "daulatabad-fort-devgiri": "https://images.unsplash.com/photo-1585123334904-845d60e97b29?auto=format&fit=crop&w=1200&q=80",
};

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
        const imageUrl = LANDMARK_IMAGES[lm.slug] || "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80";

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
          coverImage: {
            url: imageUrl,
            alt: lm.title,
          },
          seo: {
            title: `${lm.title} | ${townName} Landmark & Travel Guide`,
            description: lm.desc,
            noIndex: false,
            canonicalUrl: `https://www.gaavconnect.in/places/${lm.slug}`,
          },
          publishedAt: new Date(),
          createdBy: new mongoose.Types.ObjectId(CREATOR_ID),
          updatedBy: new mongoose.Types.ObjectId(CREATOR_ID),
          updatedAt: new Date(),
        };

        const res = await ContentItem.updateOne(
          { kind: "place", slug: lm.slug },
          {
            $set: doc,
            $setOnInsert: { createdAt: new Date() },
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
