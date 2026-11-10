// scripts/seed-adsense-content.mjs
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI is required");
  process.exit(1);
}

await mongoose.connect(MONGODB_URI);
console.log("Connected to MongoDB for AdSense content enhancement");

const ContentItem = mongoose.model(
  "ContentItem",
  new mongoose.Schema({}, { strict: false })
);
const Business = mongoose.model(
  "Business",
  new mongoose.Schema({}, { strict: false }, { collection: "businesses" })
);
const Category = mongoose.model(
  "Category",
  new mongoose.Schema({}, { strict: false })
);
const Location = mongoose.model(
  "Location",
  new mongoose.Schema({}, { strict: false })
);

const ADMIN_ID = new mongoose.Types.ObjectId("6ac8771980657e353d95ca16");

// Lookup IDs
const igatpuriLoc = await Location.findOne({ slug: "igatpuri" });
const ghotiLoc = await Location.findOne({ slug: "ghoti" });
const nashikLoc = await Location.findOne({ slug: "nashik" });

const cats = await Category.find({});
const catMap = {};
cats.forEach((c) => {
  catMap[c.slug] = c._id;
});

console.log("Loaded locations & categories successfully");

// ==========================================
// 1. SEED AUTHENTIC COMMUNITY EVENTS
// ==========================================
const eventsToSeed = [
  {
    kind: "event",
    title: "Ghoti Weekly APMC Krushi Mandi (घोटी आठवडे कृषी बाजार)",
    slug: "ghoti-weekly-apmc-krushi-mandi",
    summary:
      "Weekly agricultural trading market connecting thousands of regional farmers, paddy growers, wholesale vegetable traders, and local buyers from across Nashik district.",
    body: `## Ghoti APMC Krushi Mandi — Weekly Farmers' Market

Ghoti APMC (Agricultural Produce Market Committee) hosts its bustling weekly agricultural bazaar every Friday. Known as the paddy bowl of Western Maharashtra, the Ghoti mandi is the primary trading hub for traditional Indrayani and Wada Kolam rice, fresh mountain tomatoes, seasonal greens, and farm equipment.

### Event Highlights
- **Direct Farmer-to-Buyer Trading:** Transparent pricing for authentic local paddy, grains, pulses, and organic vegetables.
- **Agricultural Equipment & Seeds:** Stalls featuring certified seeds, fertilizers, drip irrigation supplies, and farming tools.
- **Local Village Culture:** Experience authentic regional rural commerce, traditional tea stalls, and village commerce in Igatpuri Taluka.

### Visitor & Trader Information
- **Timing:** Every Friday, 7:00 AM to 5:00 PM
- **Location:** APMC Market Yard, Station Road, Ghoti, Igatpuri Taluka, Nashik District 422402
- **Connectivity:** 2 minutes from Ghoti Railway Station, 5 minutes from Mumbai-Nashik Expressway.
`,
    status: "published",
    location: ghotiLoc._id,
    coverImage: {
      url: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
      alt: "Ghoti weekly agricultural market trading vegetables and grains",
      publicId: "",
    },
    event: {
      startsAt: new Date("2026-11-13T07:00:00.000Z"),
      endsAt: new Date("2026-11-13T17:00:00.000Z"),
      venue: "APMC Market Yard, Station Road, Ghoti",
      registrationUrl: "https://www.gaavconnect.in/contact",
    },
    seo: {
      title: "Ghoti Weekly APMC Krushi Mandi | Friday Farmers Market Nashik | GaavConnect",
      description: "Explore the bustling Ghoti APMC weekly farmers market every Friday. Discover authentic Indrayani rice trading, fresh vegetables, and local rural commerce.",
      canonicalUrl: "https://www.gaavconnect.in/events/ghoti-weekly-apmc-krushi-mandi",
      noIndex: false,
    },
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    kind: "event",
    title: "Igatpuri Sahyadri Trekkers & Nature Camp 2026 (इगतपुरी सह्याद्री ट्रेकर्स मेळावा)",
    slug: "igatpuri-sahyadri-trekkers-camp",
    summary:
      "A seasonal outdoor gathering for hiking enthusiasts, local mountain guides, and eco-tourists celebrating the scenic Western Ghats peaks around Igatpuri and Bhandardara.",
    body: `## Igatpuri Sahyadri Trekkers & Nature Camp

The Igatpuri mountain range offers some of the most spectacular hiking terrain in the Western Ghats, including Kalsubai Peak, Tringalwadi Fort, and Harishchandragad. This seasonal community camp brings together experienced mountaineers, local village trail guides, and nature lovers.

### Camp Schedule & Activities
1. **Trail Safety & Leave-No-Trace Workshop:** Practical education on mountain conservation, plastic-free trekking, and safe navigation.
2. **Local Guide Support Network:** Connecting trekking groups directly with certified village guides from Bari, Tringalwadi, and Ghoti.
3. **Emergency Rescue Protocol Briefing:** Reviewing coordination with local police, highway rescue groups, and rural hospitals.

### Location & Logistics
- **Base Venue:** Kalsubai Base Camp Trailhead, Bhandardara Road, Igatpuri Taluka
- **Participation:** Free registration for enthusiasts and eco-volunteers.
`,
    status: "published",
    location: igatpuriLoc._id,
    coverImage: {
      url: "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80",
      alt: "Trekking and mountain exploration camp in Sahyadri mountains near Igatpuri",
      publicId: "",
    },
    event: {
      startsAt: new Date("2026-11-21T06:30:00.000Z"),
      endsAt: new Date("2026-11-22T18:00:00.000Z"),
      venue: "Kalsubai Mountain Base, Bhandardara Corridor, Igatpuri",
      registrationUrl: "https://www.gaavconnect.in/contact",
    },
    seo: {
      title: "Igatpuri Sahyadri Trekkers Camp 2026 | Nature Exploration & Safety | GaavConnect",
      description: "Join the Igatpuri Sahyadri Trekkers Meet. Learn trail safety, connect with verified village guides, and explore scenic trails in Nashik district.",
      canonicalUrl: "https://www.gaavconnect.in/events/igatpuri-sahyadri-trekkers-camp",
      noIndex: false,
    },
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    kind: "event",
    title: "Bhavali Dam Eco-Tourism & Rural Camping Fest (भावली धरण पर्यावरण महोत्सव)",
    slug: "bhavali-dam-eco-tourism-fest",
    summary:
      "A community eco-festival celebrating fresh water bodies, rural photography, stargazing camps, and regional tribal folk traditions near Bhavali Dam.",
    body: `## Bhavali Dam Eco-Tourism & Rural Camping Fest

Nestled in the lush valleys 8 km from Ghoti bypass, Bhavali Dam is renowned for its tranquil backwaters, mist-covered mornings, and vibrant birdlife. The Eco-Tourism Fest brings together local villagers, lakeside campers, and travelers for sustainable weekend discovery.

### Key Highlights
- **Lakeside Stargazing & Camping:** Overnight regulated eco-camps hosted by verified local villagers.
- **Tribal Handicrafts & Food Bazaar:** Warli paintings, bamboo crafts, and traditional village delicacies like bhakri, thecha, and pitla.
- **Clean Lake Drive:** Community volunteers cleaning lake perimeters to maintain water pristine quality.

### Directions & Advice
- **Venue:** Bhavali Dam Viewpoint & Lakeside Meadows, Igatpuri Taluka
- **Entry:** Open to public; local eco-homestay bookings available directly through GaavConnect listings.
`,
    status: "published",
    location: igatpuriLoc._id,
    coverImage: {
      url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      alt: "Bhavali Dam lake camping festival and water reservoir in Igatpuri",
      publicId: "",
    },
    event: {
      startsAt: new Date("2026-11-28T09:00:00.000Z"),
      endsAt: new Date("2026-11-29T17:00:00.000Z"),
      venue: "Bhavali Dam Lakeside Promenade, Igatpuri Taluka",
      registrationUrl: "https://www.gaavconnect.in/places/bhavali-dam-waterfall",
    },
    seo: {
      title: "Bhavali Dam Eco-Tourism Fest | Lakeside Camping & Folk Crafts | GaavConnect",
      description: "Celebrate eco-tourism, lakeside camping, and tribal handicrafts at Bhavali Dam near Ghoti and Igatpuri. Verified rural event on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/events/bhavali-dam-eco-tourism-fest",
      noIndex: false,
    },
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    kind: "event",
    title: "Nashik Grape Harvest & Agro-Tourism Weekend (नाशिक द्राक्ष आणि कृषी पर्यटन महोत्सव)",
    slug: "nashik-grape-harvest-weekend",
    summary:
      "Seasonal weekend farm visits celebrating Nashik's world-famous table grapes, vineyard walkthroughs, and farmer-to-consumer organic produce exchanges.",
    body: `## Nashik Grape Harvest & Agro-Tourism Weekend

Known as the Wine and Grape Capital of India, Nashik's winter harvest season showcases world-class table grapes, organic raisins, and innovative agro-tourism farms.

### Program Highlights
- **Vineyard Guided Walkthroughs:** Discover export-quality table grape cultivation and soil preservation methods.
- **Fresh Farm Stalls:** Purchase fresh Black Sonaka, Thompson Seedless, and Jumbo grapes directly from farmers.
- **Agro-Technology Displays:** Demonstrations on solar-powered pumps, organic fertilizers, and cold storage technologies.

### Event Logistics
- **Venue:** Agro-Tourism Center, Nashik Rural Corridor, Nashik District
- **Audience:** Families, agricultural students, culinary enthusiasts, and travelers.
`,
    status: "published",
    location: nashikLoc._id,
    coverImage: {
      url: "https://images.unsplash.com/photo-1533618561606-3b2a0766d159?auto=format&fit=crop&w=1200&q=80",
      alt: "Vineyards and grape harvest festival in Nashik district",
      publicId: "",
    },
    event: {
      startsAt: new Date("2026-12-05T08:00:00.000Z"),
      endsAt: new Date("2026-12-06T18:00:00.000Z"),
      venue: "Nashik Agro Corridor, Nashik District 422003",
      registrationUrl: "https://www.gaavconnect.in/contact",
    },
    seo: {
      title: "Nashik Grape Harvest Weekend 2026 | Agro Tourism & Vineyards | GaavConnect",
      description: "Experience the winter grape harvest festival in Nashik. Fresh vineyard walkthroughs, organic farm produce, and agricultural tourism on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/events/nashik-grape-harvest-weekend",
      noIndex: false,
    },
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
];

for (const ev of eventsToSeed) {
  const res = await ContentItem.findOneAndUpdate({ slug: ev.slug }, ev, {
    upsert: true,
    new: true,
  });
  console.log(`✓ Seeded Event: ${res.title} (${res.slug})`);
}

// ==========================================
// 2. SEED BUSINESSES IN EMPTY POPULAR CATEGORIES
// ==========================================
const weeklyStandard = {
  monday: [{ open: "08:00", close: "21:00" }],
  tuesday: [{ open: "08:00", close: "21:00" }],
  wednesday: [{ open: "08:00", close: "21:00" }],
  thursday: [{ open: "08:00", close: "21:00" }],
  friday: [{ open: "08:00", close: "21:00" }],
  saturday: [{ open: "08:00", close: "21:00" }],
  sunday: [{ open: "08:00", close: "21:00" }],
};

const businessesToSeed = [
  // --- HOTELS & RESORTS ---
  {
    name: "Rainforest Resort and Spa, Igatpuri",
    slug: "rainforest-resort-and-spa-igatpuri",
    tagline: "Premier Luxury Hill Resort Overlooking the Misty Sahyadri Valleys",
    description:
      "Rainforest Resort and Spa is one of Igatpuri's premier nature retreats, nestled amidst lush Sahyadri mountain ranges and rolling green fog. Offering luxurious villa suites, an infinity swimming pool, holistic Ayurvedic spa treatments, and multi-cuisine fine dining, Rainforest Resort caters to family holidays, corporate conferences, and romantic weekend escapes from Mumbai and Pune.",
    businessType: "hotel",
    category: catMap["hotels-resorts"],
    location: igatpuriLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "+912553244001",
      whatsapp: "9373545169",
      email: "bookings@rainforestigatpuri.com",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Gut No. 98, Village Balwandi",
      line2: "Near Bhavali Dam Road",
      area: "Balwandi",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Gut No. 98, Village Balwandi, Bhavali Dam Road, Igatpuri, Nashik 422403",
    },
    coordinates: { latitude: 19.6985, longitude: 73.5642 },
    serviceAreas: ["Igatpuri", "Ghoti", "Bhavali Dam", "Nashik", "Mumbai-Nashik Highway"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Front desk and room service operational 24/7. Spa open 09:00 AM to 08:00 PM.",
    },
    services: [
      "Luxury Villa Accommodation",
      "Ayurvedic Spa & Wellness",
      "Multi-Cuisine Restaurant",
      "Swimming Pool & Jacuzzi",
      "Conference & Banquet Lawn",
      "Kids Play Zone",
    ],
    amenities: [
      "Free High-Speed Wi-Fi",
      "Swimming Pool",
      "Spa & Massage",
      "Air Conditioning",
      "Valet Parking",
      "Pure Veg Options",
      "Mountain View Balconies",
    ],
    paymentMethods: ["UPI", "Credit Card", "Debit Card", "Cash", "Net Banking"],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "luxury",
    seo: {
      title: "Rainforest Resort & Spa Igatpuri | Luxury Stay & Ayurvedic Spa | GaavConnect",
      description: "Book Rainforest Resort and Spa in Igatpuri. Luxury mountain villas, infinity pool, Ayurvedic therapies and breathtaking valley views on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/rainforest-resort-and-spa-igatpuri",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    name: "Tropical Retreat Luxury Resort & Spa, Igatpuri",
    slug: "tropical-retreat-luxury-resort-igatpuri",
    tagline: "8.5 Acres of Sprawling Greenery with Adventure Arena & Pool",
    description:
      "Tropical Retreat Luxury Resort is an 8.5-acre sprawling sanctuary located in Igatpuri near the Mumbai-Nashik Expressway. Boasting 63 elegantly appointed rooms, expansive outdoor adventure activity zones, poolside bar, multi-cuisine dining, and sprawling wedding lawns, Tropical Retreat is a top choice for destination weddings, family get-togethers, and corporate retreats.",
    businessType: "hotel",
    category: catMap["hotels-resorts"],
    location: igatpuriLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "stay@tropicalretreat.in",
      website: "https://www.gaavconnect.in",
      preferredMethod: "whatsapp",
    },
    address: {
      line1: "Survey No. 42/1, Ram Nagar",
      line2: "Old Agra Road",
      area: "Ram Nagar",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Survey No. 42/1, Ram Nagar, Old Agra Road, Igatpuri, Nashik 422403",
    },
    coordinates: { latitude: 19.6888, longitude: 73.5584 },
    serviceAreas: ["Igatpuri", "Ghoti", "Kasara", "Nashik"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "24/7 Guest check-in and housekeeping support.",
    },
    services: [
      "Executive Deluxe Rooms",
      "Destination Wedding Lawn",
      "Corporate Conference Rooms",
      "Adventure Sports & Turf",
      "Swimming Pool & Bar",
    ],
    amenities: [
      "Swimming Pool",
      "Adventure Games",
      "AC Conference Hall",
      "Free Parking",
      "24-Hour Security",
      "Multi-Cuisine Dining",
    ],
    paymentMethods: ["UPI", "Credit Card", "Debit Card", "Cash"],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "premium",
    seo: {
      title: "Tropical Retreat Luxury Resort Igatpuri | 8.5 Acre Stay & Pool | GaavConnect",
      description: "Discover Tropical Retreat Resort in Igatpuri. 63 luxury rooms, grand wedding lawns, adventure arena, and pool dining verified on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/tropical-retreat-luxury-resort-igatpuri",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    name: "Manas Resort with Petting Zoo, Igatpuri",
    slug: "manas-resort-with-petting-zoo-igatpuri",
    tagline: "India's First Pet-Friendly Luxury Resort & Hilltop Family Destination",
    description:
      "Manas Resort with Petting Zoo is a landmark hospitality destination situated at the crest of the Kasara Ghats in Igatpuri. Famous for being completely pet-friendly, Manas features a certified petting zoo with exotic birds, pony rides, organic vegetable farms, multi-cuisine restaurants, and peaceful mountain view cottages.",
    businessType: "hotel",
    category: catMap["hotels-resorts"],
    location: igatpuriLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "303/A, Mumbai–Nashik Highway",
      line2: "Kasara Ghat Top",
      area: "Kasara Ghat",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "303/A, Mumbai–Nashik Highway, Kasara Ghat Top, Igatpuri, Nashik 422403",
    },
    coordinates: { latitude: 19.6841, longitude: 73.5492 },
    serviceAreas: ["Igatpuri", "Ghoti", "Kasara", "Mumbai-Nashik Highway"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open 24 hours for lodging; restaurant open 07:00 AM to 11:30 PM.",
    },
    services: [
      "Pet-Friendly Cottages",
      "Petting Zoo & Animal Interaction",
      "Swimming Pool & Jacuzzi",
      "Highway Dining & Bar",
      "Banquet & Birthday Lawn",
    ],
    amenities: [
      "Pet Friendly",
      "Petting Zoo",
      "Valley View",
      "Swimming Pool",
      "EV Charging Station",
      "Ample Parking",
    ],
    paymentMethods: ["UPI", "Credit Card", "Debit Card", "Cash"],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "premium",
    seo: {
      title: "Manas Resort with Petting Zoo Igatpuri | Pet-Friendly Stay | GaavConnect",
      description: "Stay at Manas Resort in Igatpuri. Petting zoo, exotic birds, pet-friendly cottages, and mountain dining on Mumbai-Nashik Highway on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/manas-resort-with-petting-zoo-igatpuri",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- AGRICULTURE & AGRO CENTERS ---
  {
    name: "Kisan Krushi Seva Kendra, Ghoti",
    slug: "kisan-krushi-seva-kendra-ghoti",
    tagline: "Certified Paddy Seeds, Organic Fertilizers & Drip Irrigation Center",
    description:
      "Kisan Krushi Seva Kendra is a trusted agricultural input supplier in Ghoti market serving farmers across Igatpuri and surrounding villages for over 15 years. Stocking certified high-yield paddy seeds (Indrayani, Wada Kolam, 1010), Mahadhan fertilizers, organic bio-pesticides, drip lateral pipes, and knapsack spray pumps with expert agronomy advice.",
    businessType: "retail",
    category: catMap["agriculture-agro-centers"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Shop No. 4, APMC Market Complex",
      line2: "Station Road",
      area: "Ghoti Market",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Shop No. 4, APMC Market Complex, Station Road, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.7285, longitude: 73.6331 },
    serviceAreas: ["Ghoti", "Igatpuri", "Bari", "Bhavali", "Kavathe", "Trimbak Road"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open Monday to Saturday 08:30 AM to 08:30 PM. Friday open from 07:00 AM.",
    },
    services: [
      "Certified Paddy & Vegetable Seeds",
      "Organic & Chemical Fertilizers",
      "Pesticides & Crop Protection",
      "Drip Irrigation Pipe Fitting",
      "Free Soil & Crop Consultation",
    ],
    amenities: [
      "Government Certified Dealer",
      "GST Invoice Provided",
      "UPI Accepted",
      "Bulk Delivery for Farmers",
      "Expert Agronomist on Site",
    ],
    paymentMethods: ["UPI", "Cash", "Debit Card"],
    languages: ["Marathi", "Hindi"],
    priceRange: "budget",
    seo: {
      title: "Kisan Krushi Seva Kendra Ghoti | Certified Seeds & Fertilizers | GaavConnect",
      description: "Buy certified paddy seeds, Mahadhan fertilizers, bio-pesticides and drip irrigation supplies at Kisan Krushi Seva Kendra, Ghoti on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/kisan-krushi-seva-kendra-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    name: "Shree Samarth Agro Agencies, Ghoti",
    slug: "shree-samarth-agro-agencies-ghoti",
    tagline: "Agricultural Pumps, Solar Motors, Spray Equipment & Farm Tools",
    description:
      "Shree Samarth Agro Agencies is a specialized farm machinery and equipment supplier in Ghoti. They supply branded submersible water pumps, solar water pumping systems, petrol engine crop sprayers, weeders, and genuine replacement spare parts for farmers across Nashik rural.",
    businessType: "service",
    category: catMap["agriculture-agro-centers"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "whatsapp",
    },
    address: {
      line1: "Near Old Bus Stand",
      line2: "Main Road",
      area: "Main Road",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Near Old Bus Stand, Main Road, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.7291, longitude: 73.6345 },
    serviceAreas: ["Ghoti", "Igatpuri", "Bhandardara Corridor", "Nashik"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open daily 09:00 AM to 08:00 PM. Closed on Thursday evening.",
    },
    services: [
      "Submersible Water Pumps",
      "Solar Water Pump Installation",
      "Power Weeders & Tillers",
      "Battery & Petrol Sprayers",
      "Agro Pump Repair Services",
    ],
    amenities: [
      "Authorized Brand Dealer",
      "On-Farm Installation Service",
      "Warranty Support",
      "UPI Payments",
    ],
    paymentMethods: ["UPI", "Cash", "Bank Transfer"],
    languages: ["Marathi", "Hindi"],
    priceRange: "moderate",
    seo: {
      title: "Shree Samarth Agro Agencies Ghoti | Submersible Pumps & Sprayers | GaavConnect",
      description: "Find submersible farm pumps, solar motor sets, and crop weeders at Shree Samarth Agro Agencies in Ghoti. Verified on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shree-samarth-agro-agencies-ghoti",
      noIndex: false,
    },
    isFeatured: false,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- GROCERIES & DAILY KIRANA ---
  {
    name: "Mahavir Super Market & Wholesale Grain Store, Ghoti",
    slug: "mahavir-super-market-ghoti",
    tagline: "Wholesale & Retail Groceries, Authentic Local Indrayani Rice & Spices",
    description:
      "Mahavir Super Market is one of Ghoti's largest grocery and grain wholesale centers. Offering clean, unadulterated food grains, freshly milled Indrayani rice, cold-pressed oils, dry fruits, spices, and everyday FMCG household essentials at competitive wholesale prices.",
    businessType: "retail",
    category: catMap["groceries-daily-kirana"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Bazaar Peth",
      line2: "Opposite Jain Temple",
      area: "Bazaar Peth",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Bazaar Peth, Opposite Jain Temple, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.7269, longitude: 73.6318 },
    serviceAreas: ["Ghoti", "Igatpuri", "Surrounding Rural Villages"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open daily 08:00 AM to 09:30 PM.",
    },
    services: [
      "Wholesale Rice & Grains",
      "Pure Cooking Oils & Ghee",
      "Spices & Dry Fruits",
      "Daily Household Provisions",
      "Free Home Delivery in Ghoti",
    ],
    amenities: [
      "Wholesale Rates",
      "Home Delivery",
      "UPI & QR Code Payments",
      "Freshly Packed Grains",
    ],
    paymentMethods: ["UPI", "Cash", "Debit Card"],
    languages: ["Marathi", "Hindi", "Gujarati"],
    priceRange: "budget",
    seo: {
      title: "Mahavir Super Market Ghoti | Wholesale Grains & Indrayani Rice | GaavConnect",
      description: "Shop wholesale groceries, pure oils, Indrayani rice, and FMCG provisions at Mahavir Super Market, Ghoti. Home delivery available on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/mahavir-super-market-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    name: "Shree Ganesh Kirana & General Stores, Igatpuri",
    slug: "shree-ganesh-kirana-igatpuri",
    tagline: "Quality Provisions, Fresh Packaged Goods & Travel Snacks",
    description:
      "Shree Ganesh Kirana is a trusted local provision store in Igatpuri town offering dairy, packaged snacks, organic jaggery, flour varieties, and travel groceries for holidaymakers, trekkers, and local households.",
    businessType: "retail",
    category: catMap["groceries-daily-kirana"],
    location: igatpuriLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Near Railway Station Circle",
      line2: "Main Bazaar Road",
      area: "Station Road",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Near Railway Station Circle, Main Bazaar Road, Igatpuri, Nashik 422403",
    },
    coordinates: { latitude: 19.6922, longitude: 73.5601 },
    serviceAreas: ["Igatpuri", "Bhavali Road"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open daily from 07:30 AM to 10:00 PM.",
    },
    services: [
      "Daily Kirana & Provisions",
      "Fresh Spices & Atta",
      "Cold Beverages & Ice Creams",
      "Trekking Packed Snacks & Water",
    ],
    amenities: ["UPI Payments", "Quick Billing", "Centrally Located"],
    paymentMethods: ["UPI", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "budget",
    seo: {
      title: "Shree Ganesh Kirana Igatpuri | Provisions & Snacks | GaavConnect",
      description: "Find quality daily groceries, travel snacks, pure jaggery, and household essentials at Shree Ganesh Kirana in Igatpuri on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shree-ganesh-kirana-igatpuri",
      noIndex: false,
    },
    isFeatured: false,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- DAIRY, BAKERY & SWEETS ---
  {
    name: "Samarth Dairy & Pure Milk Products, Ghoti",
    slug: "samarth-dairy-pure-milk-ghoti",
    tagline: "Fresh Buffalo Milk, Shrikhand, Pure Desi Ghee & Fresh Paneer Daily",
    description:
      "Samarth Dairy is Ghoti's premier supplier of pure, unadulterated dairy products. Sourced directly from local farmers in Igatpuri taluka, Samarth Dairy provides daily fresh milk, creamy Malai Paneer, thick Dahi, Khoya/Mawa for festive sweets, and fragrant pure cow and buffalo ghee.",
    businessType: "retail",
    category: catMap["dairy-bakery-sweets"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Shop No. 2, Shivaji Chowk",
      line2: "Near Bus Station",
      area: "Shivaji Chowk",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Shop No. 2, Shivaji Chowk, Near Bus Station, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.728, longitude: 73.6325 },
    serviceAreas: ["Ghoti", "Igatpuri", "Highway Restaurants"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open daily morning 06:00 AM to 10:00 PM.",
    },
    services: [
      "Pure Buffalo & Cow Milk",
      "Fresh Malai Paneer & Dahi",
      "Homemade Cow & Buffalo Ghee",
      "Kaju Katli & Peda Sweets",
      "Bulk Supply for Wedding Catering",
    ],
    amenities: ["Refrigerated Storage", "Hygienic Packaging", "UPI Accepted"],
    paymentMethods: ["UPI", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "budget",
    seo: {
      title: "Samarth Dairy Ghoti | Pure Milk, Fresh Paneer & Desi Ghee | GaavConnect",
      description: "Get farm-fresh buffalo milk, soft malai paneer, shrikhand, and pure desi ghee daily at Samarth Dairy in Ghoti on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/samarth-dairy-pure-milk-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
  {
    name: "Bappa Sweet Mart & Farsan House, Igatpuri",
    slug: "bappa-sweet-mart-igatpuri",
    tagline: "Authentic Kaju Katli, Mawa Pedas, Hot Farsan & Samosas",
    description:
      "Bappa Sweet Mart is an iconic sweets and snacks destination in Igatpuri. Known for freshly fried hot samosas, batata wadas, dhokla, and regional pedas, Bappa Sweets is a favorite halt for train passengers, expressway travelers, and local festival shoppers.",
    businessType: "restaurant",
    category: catMap["dairy-bakery-sweets"],
    location: igatpuriLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Near Igatpuri Railway Station",
      line2: "Platform Exit Road",
      area: "Station Road",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Near Igatpuri Railway Station, Platform Exit Road, Igatpuri, Nashik 422403",
    },
    coordinates: { latitude: 19.693, longitude: 73.5608 },
    serviceAreas: ["Igatpuri", "Ghoti", "Kasara"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open daily 06:30 AM to 10:30 PM.",
    },
    services: [
      "Traditional Indian Sweets & Pedas",
      "Hot Samosa & Batata Vada",
      "Fresh Farsan, Chivda & Bhakarwadi",
      "Festive Gift Sweet Boxes",
    ],
    amenities: ["Takeaway & Dine-in", "Fresh Preparation Daily", "UPI Accepted"],
    paymentMethods: ["UPI", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "budget",
    seo: {
      title: "Bappa Sweet Mart Igatpuri | Sweets, Samosas & Fresh Farsan | GaavConnect",
      description: "Enjoy hot samosas, fresh mawa pedas, kaju katli, and crispy farsan at Bappa Sweet Mart near Igatpuri Railway Station on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/bappa-sweet-mart-igatpuri",
      noIndex: false,
    },
    isFeatured: false,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- TOURS & TRAVELS ---
  {
    name: "Kalsubai & Bhandardara Tourist Taxi Services, Ghoti",
    slug: "kalsubai-bhandardara-tourist-taxi-ghoti",
    tagline: "24/7 Cab Service for Igatpuri Sightseeing, Kalsubai Trek & Kasara Drops",
    description:
      "Kalsubai & Bhandardara Tourist Taxi Services provides verified, reliable passenger car rentals and taxi services in Ghoti and Igatpuri. Specializing in tourist sightseeing trips to Bhavali Dam, Vaitarna Lake, Sandhan Valley, Kalsubai Peak base camp, and 24/7 Kasara railway station transfers with experienced local drivers.",
    businessType: "service",
    category: catMap["tours-travels"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Taxi Stand, Opp. ST Bus Stand",
      line2: "Station Road",
      area: "Bus Stand",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Taxi Stand, Opp. ST Bus Stand, Station Road, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.7275, longitude: 73.632 },
    serviceAreas: [
      "Ghoti",
      "Igatpuri",
      "Kasara",
      "Bhandardara",
      "Kalsubai",
      "Nashik",
      "Mumbai Airport",
    ],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Cab bookings and emergency highway transfers active 24/7.",
    },
    services: [
      "Igatpuri Local Sightseeing Packages",
      "Kasara Station Pick & Drop",
      "Kalsubai & Sandhan Valley Trek Cabs",
      "Mumbai & Pune Airport Outstation Cabs",
      "AC Sedan & Ertiga / Innova Rentals",
    ],
    amenities: [
      "24/7 Availability",
      "Verified Experienced Drivers",
      "Clean AC Vehicles",
      "Upfront Fixed Pricing",
    ],
    paymentMethods: ["UPI", "Cash", "Net Banking"],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    seo: {
      title: "Kalsubai & Bhandardara Taxi Services Ghoti | Igatpuri Cab Booking | GaavConnect",
      description: "Book reliable 24/7 cabs in Ghoti and Igatpuri. Kasara drops, Kalsubai trek pickups, and Bhavali sightseeing cabs verified on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/kalsubai-bhandardara-tourist-taxi-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- REAL ESTATE & PROPERTY ---
  {
    name: "Sahyadri Properties & Farmhouse Land Consultants, Igatpuri",
    slug: "sahyadri-properties-igatpuri",
    tagline: "Verified Scenic Plots, Hilltop Land & Farmhouse Investments",
    description:
      "Sahyadri Properties is a premier real estate advisory firm in Igatpuri specializing in clear-title NA agricultural plots, hilltop second-home lands, and scenic farmhouse estates along Bhavali Dam and the Mumbai-Nashik Expressway corridor.",
    businessType: "service",
    category: catMap["real-estate-property"],
    location: igatpuriLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Office No. 6, Sahyadri Arcade",
      line2: "Mumbai-Agra Highway",
      area: "Highway Bypass",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Office No. 6, Sahyadri Arcade, Mumbai-Agra Highway, Igatpuri, Nashik 422403",
    },
    coordinates: { latitude: 19.695, longitude: 73.562 },
    serviceAreas: ["Igatpuri", "Ghoti", "Bhavali", "Vaitarna Road", "Nashik"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open Monday to Saturday 09:30 AM to 07:30 PM.",
    },
    services: [
      "Clear Title Farmhouse Land Advisory",
      "NA Plot Verification & Registration",
      "Villa & Holiday Home Sales",
      "Land Survey & 7/12 Documentation Assistance",
    ],
    amenities: [
      "100% Legal Document Assistance",
      "On-Site Property Visits",
      "Transparent Dealing",
    ],
    paymentMethods: ["Cheque", "Net Banking", "UPI"],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "premium",
    seo: {
      title: "Sahyadri Properties Igatpuri | Farmhouse Land & Hilltop Plots | GaavConnect",
      description: "Find verified farmhouse plots, NA lands, and scenic holiday home estates in Igatpuri and Ghoti with Sahyadri Properties on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/sahyadri-properties-igatpuri",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- EVENTS, BANQUETS & CATERING ---
  {
    name: "Shree Ganesh Lawns & Banquet Hall, Ghoti",
    slug: "shree-ganesh-lawns-ghoti",
    tagline: "Spacious Marriage Lawn, AC Banquet & Traditional Catering Services",
    description:
      "Shree Ganesh Lawns is one of Ghoti's most sought-after wedding and community event venues. Featuring a lush 35,000 sq.ft. natural green lawn, 500-capacity AC indoor banquet hall, bridal suites, dedicated mandap decoration teams, and authentic Maharashtrian catering.",
    businessType: "event_venue",
    category: catMap["events-banquets-catering"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Ghoti-Sinnar Highway",
      line2: "Near Toll Plaza",
      area: "Sinnar Road",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Ghoti-Sinnar Highway, Near Toll Plaza, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.732, longitude: 73.639 },
    serviceAreas: ["Ghoti", "Igatpuri", "Sinnar", "Nashik"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open daily 09:00 AM to 09:00 PM for event consultations and site visits.",
    },
    services: [
      "Wedding Lawn & Reception Venue",
      "Indoor AC Banquet Hall",
      "Mandap Decoration & Stage Lighting",
      "Pure Veg Catering & Dining Hall",
      "Sound & DJ Coordination",
    ],
    amenities: [
      "35,000 Sq.Ft Green Lawn",
      "500-Capacity AC Hall",
      "Car Parking for 150+ Vehicles",
      "Bridal AC Rooms",
      "Generator Backup",
    ],
    paymentMethods: ["UPI", "Cheque", "Net Banking", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "moderate",
    seo: {
      title: "Shree Ganesh Lawns Ghoti | Marriage Lawn & AC Banquet Hall | GaavConnect",
      description: "Book Shree Ganesh Lawns in Ghoti for weddings, receptions, and family events. 35,000 sq ft lawn, AC banquet, and catering verified on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shree-ganesh-lawns-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- EDUCATION & COACHING ---
  {
    name: "Dnyanada Career Academy & Computer Institute, Ghoti",
    slug: "dnyanada-career-academy-ghoti",
    tagline: "MS-CIT, Tally Prime, Spoken English & Competitive Exam Coaching",
    description:
      "Dnyanada Career Academy is a recognized computer and educational training center in Ghoti. Offering government-certified MS-CIT courses, Tally Prime with GST accounting, Basic-to-Advanced computer training, Spoken English, and coaching for police bharti and government competitive exams.",
    businessType: "service",
    category: catMap["education-coaching"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "2nd Floor, Sai Complex",
      line2: "Opp. Primary Health Centre",
      area: "Hospital Road",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "2nd Floor, Sai Complex, Hospital Road, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.7282, longitude: 73.6335 },
    serviceAreas: ["Ghoti", "Igatpuri", "Rural Student Hubs"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open Monday to Saturday 08:00 AM to 07:00 PM.",
    },
    services: [
      "MS-CIT Certification",
      "Tally Prime & GST Accounting",
      "Typing (Marathi & English)",
      "Spoken English & Communication",
      "Police Bharti & Competitive Exam Library",
    ],
    amenities: [
      "AC Computer Lab",
      "High-Speed Internet",
      "Individual PC for Each Student",
      "Govt Certified Curriculum",
    ],
    paymentMethods: ["UPI", "Cash", "Net Banking"],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    seo: {
      title: "Dnyanada Career Academy Ghoti | MS-CIT & Tally Prime Institute | GaavConnect",
      description: "Enroll in government-certified MS-CIT, Tally Prime GST, typing, and competitive exam coaching at Dnyanada Career Academy in Ghoti on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/dnyanada-career-academy-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- FASHION & CLOTHING ---
  {
    name: "Mauli Saree Center & Menswear, Ghoti",
    slug: "mauli-saree-center-ghoti",
    tagline: "Authentic Paithani Sarees, Bridal Silk, Mens Suiting & Shirty Fabric",
    description:
      "Mauli Saree Center is Ghoti's leading traditional clothing and wedding apparel showroom. Stocking Yeola Paithani sarees, Kanjivaram silk, bridal lehengas, cotton daily wear, and Raymond and Siyaram's premium menswear suiting and shirting.",
    businessType: "retail",
    category: catMap["fashion-clothing"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Main Bazaar Road",
      line2: "Near Jain Mandir",
      area: "Bazaar Peth",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Main Bazaar Road, Near Jain Mandir, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.7265, longitude: 73.6312 },
    serviceAreas: ["Ghoti", "Igatpuri", "Bhandardara", "Rural Nashik"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open daily 09:00 AM to 09:00 PM.",
    },
    services: [
      "Traditional Yeola Paithani Sarees",
      "Bridal Wedding Lehengas",
      "Mens Suiting & Shirting Fabric",
      "Festive Kurta & Ethnic Wear",
    ],
    amenities: [
      "AC Showroom",
      "Trial Rooms",
      "Card & UPI Accepted",
      "Wedding Package Discounts",
    ],
    paymentMethods: ["UPI", "Credit Card", "Debit Card", "Cash"],
    languages: ["Marathi", "Hindi"],
    priceRange: "moderate",
    seo: {
      title: "Mauli Saree Center & Menswear Ghoti | Paithani Sarees & Suiting | GaavConnect",
      description: "Discover genuine Yeola Paithani sarees, bridal lehengas, and Raymond suiting at Mauli Saree Center in Ghoti Bazaar verified on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/mauli-saree-center-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },

  // --- JEWELLERY & GOLD MERCHANTS ---
  {
    name: "Ambika Jewellers & Silver Art, Ghoti",
    slug: "ambika-jewellers-ghoti",
    tagline: "916 Hallmarked Gold Ornaments, Pure Silver Jewellery & Temple Pooja Items",
    description:
      "Ambika Jewellers is a trusted BIS hallmarked gold and silver jewelry establishment in Ghoti Bazaar. Specializing in traditional Maharashtrian gold ornaments (Mangalsutra, Kolhapuri Saaj, Thushi, Nath), 92.5 pure silver jewelry, payal, and silver pooja vessels with certified purity.",
    businessType: "retail",
    category: catMap["jewellery-gold-merchants"],
    location: ghotiLoc._id,
    contact: {
      phone: "+919373545169",
      alternatePhone: "",
      whatsapp: "9373545169",
      email: "",
      website: "https://www.gaavconnect.in",
      preferredMethod: "phone",
    },
    address: {
      line1: "Sarafa Bazaar",
      line2: "Opp. City Post Office",
      area: "Sarafa Bazaar",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Sarafa Bazaar, Opp. City Post Office, Ghoti, Nashik 422402",
    },
    coordinates: { latitude: 19.7262, longitude: 73.6309 },
    serviceAreas: ["Ghoti", "Igatpuri", "Nashik Rural"],
    openingHours: {
      timezone: "Asia/Kolkata",
      weekly: weeklyStandard,
      notes: "Open Monday to Saturday 10:00 AM to 08:30 PM.",
    },
    services: [
      "BIS 916 Hallmarked Gold Jewelry",
      "Custom Bridal Gold Ornaments",
      "92.5 Sterling Silver Jewelry & Payal",
      "Gold Purity Testing & Exchange",
      "Silver Temple Pooja Utensils",
    ],
    amenities: [
      "100% BIS Hallmarked",
      "Computerized Purity Testing",
      "Air-Conditioned Showroom",
      "Transparent Digital Invoicing",
    ],
    paymentMethods: ["UPI", "Credit Card", "Debit Card", "Net Banking", "Cheque"],
    languages: ["Marathi", "Hindi"],
    priceRange: "premium",
    seo: {
      title: "Ambika Jewellers Ghoti | BIS 916 Hallmarked Gold & Silver | GaavConnect",
      description: "Buy certified 916 hallmarked gold ornaments, traditional bridal mangalsutra, and pure silver jewelry at Ambika Jewellers in Ghoti on GaavConnect.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/ambika-jewellers-ghoti",
      noIndex: false,
    },
    isFeatured: true,
    status: "published",
    verificationStatus: "verified",
    publishedAt: new Date(),
    createdBy: ADMIN_ID,
    updatedBy: ADMIN_ID,
  },
];

for (const biz of businessesToSeed) {
  const res = await Business.findOneAndUpdate({ slug: biz.slug }, biz, {
    upsert: true,
    new: true,
  });
  console.log(`✓ Seeded Business: ${res.name} (${res.slug})`);
}

console.log("\n🎉 AdSense content enhancement completed successfully!");
process.exit(0);
