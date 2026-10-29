import mongoose from "mongoose";

const PROD_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om?appName=ecommerce-cluster";
const DEV_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om-dev?appName=ecommerce-cluster";

async function addAnandIndustries(uri, label) {
  console.log(`\n========================================`);
  console.log(`Connecting to ${label}...`);
  const conn = await mongoose.createConnection(uri).asPromise();
  const db = conn.db;

  // 1. Fetch category
  const categoryDoc = await db.collection("categories").findOne({ slug: "home-construction-services" });
  if (!categoryDoc) {
    throw new Error(`Category 'home-construction-services' not found in ${label}`);
  }
  console.log(`[${label}] Found category:`, categoryDoc.name, `(${categoryDoc._id})`);

  // 2. Fetch location
  const locationDoc = await db.collection("locations").findOne({ slug: "ghoti" });
  if (!locationDoc) {
    throw new Error(`Location 'ghoti' not found in ${label}`);
  }
  console.log(`[${label}] Found location:`, locationDoc.name, `(${locationDoc._id})`);

  // 3. Find admin user
  const adminUser = (await db.collection("users").findOne({ role: "admin" })) ||
    (await db.collection("Users").findOne({ role: "admin" })) ||
    { _id: new mongoose.Types.ObjectId("6ac8771980657e353d95ca16") };

  // 4. Setup opening hours: Mon-Sat 08:00-19:00, Sun 08:00-14:00
  const weekdayHours = [{ open: "08:00", close: "19:00" }];
  const sundayHours = [{ open: "08:00", close: "14:00" }];

  const businessData = {
    name: "Anand Industries",
    slug: "anand-industries-ghoti",
    tagline: "Manufacturer of Paver Blocks, Kerb Stones & Chequered Tiles | Providing & Fixing in Ghoti & Igatpuri",
    description: `Anand Industries (आनंद इंडस्ट्रीज) is a trusted manufacturer, direct supplier, and turnkey contractor for high-strength concrete paver blocks, heavy-duty kerb stones, and industrial chequered tiles located at Devale, Ghoti (Gat no. 437, Khairgaon Road, near Santkrupa Ricemill, PIN: 422402).

Founded in 2018 by Piyush Vijay Karnavat (पियुष विजय कर्णावट), Anand Industries delivers complete "Providing and Fixing" paving solutions across Ghoti, Igatpuri taluka, and the wider Nashik district.

Product & Service Specializations:
• Interlocking Paver Blocks: High compressive strength M30/M40 concrete pavers in popular shapes (Zigzag, I-Shape, Hexagonal, Cosmic, Cobblestone, Square) available in 60mm, 80mm, and 100mm thicknesses and custom colors (Grey, Red, Yellow, Terracotta).
• Heavy-Duty Kerb Stones: Roadside kerb stones, divider curbs, garden edge kerbs, and highway border stones manufactured with precision steel moulds.
• Chequered Tiles: Non-skid heavy-duty chequered cement concrete tiles designed for vehicle parking, petrol pumps, residential verandas, and industrial walkways.
• Turnkey Paving Solutions: Complete end-to-end site preparation, sand bedding, interlocking block laying, vibro-compactor finishing, and edge restraint kerb stone fixing.

Ideal for residential bungalows, housing societies, farmhouses, industrial sheds, petrol pumps, commercial plazas, gram panchayat public roads, and warehouse yards. Contact Piyush Karnavat directly on phone or WhatsApp for free site measurements, design estimates, and direct factory-rate orders.`,
    businessType: "business",
    establishedYear: 2018,
    category: categoryDoc._id,
    location: locationDoc._id,
    contact: {
      phone: "+917276300101",
      alternatePhone: "+917507001014",
      whatsapp: "917276300101",
      email: "",
      website: "https://maps.app.goo.gl/Ds6tUY3RcajFVUtp7?g_st=ac",
      preferredMethod: "whatsapp",
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.app.goo.gl/Ds6tUY3RcajFVUtp7?g_st=ac",
        },
      ],
    },
    address: {
      line1: "Gat no. 437, Khairgaon Road",
      line2: "Near Santkrupa Ricemill",
      area: "Devale",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Anand Industries, Gat no. 437, Khairgaon Road, Near Santkrupa Ricemill, Devale, Ghoti, Taluka Igatpuri, Nashik District, Maharashtra 422402",
    },
    coordinates: {
      latitude: 19.7214,
      longitude: 73.6480,
    },
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: {
        monday: weekdayHours,
        tuesday: weekdayHours,
        wednesday: weekdayHours,
        thursday: weekdayHours,
        friday: weekdayHours,
        saturday: weekdayHours,
        sunday: sundayHours,
      },
      notes: "Open Monday to Saturday 8:00 AM – 7:00 PM, Sunday 8:00 AM – 2:00 PM. On-site measurements and customer visits available on prior appointment.",
    },
    services: [
      "Paver Blocks Manufacturing",
      "Providing & Fixing of Paver Blocks",
      "Heavy-Duty Kerb Stones Manufacturing",
      "Kerb Stones Road & Boundary Fixing",
      "Chequered Tiles for Parking & Commercial",
      "Interlocking Pavers (Zigzag, I-Shape, Hexagonal)",
      "Residential Compound & Garden Paving",
      "Industrial & Warehouse Flooring Contracting",
      "Petrol Pump & Commercial Plaza Paving",
      "Direct Factory Bulk Supply & Transport",
      "Site Measurement & Estimation Consultation",
    ],
    amenities: [
      "Direct Factory Pricing",
      "Turnkey Providing & Fixing Contractor",
      "High Compressive Strength Concrete (M30/M40)",
      "Multiple Shapes, Colors & Thicknesses (60mm, 80mm, 100mm)",
      "Skilled Installation Team & Compactor Equipment",
      "Bulk Order Transport & Delivery Across Nashik District",
      "Free Site Measurement & Estimate",
      "Owner: Piyush Vijay Karnavat | Est. 2018",
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Bank Transfer",
      "NEFT/RTGS",
      "Cheque",
    ],
    languages: ["Marathi", "Hindi", "English"],
    serviceAreas: [
      "Ghoti",
      "Devale",
      "Khairgaon",
      "Igatpuri",
      "Bhandardara Road",
      "Bhavali",
      "Kavnai",
      "Pimpalgaon Bhatata",
      "Kasara Ghat",
      "Nashik District",
    ],
    priceRange: "moderate",
    logo: null,
    coverImage: null,
    images: [],
    seo: {
      title: "Anand Industries Ghoti | Paver Blocks & Kerb Stones Manufacturer",
      description: "Anand Industries in Devale, Ghoti (Est. 2018 by Piyush Karnavat). Leading manufacturer of paver blocks, kerb stones & chequered tiles with fixing in Igatpuri & Nashik.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/anand-industries-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    isSponsored: false,
    sponsoredUntil: null,
    sponsoredTagline: "",
    sponsoredBadge: "Sponsored",
    sponsoredPriority: 0,
    status: "published",
    publishedAt: new Date(),
    verificationStatus: "verified",
    internalNotes: "Official registration: Anand Industries (Devale, Ghoti). Owner: Piyush Vijay Karnavat (+91 7276300101 / +91 7507001014). Providing and fixing paver blocks, kerb stones, chequered tiles. Photos to be added later by admin.",
    membership: {
      status: "paid",
      amount: 0,
      paidAt: new Date(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      plan: "Founding Member (1 Year)",
      paymentMethod: "UPI",
      notes: "Founding member listing for Anand Industries (Ghoti / Devale).",
    },
    metrics: {
      lifetimeViews: 0,
      lifetimeInquiries: 0,
      baselineViewsOffset: 0,
    },
    createdBy: adminUser._id,
    updatedBy: adminUser._id,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const res = await db.collection("businesses").updateOne(
    { slug: "anand-industries-ghoti" },
    { $set: businessData },
    { upsert: true }
  );

  console.log(`[${label}] Upsert result:`, res.acknowledged ? `Matched: ${res.matchedCount}, Modified: ${res.modifiedCount}, UpsertedId: ${res.upsertedId}` : "Failed");
  
  const saved = await db.collection("businesses").findOne(
    { slug: "anand-industries-ghoti" },
    { projection: { name: 1, slug: 1, status: 1, "contact.phone": 1, "contact.whatsapp": 1 } }
  );
  console.log(`[${label}] Verified in DB:`, saved);

  await conn.close();
}

async function main() {
  await addAnandIndustries(DEV_URI, "DEV DB (SEO-Om-dev)");
  await addAnandIndustries(PROD_URI, "PROD DB (SEO-Om)");
  console.log("\nSuccessfully added Anand Industries to both DEV and PRODUCTION databases!");
}

main().catch((err) => {
  console.error("Error inserting Anand Industries:", err);
  process.exit(1);
});
