import mongoose from "mongoose";

const PROD_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om?appName=ecommerce-cluster";
const DEV_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om-dev?appName=ecommerce-cluster";

async function addToDb(uri, label) {
  console.log(`\nConnecting to ${label} (${uri.split("/")[3]?.split("?")[0]})...`);
  const conn = await mongoose.createConnection(uri).asPromise();
  const db = conn.db;

  const categoryDoc = await db.collection("categories").findOne({ slug: "electronics-mobile-stores" });
  if (!categoryDoc) throw new Error(`Category electronics-mobile-stores not found in ${label}`);

  const locationDoc = await db.collection("locations").findOne({ slug: "ghoti" });
  if (!locationDoc) throw new Error(`Location ghoti not found in ${label}`);

  const adminUser = (await db.collection("users").findOne({ role: "admin" })) ||
    (await db.collection("Users").findOne({ role: "admin" })) ||
    { _id: new mongoose.Types.ObjectId("6ac8771980657e353d95ca16") };

  const allDaysPeriod = [{ open: "09:00", close: "21:00" }];

  const businessData = {
    name: "New Pramod Electronics",
    slug: "new-pramod-electronics-ghoti",
    tagline: "Smart TVs, Refrigerators, Mixers & Fans | 23 Years of Electronics Repair Expertise with 0% Finance",
    description: "New Pramod Electronics (न्यू प्रमोद इलेक्ट्रॉनिक्स) is Ghoti’s premier store for consumer electronics, home appliances, and expert electronics repairs with over 23 years of specialized experience. Offering premium Smart TVs, Refrigerators, Mixer Grinders, Fans, and Kitchen Appliances with convenient 0% Finance / EMI options. We also provide professional repair and servicing for all kinds of electronics, ensuring Quality, Service, and Trust for customers in Ghoti and surrounding areas.",
    businessType: "retail",
    establishedYear: 2003,
    category: categoryDoc._id,
    location: locationDoc._id,
    contact: {
      phone: "+918698362066",
      alternatePhone: "+918698362066",
      whatsapp: "8698362066",
      email: "",
      website: "https://maps.app.goo.gl/BqXu63sZxmBFRX2MA",
      preferredMethod: "phone",
    },
    socialLinks: {
      instagram: "https://www.instagram.com/new_pramod_electronics/",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.app.goo.gl/BqXu63sZxmBFRX2MA",
        },
      ],
    },
    address: {
      line1: "Sambhaji Nagar",
      line2: "Ghoti Budruk",
      area: "Sambhaji Nagar",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "New Pramod Electronics, Sambhaji Nagar, Ghoti Budruk, Ghoti, Taluka Igatpuri, Nashik District, Maharashtra 422402",
    },
    coordinates: {
      latitude: 19.7164,
      longitude: 73.6278,
    },
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: {
        monday: allDaysPeriod,
        tuesday: allDaysPeriod,
        wednesday: allDaysPeriod,
        thursday: allDaysPeriod,
        friday: allDaysPeriod,
        saturday: allDaysPeriod,
        sunday: allDaysPeriod,
      },
      notes: "Open daily from 9:00 AM to 9:00 PM all 7 days of the week.",
    },
    services: [
      "Smart TV Sales & Setup",
      "Refrigerator Sales & Service",
      "Mixer Grinders & Kitchen Appliances",
      "Ceiling & Table Fans",
      "Electronics Repair & Servicing",
      "0% Finance & Easy EMI Options",
      "Home Appliance Maintenance",
      "Audio & Speaker Systems",
      "Fast Turnaround Electronics Servicing",
    ],
    amenities: [
      "23 Years of Service Expertise",
      "0% Finance Available",
      "Expert Electronics Technicians",
      "All Major Brands Available",
      "Free Consultation on Repairs",
      "Customer Parking Available",
      "Genuine Spare Parts",
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Debit Card",
      "0% Finance EMI",
    ],
    languages: ["Marathi", "Hindi", "English"],
    serviceAreas: [
      "Ghoti",
      "Ghoti Budruk",
      "Sambhaji Nagar",
      "Igatpuri",
      "Bhandardara Road",
      "Nashik District",
    ],
    priceRange: "budget",
    logo: null,
    coverImage: null,
    images: [],
    seo: {
      title: "New Pramod Electronics Ghoti | Smart TV, Fridge & Repair",
      description: "New Pramod Electronics in Ghoti. 23 years of expertise in Smart TVs, Refrigerators, Mixers, Fans with 0% Finance & professional electronics repair.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/new-pramod-electronics-ghoti",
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
    internalNotes: "Official listing: New Pramod Electronics (Top-notch electronics store & repair in Ghoti, 23 years of expertise). Images to be added later from admin panel.",
    createdBy: adminUser._id,
    updatedBy: adminUser._id,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const res = await db.collection("businesses").updateOne(
    { slug: "new-pramod-electronics-ghoti" },
    { $set: businessData },
    { upsert: true }
  );

  console.log(`[${label}] Upsert result:`, res);
  const count = await db.collection("businesses").countDocuments();
  console.log(`[${label}] Total businesses in DB: ${count}`);

  await conn.close();
}

async function main() {
  await addToDb(PROD_URI, "PRODUCTION (SEO-Om)");
  await addToDb(DEV_URI, "DEVELOPMENT (SEO-Om-dev)");
  console.log("\nDone! Added to both production and dev databases.");
}

main().catch(console.error);
