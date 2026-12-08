import mongoose from "mongoose";
import dotenv from "dotenv";
import Property from "../models/Property.js";

dotenv.config({ path: ".env.local" });

const INITIAL_PROPERTIES = [
  {
    title: "Land for Sale – Vaitarna (4 Acres Dam-Front View)",
    slug: "land-for-sale-vaitarna-4-acres-dam-front",
    tagline: "4 Acres Dam-Front Scenic Parcel out of 12 Acres Total Holding • Vaitarna, Nashik",
    description:
      "Prime dam-front land available for sale in the scenic Vaitarna belt of Igatpuri Taluka, Nashik District. Out of a total 12-acre clean holding, 4 acres are immediately available for purchase.\n\nOffering an uninterrupted, breathtaking Vaitarna Dam-front view and peaceful Sahyadri backdrop, this parcel is ideal for a private luxury farmhouse estate, boutique waterfront villa project, or eco-tourism resort investment. Located approximately 17 km from Ghoti Highway (NH-160 / Samruddhi corridor), ensuring peaceful privacy alongside easy highway connectivity.\n\nPricing is ₹45 Lakh per Acre and is open to genuine negotiation. Direct landowner connect with complete 7/12 Satbara title verification support through GaavConnect Advisory Desk (+91 9373545169).",
    microMarket: "vaitarna",
    propertyType: "lake_touch",
    locationText: "Vaitarna, Nashik District",
    village: "Vaitarna",
    taluka: "Igatpuri",
    district: "Nashik District",
    totalLand: "12 Acres",
    landForSale: "4 Acres",
    expectedPrice: "₹45 Lakh per Acre",
    priceNumericLakhs: 45,
    negotiationStatus: "open",
    negotiationLabel: "Open to Negotiation",
    specialFeature: "Beautiful Dam-Front View",
    connectivity: "Approximately 17 km from Ghoti Highway",
    legalStatus: "Clear 7/12 Satbara Title Verification Support",
    roadAccess: "Approach road connectivity (approx. 17 km from Ghoti Highway)",
    waterElectricity: "Dam-front water scenery & utility support nearby",
    highlights: [
      "Beautiful uninterrupted Dam-Front View in Vaitarna",
      "4 Acres available for sale out of 12 Acres total holding",
      "Expected price ₹45 Lakh per Acre — Open to Negotiation",
      "Approximately 17 km from Ghoti Highway (Mumbai-Nashik corridor)",
      "Ideal for Luxury Farmhouse, Lake-View Villa, or Boutique Resort",
      "Direct inquiry & 7/12 Satbara verification support via GaavConnect",
    ],
    googleMapsUrl: "",
    coordinates: {
      latitude: null,
      longitude: null,
    },
    coverImage: null,
    images: [],
    videos: [],
    contactPhone: "9373545169",
    contactWhatsapp: "919373545169",
    status: "published",
    isFeatured: true,
    priority: 100,
    seo: {
      title: "4 Acres Dam-Front Land for Sale in Vaitarna, Nashik | ₹45 Lakh/Acre",
      description:
        "4 Acres out of 12 Acres available for sale in Vaitarna, Nashik District with beautiful Dam-Front View. ₹45 Lakh/Acre (Open to Negotiation), ~17 km from Ghoti Highway. Call 9373545169.",
      noIndex: false,
    },
  },
];

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in .env.local");
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log("[SEED PROPERTIES] Connected to MongoDB");

  for (const item of INITIAL_PROPERTIES) {
    const existing = await Property.findOne({ slug: item.slug });
    if (existing) {
      console.log(`[SEED PROPERTIES] Property already exists: ${item.slug} (skipping overwrite so user edits stay intact)`);
    } else {
      await Property.create(item);
      console.log(`[SEED PROPERTIES] Inserted property: ${item.slug}`);
    }
  }

  await mongoose.disconnect();
  console.log("[SEED PROPERTIES] Done");
}

run().catch((err) => {
  console.error("[SEED PROPERTIES ERROR]", err);
  process.exit(1);
});
