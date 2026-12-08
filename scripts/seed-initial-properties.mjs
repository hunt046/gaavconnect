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
  {
    title: "6 Acres Dam-View Land for Sale – Walvihir, Vaitarna (NA Plotting, Resort & Villas)",
    slug: "dam-view-land-for-sale-walvihir-vaitarna-6-acres",
    tagline:
      "6 Acres Mountain & Vaitarna Dam Water-View Parcel in Walvihir, Igatpuri • Best for NA Plotting, Resort & Gated Villas",
    description:
      "Prime 6 Acres (240 Gunthas) dam-view and mountain-surrounded land parcel available for sale in Walvihir (Upper Vaitarna Dam belt), Taluka Igatpuri, District Nashik.\n\nPositioned at an elevated scenic dam location with direct panoramic views of the dam waters and Sahyadri peaks, this parcel is exceptionally suited for:\n• Collector N.A. (Non-Agricultural) Residential Plotting Layouts\n• Boutique Luxury Resorts, Wellness Retreats & Glamping Destinations\n• Premium Gated Weekend Villa Communities targeting Mumbai, Thane, Pune & Nashik buyers\n\nKey Land & Investment Details:\n• Location: Walvihir (Vaitarna Dam Belt), Taluka Igatpuri, Nashik District\n• Land Area Available: 6 Acres (~240 Gunthas)\n• Asking Price: ₹2,80,000 per Guntha (Negotiable on table)\n• Natural Features: Uninterrupted Dam water view, lush Sahyadri mountain backdrop, and existing water well (विहीर) recorded on 7/12 crop register\n• Connectivity: Accessed via Ghoti–Vaitarna Road corridor with convenient access to Igatpuri & Mumbai-Nashik Highway\n\nDigital 7/12 Satbara extract on record for verification. Schedule a private site walkthrough or request full 7/12 verification details via GaavConnect Real Estate Desk (+91 9373545169).",
    microMarket: "vaitarna",
    propertyType: "resort_land",
    locationText: "Walvihir (Vaitarna Dam Belt), Igatpuri, Nashik District",
    village: "Walvihir",
    taluka: "Igatpuri",
    district: "Nashik District",
    totalLand: "6 Acres (240 Gunthas)",
    landForSale: "6 Acres (240 Gunthas)",
    expectedPrice: "₹2,80,000 / Guntha",
    priceNumericLakhs: 2.8,
    negotiationStatus: "open",
    negotiationLabel: "Negotiable on Table",
    specialFeature: "Dam Water View & Scenic Mountain Surround (NA Plotting / Resort / Villas)",
    connectivity: "Walvihir via Ghoti–Vaitarna Road, Igatpuri Taluka",
    legalStatus: "Digital 7/12 Satbara & Crop Register Verified (Walvihir, Igatpuri)",
    roadAccess: "Ghoti–Vaitarna corridor road access",
    waterElectricity: "Water well (विहीर) recorded on 7/12 Form 12 + Vaitarna Dam catchment zone",
    highlights: [
      "Direct panoramic Dam & Water View surrounded by Sahyadri mountains",
      "6 Acres (240 Gunthas) — Best suited for NA Plotting, Luxury Resort, or Premium Gated Villa Project",
      "Asking price ₹2,80,000 per Guntha — Negotiable on table",
      "Walvihir village in Upper Vaitarna Dam belt, Igatpuri Taluka, Nashik District",
      "Exact Google Maps GPS pin (19.783111, 73.545489) attached for site navigation",
      "Verified digital 7/12 Satbara extract & on-site well (विहीर) entry on record",
    ],
    googleMapsUrl: "https://maps.app.goo.gl/8gmvXXkH4DUwT52Q6?g_st=aw",
    coordinates: {
      latitude: 19.783111,
      longitude: 73.545489,
    },
    coverImage: null,
    images: [],
    videos: [],
    contactPhone: "9373545169",
    contactWhatsapp: "919373545169",
    status: "published",
    isFeatured: true,
    priority: 95,
    seo: {
      title: "6 Acres Dam-View Land for Sale in Walvihir, Vaitarna | NA Plotting & Resort — ₹2.80L/Guntha",
      description:
        "6 Acres scenic Dam-view & mountain land for sale in Walvihir (Vaitarna Dam belt), Igatpuri, Nashik. Best for NA plotting, luxury resort, or premium villa gated community. ₹2,80,000/Guntha (Negotiable on table).",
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
