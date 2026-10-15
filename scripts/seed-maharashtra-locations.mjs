import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const LOCATIONS = [
  {
    name: "Pune",
    marathiName: "पुणे",
    slug: "pune",
    type: "city",
    address: {
      district: "Pune",
      state: "Maharashtra",
      country: "India",
    },
    description: "Explore verified businesses, suppliers, agro-tech hubs, transport services, and local connections across Pune and Maharashtra on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 18.5204,
      longitude: 73.8567,
    },
    sortOrder: 5,
    status: "active",
  },
  {
    name: "Mumbai",
    marathiName: "मुंबई",
    slug: "mumbai",
    type: "city",
    address: {
      district: "Mumbai City",
      state: "Maharashtra",
      country: "India",
    },
    description: "Discover verified suppliers, wholesale trade partners, logistics, and rural Maharashtra business connections in Mumbai on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 19.076,
      longitude: 72.8777,
    },
    sortOrder: 6,
    status: "active",
  },
  {
    name: "Thane",
    marathiName: "ठाणे",
    slug: "thane",
    type: "city",
    address: {
      district: "Thane",
      state: "Maharashtra",
      country: "India",
    },
    description: "Connect with verified local businesses, industrial units, transport services, and highway transit hubs across Thane on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 19.2183,
      longitude: 72.9781,
    },
    sortOrder: 7,
    status: "active",
  },
  {
    name: "Shirdi",
    marathiName: "शिर्डी",
    slug: "shirdi",
    type: "town",
    address: {
      district: "Ahmednagar",
      state: "Maharashtra",
      country: "India",
    },
    description: "Find verified hotels, restaurants, travel services, farmstays, and local shops in Shirdi, Rahata, and Ahmednagar district on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 19.7667,
      longitude: 74.4762,
    },
    sortOrder: 8,
    status: "active",
  },
  {
    name: "Sinnar",
    marathiName: "सिन्नर",
    slug: "sinnar",
    type: "town",
    address: {
      district: "Nashik",
      state: "Maharashtra",
      country: "India",
    },
    description: "Connect with Sinnar MIDC industrial manufacturers, engineering units, agriculture suppliers, and local services in Sinnar on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 19.85,
      longitude: 74.0,
    },
    sortOrder: 9,
    status: "active",
  },
  {
    name: "Chhatrapati Sambhajinagar",
    marathiName: "छत्रपती संभाजीनगर",
    slug: "chhatrapati-sambhajinagar",
    type: "city",
    address: {
      district: "Chhatrapati Sambhajinagar",
      state: "Maharashtra",
      country: "India",
    },
    description: "Discover verified businesses, tourism operators, manufacturing units, and agro services across Chhatrapati Sambhajinagar (Aurangabad) on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 19.8762,
      longitude: 75.3433,
    },
    sortOrder: 10,
    status: "active",
  },
  {
    name: "Kalyan",
    marathiName: "कल्याण",
    slug: "kalyan",
    type: "city",
    address: {
      district: "Thane",
      state: "Maharashtra",
      country: "India",
    },
    description: "Explore verified businesses, retail shops, and transport connections in Kalyan-Dombivli on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 19.2403,
      longitude: 73.1305,
    },
    sortOrder: 11,
    status: "active",
  },
  {
    name: "Navi Mumbai",
    marathiName: "नवी मुंबई",
    slug: "navi-mumbai",
    type: "city",
    address: {
      district: "Thane",
      state: "Maharashtra",
      country: "India",
    },
    description: "Discover wholesale APMC traders, supply chain partners, logistics, and verified businesses in Navi Mumbai on GaavConnect (गाव कनेक्ट).",
    coordinates: {
      latitude: 19.033,
      longitude: 73.0297,
    },
    sortOrder: 12,
    status: "active",
  },
];

async function seedDatabase(uri, label) {
  console.log(`\n--- Seeding locations for ${label} ---`);
  const conn = await mongoose.createConnection(uri).asPromise();
  const db = conn.db;
  const col = db.collection("locations");

  for (const loc of LOCATIONS) {
    const res = await col.updateOne(
      { slug: loc.slug },
      {
        $set: {
          name: loc.name,
          marathiName: loc.marathiName,
          slug: loc.slug,
          type: loc.type,
          address: loc.address,
          description: loc.description,
          coordinates: loc.coordinates,
          sortOrder: loc.sortOrder,
          status: loc.status,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
    console.log(`✓ ${loc.name} (${loc.slug}) upserted`);
  }

  const all = await col.find({}, { projection: { name: 1, slug: 1, status: 1 } }).toArray();
  console.log(`Total locations in ${label}: ${all.length}`);
  await conn.close();
}

async function run() {
  const devUri = process.env.MONGODB_URI;
  if (devUri) {
    await seedDatabase(devUri, "DEV (SEO-Om-dev)");
  }

  const prodUri = devUri ? devUri.replace("/SEO-Om-dev?", "/SEO-Om?") : null;
  if (prodUri && prodUri !== devUri) {
    try {
      await seedDatabase(prodUri, "PROD (SEO-Om)");
    } catch (err) {
      console.warn("Could not connect directly to PROD URI:", err.message);
    }
  }

  console.log("\nAll strategic Maharashtra locations seeded successfully!");
  process.exit(0);
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
