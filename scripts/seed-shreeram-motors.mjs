import "dotenv/config";
import mongoose from "mongoose";

const baseUri = process.env.MONGODB_URI;

if (!baseUri) {
  console.error("MONGODB_URI is not defined in environment variables");
  process.exit(1);
}

const dbTargets = [
  baseUri, // Current URI (SEO-Om-dev)
  baseUri.replace("SEO-Om-dev", "SEO-Om"), // Production database (SEO-Om)
];

async function seedDatabase(targetUri) {
  const dbName = targetUri.includes("SEO-Om-dev") ? "SEO-Om-dev" : "SEO-Om";
  console.log(`\nConnecting to target database: [${dbName}]...`);
  
  const conn = await mongoose.createConnection(targetUri).asPromise();
  const db = conn.db;

  const category = await db.collection("categories").findOne({ slug: "plumbing-services-sanitaryware" }) ||
    await db.collection("categories").findOne({ slug: "home-construction-services" });
  if (!category) {
    await conn.close();
    throw new Error(`Category 'plumbing-services-sanitaryware' not found in ${dbName}!`);
  }

  const location = await db.collection("locations").findOne({ slug: "ghoti" });
  if (!location) {
    await conn.close();
    throw new Error(`Location 'ghoti' not found in ${dbName}!`);
  }

  const adminUser = await db.collection("Users").findOne({});
  const adminId = adminUser ? adminUser._id : new mongoose.Types.ObjectId("6ac8771980657e353d95ca16");

  const businessData = {
    name: "Shreeram Motors",
    slug: "shreeram-motors-ghoti",
    tagline: "Authorized Dealers in Finolex Pipes, Kirloskar Pumps, Jaquar Sanitaryware & Essco Bath Fittings in Ghoti",
    description: "Shreeram Motors (श्रीराम मोटर्स, घोटी), established in 1992 and owned by Narendra Chandak (नरेंद्र चांडक), is Ghoti and Igatpuri’s trusted destination for complete plumbing, pumping, and sanitaryware solutions. With over 32+ years of verified industry expertise, Shreeram Motors caters to residential, commercial, agricultural, and industrial infrastructure needs across the Nashik district and the Mumbai-Nashik NH-160 highway corridor.\n\nWe are authorized dealers and stockists of India’s leading brands:\n• Finolex Pipes & Fittings: Complete range of CPVC, PVC, UPVC, and SWR drainage piping systems for home construction and farm irrigation.\n• Kirloskar Pumps: High-efficiency domestic monoblock pumps, agricultural submersible motors, borewell pumps, and openwell pumping sets.\n• Jaquar Sanitaryware & Faucets: Designer bathroom solutions, water closets, wash basins, premium chrome faucets, and wellness fittings.\n• Essco by Jaquar: Durable, high-utility bath fittings, showers, stop cocks, and instant/storage water heaters and geysers.\n\nLocated prominently on Old Agra Road near Mariaai Mandir in Ghoti, we offer both retail and wholesale supply with specialized pricing for contractors, plumbers, builders, farm owners, and bulk project enquiries. Contact Narendra Chandak on 7276530171 or email shreerammotors0551@gmail.com for prompt quotes, genuine branded materials, and expert plumbing guidance.",
    businessType: "retail",
    establishedYear: 1992,
    category: category._id,
    location: location._id,
    contact: {
      phone: "7276530171",
      alternatePhone: "",
      whatsapp: "7276530171",
      email: "shreerammotors0551@gmail.com",
      website: "https://maps.app.goo.gl/96jxPUiZfRgN1nFw7",
      preferredMethod: "any",
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [],
    },
    address: {
      line1: "1, Near Mariaai Mandir, Old Agra Road",
      line2: "Ghoti-Igatpuri",
      area: "Old Agra Road, Near Mariaai Mandir",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "1, Near Mariaai Mandir, Old Agra Road, Ghoti-Igatpuri, Nashik, Maharashtra 422402",
    },
    coordinates: {
      latitude: 19.7160942,
      longitude: 73.6269648,
    },
    serviceAreas: [
      "Ghoti",
      "Igatpuri",
      "Bhavali",
      "Kavathe",
      "Trimbakeshwar",
      "Sinnar",
      "Nashik Rural",
      "NH-160 Corridor",
    ],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: {
        monday: [{ open: "09:00", close: "20:30" }],
        tuesday: [{ open: "09:00", close: "20:30" }],
        wednesday: [{ open: "09:00", close: "20:30" }],
        thursday: [{ open: "09:00", close: "20:30" }],
        friday: [{ open: "09:00", close: "20:30" }],
        saturday: [{ open: "09:00", close: "20:30" }],
        sunday: [{ open: "09:00", close: "14:00" }],
      },
      notes: "Open Monday to Saturday 9:00 AM – 8:30 PM. Sunday morning 9:00 AM – 2:00 PM.",
    },
    services: [
      "Finolex PVC, CPVC & SWR Pipes & Fittings",
      "Kirloskar Submersible Pumps & Water Motors",
      "Jaquar Sanitaryware, Faucets & Bathroom Fixtures",
      "Essco by Jaquar Bath Fittings & Showers",
      "Electric Water Heaters & Geysers",
      "Agricultural & Farm Irrigation Pumping Solutions",
      "Residential & Commercial Building Plumbing Materials",
      "Water Storage Tanks & Loft Tank Connections",
      "Drainage, Sewerage & Waste Water Piping Systems",
      "Retail & Wholesale Sanitaryware Supply",
      "Bulk Orders & Infrastructure Project Inquiries",
      "Plumbing Material Estimation & Technical Consultation",
    ],
    amenities: [
      "Retail & Wholesale Supply Available",
      "Authorized Dealers for Finolex, Kirloskar, Jaquar & Essco",
      "Established 1992 (Over 32+ Years of Trusted Service)",
      "Bulk Project Orders & Construction Supply Welcome",
      "100% Genuine Branded Products with Manufacturer Warranty",
      "Proprietor Narendra Chandak Available for Consultation",
      "UPI & Digital Payments (Google Pay, PhonePe, Paytm) Accepted",
      "Convenient Old Agra Road Location with Easy Vehicle Access",
      "Direct Delivery & Transport Assistance in Ghoti & Igatpuri",
    ],
    paymentMethods: [
      "UPI (GPay / PhonePe / Paytm)",
      "Cash",
      "Bank Transfer (NEFT/RTGS)",
      "Debit / Credit Cards",
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    logo: null,
    coverImage: null,
    images: [],
    seo: {
      title: "Shreeram Motors Ghoti | Finolex Pipes, Kirloskar Pumps & Jaquar",
      description: "Visit Shreeram Motors in Ghoti (Est. 1992) for Finolex pipes, Kirloskar pumps, Jaquar sanitaryware & Essco fittings. Wholesale & retail. Call 7276530171.",
      canonicalUrl: "",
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
    internalNotes: "Verified business registration. Owner: Narendra Chandak. Authorized dealer in Finolex, Kirloskar, Jaquar, Essco. Photos pending upload by owner.",
    membership: {
      status: "unpaid",
      amount: 0,
      paidAt: null,
      expiresAt: null,
      plan: "Founding Member (1 Year)",
      paymentMethod: "UPI",
      notes: "",
    },
    metrics: {
      lifetimeViews: 0,
      lifetimeInquiries: 0,
      baselineViewsOffset: 0,
    },
    createdBy: adminId,
    updatedBy: adminId,
    updatedAt: new Date(),
  };

  const existing = await db.collection("businesses").findOne({ slug: businessData.slug });
  if (existing) {
    console.log(`[${dbName}] Business already exists. Updating Shreeram Motors...`);
    await db.collection("businesses").updateOne(
      { slug: businessData.slug },
      { $set: businessData }
    );
    console.log(`[${dbName}] Updated Shreeram Motors successfully! ID: ${existing._id.toString()}`);
  } else {
    businessData.createdAt = new Date();
    const result = await db.collection("businesses").insertOne(businessData);
    console.log(`[${dbName}] Inserted Shreeram Motors successfully! ID: ${result.insertedId.toString()}`);
  }

  await conn.close();
}

async function run() {
  for (const uri of dbTargets) {
    await seedDatabase(uri);
  }
  console.log("\nAll target databases seeded successfully!");
}

run().catch((err) => {
  console.error("Error seeding databases:", err);
  process.exit(1);
});
