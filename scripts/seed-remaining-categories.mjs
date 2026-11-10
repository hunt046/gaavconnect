// scripts/seed-remaining-categories.mjs
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

await mongoose.connect(process.env.MONGODB_URI);

const Business = mongoose.model("Business", new mongoose.Schema({}, { strict: false }, { collection: "businesses" }));
const Category = mongoose.model("Category", new mongoose.Schema({}, { strict: false }));
const Location = mongoose.model("Location", new mongoose.Schema({}, { strict: false }));

const ADMIN_ID = new mongoose.Types.ObjectId("6ac8771980657e353d95ca16");
const igatpuriLoc = await Location.findOne({ slug: "igatpuri" });
const ghotiLoc = await Location.findOne({ slug: "ghoti" });
const nashikLoc = await Location.findOne({ slug: "nashik" });

const cats = await Category.find({});
const catMap = {};
cats.forEach((c) => { catMap[c.slug] = c._id; });

const weeklyStandard = {
  monday: [{ open: "09:00", close: "20:00" }],
  tuesday: [{ open: "09:00", close: "20:00" }],
  wednesday: [{ open: "09:00", close: "20:00" }],
  thursday: [{ open: "09:00", close: "20:00" }],
  friday: [{ open: "09:00", close: "20:00" }],
  saturday: [{ open: "09:00", close: "20:00" }],
  sunday: [{ open: "09:00", close: "20:00" }],
};

const remaining = [
  // 1. Beauty, Salons & Spa
  {
    name: "Natural Touch Ladies Beauty Parlour & Spa, Igatpuri",
    slug: "natural-touch-beauty-parlour-igatpuri",
    tagline: "Bridal Makeup, Skin Care, Hair Styling & Herbal Facial Treatments",
    description: "Natural Touch Beauty Parlour is Igatpuri's trusted ladies beauty and wellness salon. Providing expert bridal makeover packages, professional hairstyling, herbal facials, waxing, manicure, pedicure, and mehendi design services by certified cosmetologists.",
    businessType: "service",
    category: catMap["beauty-salons-spa"],
    location: igatpuriLoc._id,
    contact: { phone: "+919373545169", whatsapp: "9373545169", website: "https://www.gaavconnect.in", preferredMethod: "whatsapp" },
    address: { line1: "Shop 3, Market Yard Road", line2: "Near Municipal Council", area: "Station Road", city: "Igatpuri", district: "Nashik", taluka: "Igatpuri", state: "Maharashtra", country: "India", postalCode: "422403", formatted: "Shop 3, Market Yard Road, Near Municipal Council, Igatpuri, Nashik 422403" },
    coordinates: { latitude: 19.694, longitude: 73.561 },
    serviceAreas: ["Igatpuri", "Ghoti"],
    openingHours: { timezone: "Asia/Kolkata", weekly: weeklyStandard, notes: "Open daily 10:00 AM to 08:00 PM. Tuesday by appointment." },
    services: ["Bridal Makeup Packages", "Herbal Facials & Bleach", "Hair Spa & Smoothing", "Mehendi & Nail Art"],
    amenities: ["AC Ladies Parlour", "Experienced Artists", "Hygienic Tools", "UPI Accepted"],
    paymentMethods: ["UPI", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "budget",
    seo: { title: "Natural Touch Ladies Beauty Parlour Igatpuri | Bridal Makeup & Spa | GaavConnect", description: "Get professional bridal makeup, herbal facials, and hair styling at Natural Touch Ladies Beauty Parlour in Igatpuri on GaavConnect.", canonicalUrl: "https://www.gaavconnect.in/businesses/natural-touch-beauty-parlour-igatpuri", noIndex: false },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // 2. Finance, Banking & Insurance
  {
    name: "Samruddhi Financial Services & Tax Consultancy, Ghoti",
    slug: "samruddhi-financial-services-ghoti",
    tagline: "GST Registration, Income Tax Filing, Business Loans & Insurance",
    description: "Samruddhi Financial Services is an established accounting and financial advisory firm in Ghoti. Assisting local businesses, traders, farmers, and contractors with GST filing, MSME Udyam registration, shop act licenses, personal & business loans, and Life & General Insurance policies.",
    businessType: "professional_service",
    category: catMap["finance-banking-insurance"],
    location: ghotiLoc._id,
    contact: { phone: "+919373545169", whatsapp: "9373545169", website: "https://www.gaavconnect.in", preferredMethod: "phone" },
    address: { line1: "1st Floor, Shriram Arcade", line2: "Main Road", area: "Main Road", city: "Ghoti", district: "Nashik", taluka: "Igatpuri", state: "Maharashtra", country: "India", postalCode: "422402", formatted: "1st Floor, Shriram Arcade, Main Road, Ghoti, Nashik 422402" },
    coordinates: { latitude: 19.7288, longitude: 73.6338 },
    serviceAreas: ["Ghoti", "Igatpuri", "Nashik"],
    openingHours: { timezone: "Asia/Kolkata", weekly: weeklyStandard, notes: "Open Monday to Saturday 09:30 AM to 07:30 PM." },
    services: ["GST Filing & Registration", "Income Tax (ITR) Filing", "Business Loan Assistance", "Vehicle & Health Insurance", "Shop Act & MSME Udyam"],
    amenities: ["Certified Tax Professionals", "Digital Consultation", "Confidential & Secure", "UPI Accepted"],
    paymentMethods: ["UPI", "Net Banking", "Cash"],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    seo: { title: "Samruddhi Financial Services Ghoti | GST & Tax Consultancy | GaavConnect", description: "Expert GST filing, ITR tax consulting, business loans, and insurance services at Samruddhi Financial Services in Ghoti on GaavConnect.", canonicalUrl: "https://www.gaavconnect.in/businesses/samruddhi-financial-services-ghoti", noIndex: false },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // 3. Religious & Pooja Services
  {
    name: "Shree Trimbak Pooja Samagri & Vedic Purohit Kendra, Nashik",
    slug: "shree-trimbak-pooja-samagri-nashik",
    tagline: "Authentic Havan Samagri, Copper Pooja Utensils, Dhoop & Pandit Services",
    description: "Shree Trimbak Pooja Samagri Kendra provides authentic religious materials, pure copper and brass pooja utensils, natural camphor, cow dung havan cakes, dhoop sticks, and experienced Vedic purohits for Satyanarayan, Vastu Shanti, and Navchandi poojas across Nashik and Igatpuri.",
    businessType: "service",
    category: catMap["religious-pooja-services"],
    location: nashikLoc._id,
    contact: { phone: "+919373545169", whatsapp: "9373545169", website: "https://www.gaavconnect.in", preferredMethod: "phone" },
    address: { line1: "Trimbakeshwar Highway Road", line2: "Near Ganga Ghat", area: "Panchavati", city: "Nashik", district: "Nashik", taluka: "Nashik", state: "Maharashtra", country: "India", postalCode: "422003", formatted: "Trimbakeshwar Highway Road, Panchavati, Nashik 422003" },
    coordinates: { latitude: 20.003, longitude: 73.795 },
    serviceAreas: ["Nashik", "Trimbakeshwar", "Igatpuri", "Ghoti"],
    openingHours: { timezone: "Asia/Kolkata", weekly: weeklyStandard, notes: "Open daily from 06:30 AM to 09:00 PM." },
    services: ["Pure Pooja & Havan Samagri", "Copper & Brass Temple Vessels", "Vedic Pandit / Purohit Booking", "Vastu Shanti & Satyanarayan Kits"],
    amenities: ["Pure & Natural Ingredients", "Pandit Coordination", "UPI Accepted"],
    paymentMethods: ["UPI", "Cash"],
    languages: ["Marathi", "Hindi", "Sanskrit"],
    priceRange: "budget",
    seo: { title: "Shree Trimbak Pooja Samagri Nashik | Vedic Pandit & Havan Items | GaavConnect", description: "Buy pure havan samagri, brass temple vessels, and book Vedic purohits for family poojas across Nashik and Igatpuri with GaavConnect.", canonicalUrl: "https://www.gaavconnect.in/businesses/shree-trimbak-pooja-samagri-nashik", noIndex: false },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // 4. Pet & Veterinary Services
  {
    name: "Pashudhan Veterinary Clinic & Cattle Feed Centre, Ghoti",
    slug: "pashudhan-veterinary-clinic-ghoti",
    tagline: "Dairy Cattle Treatment, Veterinary Medicines, Pet Care & Animal Feeds",
    description: "Pashudhan Veterinary Clinic is a dedicated livestock and animal healthcare center in Ghoti. Offering expert diagnosis for dairy cows, buffaloes, and goats, emergency livestock vaccinations, veterinary medicines, calcium supplements, and premium animal feeds for farmers across Igatpuri taluka.",
    businessType: "healthcare",
    category: catMap["pet-veterinary-services"],
    location: ghotiLoc._id,
    contact: { phone: "+919373545169", whatsapp: "9373545169", website: "https://www.gaavconnect.in", preferredMethod: "phone" },
    address: { line1: "Opposite APMC Sub-Yard", line2: "Station Road", area: "Station Road", city: "Ghoti", district: "Nashik", taluka: "Igatpuri", state: "Maharashtra", country: "India", postalCode: "422402", formatted: "Opposite APMC Sub-Yard, Station Road, Ghoti, Nashik 422402" },
    coordinates: { latitude: 19.728, longitude: 73.633 },
    serviceAreas: ["Ghoti", "Igatpuri", "Rural Dairy Clusters"],
    openingHours: { timezone: "Asia/Kolkata", weekly: weeklyStandard, notes: "Doctor available daily 08:00 AM to 01:00 PM and 04:00 PM to 08:30 PM. Emergency on call." },
    services: ["Dairy Livestock Treatment", "Cattle & Pet Vaccinations", "Veterinary Medicine & Supplements", "High-Protein Cattle Feed & Mineral Mix", "Emergency Farm Visits"],
    amenities: ["Qualified Veterinary Staff", "Emergency Phone Support", "UPI Accepted"],
    paymentMethods: ["UPI", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "budget",
    seo: { title: "Pashudhan Veterinary Clinic Ghoti | Cattle Medicines & Feed | GaavConnect", description: "Get expert livestock treatment, veterinary medicines, and high-yield cattle feeds at Pashudhan Veterinary Clinic in Ghoti on GaavConnect.", canonicalUrl: "https://www.gaavconnect.in/businesses/pashudhan-veterinary-clinic-ghoti", noIndex: false },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // 5. Logistics & Transporters
  {
    name: "Igatpuri Golden Goods Transport & Tempo Service, Ghoti",
    slug: "igatpuri-golden-goods-transport-ghoti",
    tagline: "Daily Tempo Freight, Agro Produce Dispatch & Highway Luggage Transport",
    description: "Igatpuri Golden Goods Transport provides dependable freight transport, tempo logistics, and parcel dispatch across Maharashtra. Operating daily routes between Ghoti, Igatpuri, Nashik, Kalyan, Thane, and Mumbai with pickup for agriculture produce, commercial merchandise, and house shifting.",
    businessType: "service",
    category: catMap["logistics-transporters"],
    location: ghotiLoc._id,
    contact: { phone: "+919373545169", whatsapp: "9373545169", website: "https://www.gaavconnect.in", preferredMethod: "phone" },
    address: { line1: "Mumbai-Nashik Highway Crossing", line2: "Near Ghoti Toll Naka", area: "Highway Junction", city: "Ghoti", district: "Nashik", taluka: "Igatpuri", state: "Maharashtra", country: "India", postalCode: "422402", formatted: "Mumbai-Nashik Highway Crossing, Near Ghoti Toll Naka, Ghoti, Nashik 422402" },
    coordinates: { latitude: 19.731, longitude: 73.636 },
    serviceAreas: ["Ghoti", "Igatpuri", "Nashik", "Mumbai", "Thane", "Kalyan", "Pune"],
    openingHours: { timezone: "Asia/Kolkata", weekly: weeklyStandard, notes: "Dispatch office open daily 07:00 AM to 10:00 PM. Transport trucks operational 24/7." },
    services: ["Daily Ghoti-Mumbai Tempo Service", "Agriculture Paddy & Tomato Dispatch", "Household Goods & Furniture Shifting", "Full Truck Load (FTL) & Part Load"],
    amenities: ["Safe & Insured Transit", "Experienced Highway Drivers", "Transparent Rates", "UPI & Invoicing"],
    paymentMethods: ["UPI", "Bank Transfer", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "moderate",
    seo: { title: "Igatpuri Golden Goods Transport Ghoti | Daily Tempo Freight | GaavConnect", description: "Daily tempo freight and truck transport from Ghoti and Igatpuri to Mumbai, Thane, and Pune. Fast agro and merchandise delivery on GaavConnect.", canonicalUrl: "https://www.gaavconnect.in/businesses/igatpuri-golden-goods-transport-ghoti", noIndex: false },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
];

for (const biz of remaining) {
  const res = await Business.findOneAndUpdate({ slug: biz.slug }, biz, { upsert: true, new: true });
  console.log(`✓ Seeded Final Business: ${res.name} (${res.slug})`);
}

console.log("🎉 All 22 categories are now 100% POPULATED!");
process.exit(0);
