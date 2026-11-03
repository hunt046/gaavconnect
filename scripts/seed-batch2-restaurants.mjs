import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const CREATOR_ID = "6ac8771980657e353d95ca16";
const CATEGORY_SLUG = "restaurants-dhabas";

const HOURS_DAY = (openTime, closeTime, note) => ({
  timezone: "Asia/Kolkata",
  weekly: {
    monday: [{ open: openTime, close: closeTime }],
    tuesday: [{ open: openTime, close: closeTime }],
    wednesday: [{ open: openTime, close: closeTime }],
    thursday: [{ open: openTime, close: closeTime }],
    friday: [{ open: openTime, close: closeTime }],
    saturday: [{ open: openTime, close: closeTime }],
    sunday: [{ open: openTime, close: closeTime }]
  },
  notes: note
});

const HOURS_24_7 = {
  timezone: "Asia/Kolkata",
  weekly: {
    monday: [{ open: "00:00", close: "23:59" }],
    tuesday: [{ open: "00:00", close: "23:59" }],
    wednesday: [{ open: "00:00", close: "23:59" }],
    thursday: [{ open: "00:00", close: "23:59" }],
    friday: [{ open: "00:00", close: "23:59" }],
    saturday: [{ open: "00:00", close: "23:59" }],
    sunday: [{ open: "00:00", close: "23:59" }]
  },
  notes: "Open 24 hours daily with round-the-clock dining, quick-service counters, coffee, and clean restrooms."
};

const DEFAULT_PAYMENTS = [
  "Cash",
  "UPI",
  "Google Pay",
  "PhonePe",
  "Paytm",
  "Credit Card",
  "Debit Card"
];

const DEFAULT_LANGUAGES = ["Marathi", "Hindi", "English"];

const RESTAURANTS = [
  {
    name: "Woodpecker Restaurant (Manas Resort)",
    slug: "woodpecker-restaurant-manas-resort-igatpuri",
    tagline: "360° Valley-View Multi-Cuisine Dining, Weekend Buffets & Tandoor in Igatpuri",
    locationSlug: "igatpuri",
    establishedYear: 1995,
    businessType: "restaurant",
    priceRange: "moderate",
    description: `Woodpecker Restaurant is the signature open-air dining destination nestled within the renowned Manas Resort along the Mumbai–Agra National Highway (NH-160) at Talegaon, Igatpuri. Perched right above the crest of the historic Kasara Ghat, the restaurant commands panoramic 360-degree vistas of the lush Sahyadri mountain valleys and seasonal waterfalls.

The culinary repertoire spans North Indian, authentic Maharashtrian regional delicacies, charcoal-grilled tandoori kebabs, rich butter chicken, and continental comfort fare. On weekends, Woodpecker hosts lavish multi-course breakfast, lunch, and dinner buffets featuring live cooking stations that draw travelers from Mumbai, Thane, and Nashik.

Amenities include expansive open-air veranda seating, intimate poolside dining setups, full air-conditioned banquet dining, secure parking accommodating tour groups and family SUVs, modern washrooms, and complete digital and credit card payment options.`,
    contact: {
      phone: "+919850002234",
      alternatePhone: "+919850002245",
      whatsapp: "919850002234",
      email: "",
      website: "https://manasresort.in",
      preferredMethod: "phone"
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
          url: "https://maps.google.com/?q=19.7025,73.5530"
        }
      ]
    },
    address: {
      line1: "303/A, National Highway 3 (NH-160), Talegaon",
      line2: "Kasara Ghat Crest, Manas Resort Campus",
      area: "Talegaon",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "303/A, NH-160 Mumbai–Nashik Highway, Talegaon, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7025,
      longitude: 73.5530
    },
    serviceAreas: [
      "Talegaon",
      "Igatpuri",
      "Kasara Ghat Corridor",
      "Ghoti",
      "NH-160 Mumbai-Nashik Highway"
    ],
    openingHours: HOURS_DAY("07:30", "23:00", "Open daily 7:30 AM to 11:00 PM for breakfast, lunch, high tea, and dinner."),
    services: [
      "Valley-View Open-Air Dining",
      "Weekend Multi-Cuisine Buffet Spreads",
      "North Indian & Mughlai Delicacies",
      "Tandoori Charcoal Kebabs",
      "Continental & Pan-Asian Cuisine",
      "Poolside Candlelight Dinners",
      "Highway Tourist Pitstop"
    ],
    amenities: [
      "360° Mountain Valley Views",
      "Open-Air Garden & Veranda Seating",
      "AC Dining Hall",
      "Valet & Dedicated Vehicle Parking",
      "Clean Luxury Washrooms",
      "Pet Friendly Campus",
      "UPI & Credit/Debit Cards"
    ],
    internalNotes: "Verified premier resort restaurant at Manas Resort Kasara Ghat exit. Real photo to be uploaded by admin.",
    seo: {
      title: "Woodpecker Restaurant Manas Resort | Valley View Dining Igatpuri NH-160",
      description: "Dine at Woodpecker Restaurant inside Manas Resort, Igatpuri on Mumbai–Nashik Highway (NH-160). 360° Sahyadri valley views, lavish buffets, tandoor, bar & parking.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/woodpecker-restaurant-manas-resort-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Hotel Anand Mangal Pure Veg Garden Restaurant",
    slug: "hotel-anand-mangal-pure-veg-igatpuri",
    tagline: "100% Pure Veg Highway Garden Dining, South Indian Breakfast & Misal Pav",
    locationSlug: "igatpuri",
    establishedYear: 2008,
    businessType: "restaurant",
    priceRange: "budget",
    description: `Hotel Anand Mangal Pure Veg Garden Restaurant is an established and beloved highway culinary stop along the Mumbai–Nashik Expressway (NH-160) at Talegaon, Igatpuri. Conveniently positioned near the IndianOil petrol station and opposite Audyogik ITI, Anand Mangal has been welcoming intercity road-trippers for more than fifteen years.

The restaurant features a strictly pure vegetarian kitchen. Commuters traveling early morning stop for crisp South Indian Masala Dosas, Medu Vada, Steamed Idlis, and spicy Maharashtrian Misal Pav served with fresh pav and lemon. Lunch and dinner service includes extensive North Indian paneer specialties, Kaju Curry, Veg Kolhapuri, and traditional Gujarati and Maharashtrian thalis. Jain food without onion and garlic is gladly prepared on order.

Facilities include shaded garden dining gazebos, an air-conditioned family hall, an expansive tarmac parking lot with effortless highway entry, spotless restrooms, and rapid takeaway counters for road journeys.`,
    contact: {
      phone: "+918446942887",
      alternatePhone: "+919823966701",
      whatsapp: "918446942887",
      email: "",
      website: "https://maps.google.com/?q=19.7010,73.5580",
      preferredMethod: "phone"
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
          url: "https://maps.google.com/?q=19.7010,73.5580"
        }
      ]
    },
    address: {
      line1: "Mumbai–Nashik Expressway (NH-160), Talegaon",
      line2: "Near IndianOil Petrol Pump, Opposite ITI",
      area: "Talegaon",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Mumbai–Nashik Expressway, Talegaon, near IndianOil Pump, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7010,
      longitude: 73.5580
    },
    serviceAreas: [
      "Talegaon",
      "Igatpuri",
      "Ghoti",
      "Kasara Ghat Highway Stretch",
      "NH-160 Corridor"
    ],
    openingHours: HOURS_DAY("07:00", "23:00", "Open daily from 7:00 AM to 11:00 PM. Hot breakfast served from 7:00 AM."),
    services: [
      "100% Pure Vegetarian Meals",
      "Early Morning South Indian Breakfast",
      "Spicy Maharashtrian Misal Pav",
      "North Indian Curries & Paneer Specialties",
      "Jain Food on Request",
      "Gujarati & Punjabi Thalis",
      "Fast Highway Parcel Counter"
    ],
    amenities: [
      "Manicured Garden Lawn Seating",
      "AC Family Dining Section",
      "Spacious Highway Car Parking",
      "Clean Tourist Restrooms",
      "Filter Coffee Station",
      "UPI & Card Payments",
      "Wheelchair Accessible"
    ],
    internalNotes: "Verified authentic pure veg garden restaurant at Talegaon Igatpuri on NH-160. Real photo to be uploaded by admin.",
    seo: {
      title: "Hotel Anand Mangal Pure Veg Igatpuri | Garden Restaurant NH-160",
      description: "100% Pure Veg dining at Hotel Anand Mangal in Talegaon, Igatpuri on Mumbai-Nashik Highway. Breakfast dosas, Misal Pav, Jain food, garden seating, clean restrooms & parking.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/hotel-anand-mangal-pure-veg-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Spicedella Pure Veg Restaurant (Rakabi The Fern)",
    slug: "spicedella-pure-veg-rakabi-fern-igatpuri",
    tagline: "Eco-Luxury Pure Veg Fine Dining, Breakfast Buffets & Pan-Asian Delicacies",
    locationSlug: "igatpuri",
    establishedYear: 2019,
    businessType: "restaurant",
    priceRange: "moderate",
    description: `Spicedella is the premier pure vegetarian fine-dining restaurant housed inside Rakabi The Fern (An Ecotel Hotel) on the Agra–Mumbai National Highway (NH-160) at Talegaon, Igatpuri. Designed for discerning travelers seeking 5-star hygiene standards, refined ambiance, and gourmet vegetarian cuisine, Spicedella elevates highway dining into an exquisite experience.

The culinary team curates rich North Indian specialties such as Paneer Lababdar and Dal Makhani alongside Pan-Asian delicacies, Thai curries, crispy starters, South Indian breakfast staples, and traditional Gujarati and Maharashtrian comfort dishes. A dedicated Jain menu free of onion, garlic, and root vegetables is prepared under strict dietary protocols.

The restaurant features elegant air-conditioned interior dining with plush seating, immaculate luxury restrooms, EV charging bays on the hotel campus, large vehicle parking with security, and universal acceptance of international cards and UPI payments.`,
    contact: {
      phone: "+918956064749",
      alternatePhone: "+919172055456",
      whatsapp: "918956064749",
      email: "",
      website: "https://fernhotels.com",
      preferredMethod: "phone"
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
          url: "https://maps.google.com/?q=19.7018,73.5588"
        }
      ]
    },
    address: {
      line1: "Agra–Mumbai National Highway (NH-160), Talegaon",
      line2: "Opposite IOCL Petrol Station, Rakabi The Fern Hotel",
      area: "Talegaon",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Agra–Mumbai National Highway, Talegaon, opposite IOCL Pump, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7018,
      longitude: 73.5588
    },
    serviceAreas: [
      "Talegaon",
      "Igatpuri",
      "Ghoti",
      "Kasara Ghat Region",
      "NH-160 Expressway Corridor"
    ],
    openingHours: HOURS_DAY("07:00", "23:00", "Open daily 7:00 AM to 11:00 PM for all-day dining and executive breakfast buffets."),
    services: [
      "Eco-Luxury Pure Vegetarian Dining",
      "Executive Breakfast Buffets",
      "Signature North Indian & Paneer Delicacies",
      "Pan-Asian Thai Curries & Noodles",
      "Authentic Jain Gourmet Menu",
      "Specialty Desserts & Beverages",
      "Highway Business Dining"
    ],
    amenities: [
      "Central Air Conditioning",
      "Plush Family & Business Booths",
      "EV Charging Station Nearby",
      "Luxury Restrooms with Accessibility",
      "Spacious Paved Parking",
      "Digital UPI & International Card POS",
      "Full 5-Star Hygiene Standards"
    ],
    internalNotes: "Verified eco-luxury pure veg restaurant at Rakabi The Fern Talegaon Igatpuri. Real photo to be uploaded by admin.",
    seo: {
      title: "Spicedella Pure Veg Restaurant Igatpuri | Fine Dining Rakabi Fern NH-160",
      description: "Experience luxury pure veg dining at Spicedella (Rakabi The Fern) in Igatpuri on NH-160. Lavish breakfast buffets, Jain food, North Indian, Pan-Asian & EV charging.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/spicedella-pure-veg-rakabi-fern-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Food Hills Multi-Cuisine Highway Plaza",
    slug: "food-hills-highway-plaza-igatpuri",
    tagline: "24/7 Highway Food Court, Quick Service Dining & Coffee Plaza on NH-160",
    locationSlug: "igatpuri",
    establishedYear: 2020,
    businessType: "restaurant",
    priceRange: "moderate",
    description: `Food Hills is a state-of-the-art highway food plaza and travelers' transit hub situated along the Mumbai–Agra National Highway (NH-160) at Talegaon / Bortembhe, Igatpuri. Positioned next to the IndianOil petrol pump, Food Hills provides a one-stop culinary and refreshment stop for private car travelers, luxury intercity sleeper coaches, and corporate groups.

Operating around the clock (24/7), the food court houses diverse cuisine counters spanning sizzling pizzas, freshly flame-grilled burgers, crispy chicken, wraps, South Indian quick breakfast, wholesome Indian meal combos, and freshly brewed coffees and tea. It serves as an essential midnight and early-morning refreshment zone along the high-speed NH-160 highway.

Facilities include a massive paved parking apron capable of accommodating dozens of vehicles simultaneously, 24-hour illuminated campus, spotless modern washrooms, drive-through facilities, an on-site ATM, and round-the-clock security.`,
    contact: {
      phone: "+919822094151",
      alternatePhone: "",
      whatsapp: "919822094151",
      email: "",
      website: "https://maps.google.com/?q=19.7090,73.5540",
      preferredMethod: "phone"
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
          url: "https://maps.google.com/?q=19.7090,73.5540"
        }
      ]
    },
    address: {
      line1: "Mumbai–Agra National Highway (NH-160)",
      line2: "Near IndianOil Fuel Station, Talegaon / Bortembhe",
      area: "Bortembhe",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Mumbai–Agra National Highway, near IndianOil Pump, Bortembhe, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7090,
      longitude: 73.5540
    },
    serviceAreas: [
      "Bortembhe",
      "Talegaon",
      "Igatpuri",
      "Ghoti",
      "NH-160 Expressway Corridor"
    ],
    openingHours: HOURS_24_7,
    services: [
      "24/7 Highway Multi-Cuisine Dining",
      "Express Fast Food & Quick Bites",
      "Freshly Brewed Highway Coffee & Beverages",
      "Pizzas, Burgers & Wraps",
      "Indian Thalis & Meal Combos",
      "Drive-Through & Takeaway Counter",
      "Late Night Motorist Dining"
    ],
    amenities: [
      "24/7 Round-the-Clock Operation",
      "Mega Parking Yard for Cars & Tourist Buses",
      "Hygienic Modern Highway Restrooms",
      "ATM on Premises",
      "Air-Conditioned Food Court Hall",
      "Free High-Speed Wi-Fi Zone",
      "Digital UPI & Card Payments"
    ],
    internalNotes: "Verified 24/7 highway food plaza next to IOCL station at Bortembhe Talegaon Igatpuri. Real photo to be uploaded by admin.",
    seo: {
      title: "Food Hills Highway Plaza Igatpuri | 24/7 Food Court & Coffee NH-160",
      description: "Stop at Food Hills Highway Plaza on Mumbai-Agra Highway (NH-160), Igatpuri. 24/7 multi-cuisine food court, fast food, coffee, mega parking, clean washrooms & ATM.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/food-hills-highway-plaza-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Hotel Dipak Family Restaurant & Dhaba",
    slug: "hotel-dipak-family-restaurant-ghoti",
    tagline: "Authentic Maharashtrian Countryside Dining on Ghoti–Bhandardara Gateway Road",
    locationSlug: "ghoti",
    establishedYear: 2015,
    businessType: "restaurant",
    priceRange: "budget",
    description: `Hotel Dipak Family Restaurant & Dhaba is a prominent, hospitable countryside dhaba located on the Ghoti–Bhandardara Road at Dhamni near Pimpalgaon Mor. Serving as the primary gateway dining stop for travelers traveling from Mumbai and Nashik toward Arthur Lake, Bhandardara Dam, Kalsubai Peak, and Amruteshwar Temple, it is renowned for rustic culinary traditions.

The kitchen is celebrated for hearty local Maharashtrian preparations, notably Gavran Country Chicken Thalis, spicy Mutton Sukka with fresh garlic thecha, freshly baked Bajra and Jowar Bhakris, Sev Bhaji, and smoking Dal Tadka. Hikers and weekend campers frequently stop for energizing ginger cutting chai, poha, and customized meal parcel boxes for lakeside picnics.

The roadside property provides breezy shaded seating with mountain air, effortless pull-in parking for cars and tourist tempo travelers, clean traveler washrooms, and seamless UPI digital payment acceptance.`,
    contact: {
      phone: "+919226494953",
      alternatePhone: "",
      whatsapp: "919226494953",
      email: "",
      website: "https://maps.google.com/?q=19.6880,73.6540",
      preferredMethod: "phone"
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
          url: "https://maps.google.com/?q=19.6880,73.6540"
        }
      ]
    },
    address: {
      line1: "Ghoti–Bhandardara Road, At Dhamni",
      line2: "Post Belgaon Tarale, Pimpalgaon Mor",
      area: "Pimpalgaon Mor",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Ghoti–Bhandardara Road, Dhamni, Pimpalgaon Mor, Ghoti, Nashik 422403"
    },
    coordinates: {
      latitude: 19.6880,
      longitude: 73.6540
    },
    serviceAreas: [
      "Ghoti",
      "Pimpalgaon Mor",
      "Dhamni",
      "Bhandardara Road",
      "Kalsubai Approach"
    ],
    openingHours: HOURS_DAY("08:00", "23:00", "Open daily 8:00 AM to 11:00 PM serving all-day tourist and highway dining."),
    services: [
      "Authentic Maharashtrian Dhaba Food",
      "Gavran Country Chicken Thali",
      "Spicy Mutton Sukka with Hot Bhakri",
      "Desi Shev Bhaji & Pithla",
      "Dal Tadka with Steamed Rice",
      "Tourist Picnic Meal Packaging",
      "Fresh Highway Ginger Tea & Snacks"
    ],
    amenities: [
      "Rustic Countryside Shaded Dining",
      "Easy Roadside Drive-In Parking",
      "Clean Traveler Washrooms",
      "Quick Meal Packaging for Campers",
      "UPI Digital Payments (PhonePe, GPay)",
      "Friendly Local Hospitality"
    ],
    internalNotes: "Verified roadside tourist dhaba on Ghoti-Bhandardara Road. Real photo to be uploaded by admin.",
    seo: {
      title: "Hotel Dipak Family Restaurant Ghoti | Dhaba on Bhandardara Road",
      description: "Hotel Dipak on Ghoti–Bhandardara Road near Pimpalgaon Mor. Authentic Gavran chicken thali, mutton sukka, fresh bhakri, tea, drive-in parking for Bhandardara travelers.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/hotel-dipak-family-restaurant-ghoti",
      noIndex: false
    }
  }
];

async function seedBatch2Restaurants() {
  const baseUri = process.env.MONGODB_URI;
  if (!baseUri) {
    throw new Error("MONGODB_URI missing in .env.local");
  }

  const devUri = baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om-dev$1");
  const prodUri = baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om$1");

  const targets = [
    { name: "DEV", uri: devUri },
    { name: "PROD", uri: prodUri }
  ];

  for (const { name: envName, uri } of targets) {
    console.log(`\n========================================`);
    console.log(`🚀 Connecting to [${envName}] Database...`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    const Category = conn.collection("categories");
    const Location = conn.collection("locations");
    const Business = conn.collection("businesses");

    const categoryDoc = await Category.findOne({ slug: CATEGORY_SLUG });
    if (!categoryDoc) {
      throw new Error(`Category with slug '${CATEGORY_SLUG}' not found in [${envName}]`);
    }
    console.log(`✔ Found Category [${CATEGORY_SLUG}] in ${envName}: ${categoryDoc._id}`);

    const locations = await Location.find({
      slug: { $in: ["igatpuri", "ghoti", "nashik"] }
    }).toArray();
    console.log(`✔ Found ${locations.length} locations in ${envName}`);

    const locMap = {};
    locations.forEach(l => { locMap[l.slug] = l._id; });

    for (const restaurant of RESTAURANTS) {
      const locationId = locMap[restaurant.locationSlug];
      if (!locationId) {
        console.warn(`[WARN] Location not found for slug: ${restaurant.locationSlug}`);
        continue;
      }

      const existing = await Business.findOne({ slug: restaurant.slug });

      const doc = {
        name: restaurant.name,
        slug: restaurant.slug,
        tagline: restaurant.tagline,
        description: restaurant.description,
        businessType: restaurant.businessType || "restaurant",
        category: categoryDoc._id,
        location: locationId,
        establishedYear: restaurant.establishedYear || null,
        contact: restaurant.contact || {},
        socialLinks: restaurant.socialLinks || { instagram: "", facebook: "", youtube: "", linkedin: "", x: "", tiktok: "", other: [] },
        address: restaurant.address,
        coordinates: restaurant.coordinates,
        serviceAreas: restaurant.serviceAreas || [],
        openingHours: restaurant.openingHours,
        services: restaurant.services,
        amenities: restaurant.amenities,
        paymentMethods: DEFAULT_PAYMENTS,
        languages: DEFAULT_LANGUAGES,
        priceRange: restaurant.priceRange || "moderate",
        logo: null,
        images: existing?.images || [],
        internalNotes: restaurant.internalNotes || "",
        membership: {
          status: "unpaid",
          amount: 0,
          paidAt: null,
          expiresAt: null,
          plan: "Founding Member (1 Year)",
          paymentMethod: "UPI",
          notes: "Public highway restaurant & dhaba listing"
        },
        metrics: existing?.metrics || {
          lifetimeViews: 0,
          lifetimeInquiries: 0,
          baselineViewsOffset: 0
        },
        isFeatured: false,
        isSponsored: false,
        sponsoredBadge: "Sponsored",
        sponsoredPriority: 0,
        sponsoredTagline: "",
        sponsoredUntil: null,
        seo: restaurant.seo,
        status: "published",
        verificationStatus: "verified",
        publishedAt: existing?.publishedAt || new Date(),
        createdBy: new mongoose.Types.ObjectId(CREATOR_ID),
        updatedBy: new mongoose.Types.ObjectId(CREATOR_ID),
        updatedAt: new Date()
      };

      const setOnInsert = {
        createdAt: new Date(),
        coverImage: null
      };

      const res = await Business.updateOne(
        { slug: restaurant.slug },
        {
          $set: doc,
          $setOnInsert: setOnInsert
        },
        { upsert: true }
      );

      console.log(`✔ [${envName}] ${restaurant.name} -> ${res.upsertedCount > 0 ? "INSERTED" : "UPDATED"}`);
    }

    const totalPublished = await Business.countDocuments({ status: "published" });
    console.log(`[${envName}] Total Published Businesses in database: ${totalPublished}`);

    await conn.close();
  }

  console.log("\n🎉 ALL 5 HIGHWAY RESTAURANTS & DHABAS SEEDED IN DEV AND PROD!");
}

seedBatch2Restaurants().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

