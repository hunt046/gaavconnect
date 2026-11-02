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
    name: "Viru Da Dhaba",
    slug: "viru-da-dhaba-igatpuri",
    tagline: "Authentic Punjabi Dhaba, Tandoori Delicacies & Family Dining on NH-160",
    locationSlug: "igatpuri",
    establishedYear: 2014,
    businessType: "restaurant",
    description: `Viru Da Dhaba is one of the most celebrated and highly-reviewed highway dhabas on the Mumbai–Nashik Expressway (NH-160) corridor near Bortembhe, Igatpuri. Blending authentic highway dhaba charisma with a spacious, hygienic family-friendly atmosphere, it serves thousands of intercity motorists, weekend holidaymakers, and food enthusiasts traveling between Mumbai, Igatpuri, and Nashik.

The kitchen is renowned for its rich North Indian and Punjabi gastronomy, featuring signature Butter Chicken, Paneer Lababdar, Dal Makhani, Chicken Tikka, and charcoal-baked Tandoori Rotis and Naans. Additionally, Viru Da Dhaba features a dedicated Mumbai Street Food Corner serving hot Vada Pav, Pav Bhaji, Chaat, and refreshing Sweet Punjabi Lassi.

Facilities include both an air-conditioned family indoor dining hall and an expansive open-air garden seating section, ample highway parking accommodating private cars and tourist buses, hygienic restrooms, and seamless UPI and card payment options.`,
    contact: {
      phone: "+919137602652",
      alternatePhone: "",
      whatsapp: "919137602652",
      email: "",
      website: "https://virudadhaba.in",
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
          url: "https://maps.google.com/?q=19.7125,73.5510"
        }
      ]
    },
    address: {
      line1: "Mumbai–Nashik Expressway (Mumbai-Agra National Highway)",
      line2: "Bortembhe, Takeghoti",
      area: "Bortembhe",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Mumbai–Nashik Expressway, Bortembhe, Takeghoti, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7125,
      longitude: 73.5510
    },
    serviceAreas: [
      "Igatpuri",
      "Bortembhe",
      "Takeghoti",
      "Ghoti",
      "NH-160 Mumbai-Nashik Expressway"
    ],
    openingHours: HOURS_DAY("10:00", "23:30", "Open daily 10:00 AM to 11:30 PM with continuous kitchen and family dining service."),
    services: [
      "Authentic Punjabi Cuisine",
      "Tandoori Starters & Kebabs",
      "Signature Butter Chicken & Mughlai Mains",
      "Mumbai Street Food Corner",
      "AC Family Dining Section",
      "Open-Air Garden Dining",
      "Highway Express Takeaway"
    ],
    amenities: [
      "Air-Conditioned Indoor Dining",
      "Open Lawn Garden Seating",
      "Spacious Car & Bus Parking",
      "Clean Ladies & Gents Restrooms",
      "UPI & Credit/Debit Card POS",
      "Family Friendly Atmosphere",
      "Pure RO Drinking Water"
    ],
    priceRange: "moderate",
    internalNotes: "Verified premier highway dhaba on NH-160 Bortembhe Igatpuri. Real photo to be uploaded by admin.",
    seo: {
      title: "Viru Da Dhaba Igatpuri | Famous Punjabi Highway Dhaba on NH-160",
      description: "Visit Viru Da Dhaba on Mumbai–Nashik Highway (NH-160) near Igatpuri. Authentic Punjabi curries, butter chicken, tandoori, garden seating, clean restrooms & parking.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/viru-da-dhaba-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Hotel Greenland Pure Veg Family Restaurant",
    slug: "hotel-greenland-pure-veg-igatpuri",
    tagline: "100% Pure Veg Highway Family Dining, South Indian Breakfast & Thalis",
    locationSlug: "igatpuri",
    establishedYear: 2011,
    businessType: "restaurant",
    description: `Hotel Greenland Pure Veg Family Restaurant is the most trusted and popular 100% pure vegetarian highway restaurant along the Mumbai–Nashik National Highway (NH-160) at Talegaon, Igatpuri. Situated right near the Mahindra & Mahindra plant, it has served as a preferred family breakfast, lunch, and dinner destination for over a decade.

The restaurant features a strictly vegetarian kitchen offering early-morning South Indian breakfast specialties including crisp Masala Dosas, Medu Vada, Idli Sambar, and filter coffee. For lunch and dinner, guests enjoy extensive North Indian Punjabi gravies, Paneer Butter Masala, Kaju Curry, Maharashtrian Misal Pav, and nutritious multi-course vegetarian thalis. Jain food preparations without onion and garlic are gladly accommodated upon request.

Greenland provides modern air-conditioned family dining halls, spotless restrooms maintained specifically for long-distance highway commuters, a large parking apron with security, and rapid takeaway packaging for motorists heading towards Kasara Ghat or the Samruddhi Expressway.`,
    contact: {
      phone: "+919980831576",
      alternatePhone: "",
      whatsapp: "919980831576",
      email: "",
      website: "https://maps.google.com/?q=19.7001,73.5592",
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
          url: "https://maps.google.com/?q=19.7001,73.5592"
        }
      ]
    },
    address: {
      line1: "Mumbai–Nashik Highway (NH-160), Talegaon",
      line2: "Near Mahindra & Mahindra Plant",
      area: "Talegaon",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Mumbai–Nashik Highway, Talegaon, near Mahindra Plant, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7001,
      longitude: 73.5592
    },
    serviceAreas: [
      "Talegaon",
      "Igatpuri",
      "Ghoti",
      "NH-160 Corridor",
      "Kasara Ghat Approach"
    ],
    openingHours: HOURS_DAY("07:00", "23:00", "Open daily 7:00 AM to 11:00 PM. Early morning breakfast served from 7:00 AM."),
    services: [
      "100% Pure Vegetarian Dining",
      "Early Morning South Indian Breakfast",
      "North Indian Punjabi Curries & Breads",
      "Special Jain Food on Request",
      "Maharashtrian Special Misal Pav",
      "Wholesome Veg Thali Meals",
      "Fast Highway Takeaway Counter"
    ],
    amenities: [
      "Pure Vegetarian Kitchen",
      "AC Family Dining Hall",
      "Spacious Car & Tourist Bus Parking",
      "Hygienic Clean Restrooms",
      "Filter Coffee Counter",
      "UPI & Digital Payments",
      "Wheelchair Accessible Entrance"
    ],
    priceRange: "budget",
    internalNotes: "Verified #1 Pure Veg family restaurant near Mahindra plant Talegaon Igatpuri. Real photo to be uploaded by admin.",
    seo: {
      title: "Hotel Greenland Pure Veg Igatpuri | Best Veg Restaurant NH-160",
      description: "100% Pure Veg family restaurant in Talegaon, Igatpuri on Mumbai-Nashik highway. Breakfast dosas, Jain food, Punjabi curries, thalis, clean restrooms & parking.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/hotel-greenland-pure-veg-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Chakki Bakki Dhaba & Garden Restaurant",
    slug: "chakki-bakki-dhaba-gonde-igatpuri",
    tagline: "Picturesque Garden Dining, Dhaba Style Handi & Family Food Court",
    locationSlug: "igatpuri",
    establishedYear: 2018,
    businessType: "restaurant",
    description: `Chakki Bakki Dhaba & Garden Restaurant is a contemporary highway dining sanctuary located along the Mumbai–Nashik Highway (NH-160) at Gonde Dumala, Igatpuri. Nestled in a scenic locale with the Sahyadri mountains in view, Chakki Bakki has earned widespread acclaim for its charming open-air garden seating, pleasant ambience, and polite, hospitable service.

The menu harmonizes authentic Punjabi highway dhaba flavors with traditional Maharashtrian rustic cooking. Signature dishes include clay-pot Chicken Handi, spicy Mutton Sukka served with fresh hot Jowar and Bajra Bhakri, Paneer Tikka Masala, Veg Kolhapuri, and crispy Tandoori Butter Roti. 

Guests can choose between breezy garden gazebos, charpai seating under string lights, or comfortable indoor dining tables. The property features a children's play corner, extensive parking suitable for private SUVs and tour groups, clean tourist restrooms, and convenient payment methods.`,
    contact: {
      phone: "+917774999661",
      alternatePhone: "",
      whatsapp: "917774999661",
      email: "",
      website: "https://chakkibakki.com",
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
          url: "https://maps.google.com/?q=19.7950,73.6520"
        }
      ]
    },
    address: {
      line1: "Mumbai–Nashik Highway (NH-160), Post Gonde Dumala",
      line2: "Near HPCL Petrol Pump & Hari Om Dhaba",
      area: "Gonde Dumala",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Mumbai–Nashik Highway, near HP Petrol Pump, Gonde Dumala, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7950,
      longitude: 73.6520
    },
    serviceAreas: [
      "Gonde Dumala",
      "Gonde MIDC",
      "Igatpuri",
      "Wadivarhe",
      "NH-160 Mumbai-Nashik Highway"
    ],
    openingHours: HOURS_DAY("07:30", "23:30", "Open daily 7:30 AM to 11:30 PM with all-day breakfast, lunch, and garden dinner service."),
    services: [
      "Open-Air Garden Dining",
      "Charcoal Tandoori Grills & Kebabs",
      "Chicken & Mutton Handi Specialties",
      "Desi Maharashtrian Bhakri Meals",
      "North Indian Gravies & Dal Tadka",
      "Private Gazebo Seating",
      "Highway Express Takeaway"
    ],
    amenities: [
      "Lush Manicured Garden Lawn",
      "Private Gazebo Booths & Charpais",
      "Safe Children's Play Area",
      "Ample Car & Tourist Bus Parking",
      "Clean Ladies & Gents Restrooms",
      "UPI & Credit/Debit Card POS",
      "Scenic Outdoor Mountain Views"
    ],
    priceRange: "moderate",
    internalNotes: "Verified garden dhaba at Gonde Dumala on NH-160 near Igatpuri. Real photo to be uploaded by admin.",
    seo: {
      title: "Chakki Bakki Dhaba Gonde Igatpuri | Garden Restaurant NH-160",
      description: "Enjoy garden dining at Chakki Bakki Dhaba on Mumbai-Nashik Highway, Gonde Igatpuri. Chicken handi, mutton sukka, tandoori, gazebos, parking & kids play area.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/chakki-bakki-dhaba-gonde-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Hari Om Dhaba",
    slug: "hari-om-dhaba-gonde-dumala",
    tagline: "Legendary NH-160 Highway Dhaba, Desi Mutton Handi & Tandoori Specialties",
    locationSlug: "nashik",
    establishedYear: 1998,
    businessType: "restaurant",
    description: `Hari Om Dhaba is an iconic, long-standing highway institution established in 1998 along the Mumbai–Nashik National Highway (NH-160 / Old NH-3) at Post Gonde Dumala. Situated roughly 25 kilometers before Nashik city, Hari Om Dhaba is a legendary pitstop renowned across Western Maharashtra for serving bold, authentic dhaba-style non-vegetarian and vegetarian culinary masterworks.

Specializing in slow-cooked rustic flavors, Hari Om Dhaba is celebrated for its Special Mutton Thali, Gavran Chicken Rassa, spicy Shev Bhaji, and freshly roasted Bajra and Jowar Bhakris. Vegetarian commuters praise the rich Paneer Angara, Veg Kolhapuri, and smoking Dal Fry paired with Ghee Jeera Rice and giant tandoor naans.

Designed with a traditional high-ceiling, open-air ventilated dining pavilion alongside private family booths, it offers rapid turnaround service, extensive parking for heavy SUVs and intercity vehicles, round-the-clock security, and late-night highway dining until midnight.`,
    contact: {
      phone: "+918888304662",
      alternatePhone: "",
      whatsapp: "918888304662",
      email: "",
      website: "https://hariomdhaba.com",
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
          url: "https://maps.google.com/?q=19.7985,73.6572"
        }
      ]
    },
    address: {
      line1: "Post Gonde Dumala, National Highway 160 (Mumbai–Nashik Highway)",
      line2: "Opposite Gonde MIDC Industrial Area",
      area: "Gonde Dumala",
      city: "Nashik",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "National Highway 160, Post Gonde Dumala, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7985,
      longitude: 73.6572
    },
    serviceAreas: [
      "Gonde Dumala",
      "Nashik",
      "Wadivarhe",
      "Igatpuri",
      "NH-160 Highway Corridor"
    ],
    openingHours: HOURS_DAY("10:00", "23:59", "Open daily from 10:00 AM until Midnight for lunch, dinner, and late-night highway dining."),
    services: [
      "Authentic Highway Dhaba Food",
      "Desi Mutton Thali & Chicken Rassa",
      "Maharashtrian Shev Bhaji & Pithla Bhakri",
      "Clay Oven Tandoori Rotis & Naan",
      "Veg Kolhapuri & Dal Tadka",
      "Late-Night Highway Meals",
      "Express Highway Takeaway"
    ],
    amenities: [
      "Traditional High-Ceiling Dining Pavilion",
      "Family Dining Booths",
      "Expansive Bus & Heavy Vehicle Parking",
      "Clean Highway Washrooms",
      "UPI & Cash Acceptance",
      "Fast Service for Express Travelers",
      "Open Till Midnight"
    ],
    priceRange: "budget",
    internalNotes: "Verified legendary highway dhaba at Gonde Dumala on NH-160. Real photo to be uploaded by admin.",
    seo: {
      title: "Hari Om Dhaba Gonde Nashik | Famous Highway Dhaba on NH-160",
      description: "Legendary Hari Om Dhaba on Mumbai–Nashik Highway, Gonde Dumala. Iconic mutton handi, chicken rassa, bhakri, tandoori rotis, late-night dining & parking.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/hari-om-dhaba-gonde-dumala",
      noIndex: false
    }
  },
  {
    name: "Hotel Sai Darbar Dhaba",
    slug: "hotel-sai-darbar-dhaba-ghoti",
    tagline: "Desi Dhaba Flavors, Gavran Chicken Handi & Quick Highway Meals at Ghoti Phata",
    locationSlug: "ghoti",
    establishedYear: 2016,
    businessType: "restaurant",
    description: `Hotel Sai Darbar Dhaba is a vibrant, locally cherished highway dhaba situated right at the strategic crossroads of the Nagpur–Aurangabad–Mumbai Highway junction at Ghoti Budruk (Ghoti Phata). Because Ghoti Phata serves as the crucial tri-junction connecting Mumbai, Nashik, Sinnar, and Shirdi, Sai Darbar Dhaba is a premier culinary transit point for motorists.

The dhaba prides itself on unpretentious, authentic rural Maharashtrian hospitality and piquant local spices. Best-selling dishes include authentic Gavran Country Chicken Handi, spicy Mutton Sukka, Baingan Bharta, Chana Masala, and hot Dal Khichdi Tadka served with piping hot Jowar and Bajra Bhakris. Early travelers also stop for energizing highway cutting chai and quick breakfast snacks.

Amenities include a dedicated family dining room with privacy partitions, quick-service roadside pull-in parking, clean washrooms, swift food packaging for travelers on tight schedules, and full UPI digital payment acceptance.`,
    contact: {
      phone: "+919373789301",
      alternatePhone: "",
      whatsapp: "919373789301",
      email: "",
      website: "https://maps.google.com/?q=19.7280,73.6190",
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
          url: "https://maps.google.com/?q=19.7280,73.6190"
        }
      ]
    },
    address: {
      line1: "Nagpur–Aurangabad–Mumbai Highway Junction",
      line2: "Ghoti Budruk, near Ghoti Phata",
      area: "Ghoti Budruk",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Nagpur–Aurangabad–Mumbai Highway Junction, Ghoti Budruk, Ghoti Phata, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7280,
      longitude: 73.6190
    },
    serviceAreas: [
      "Ghoti",
      "Ghoti Phata",
      "Ghoti Budruk",
      "Sinnar Road",
      "Samruddhi Mahamarg Interchange"
    ],
    openingHours: HOURS_DAY("09:00", "23:30", "Open daily 9:00 AM to 11:30 PM serving continuous breakfast, lunch, and dinner."),
    services: [
      "Desi Maharashtrian Dhaba Food",
      "Gavran Country Chicken Handi & Sukka",
      "Mutton Handi with Hot Bhakri",
      "Traditional Baingan Bharta & Pithla",
      "Dal Khichdi Tadka & Jeera Rice",
      "Highway Cutting Chai & Breakfast",
      "Express Highway Food Parcel"
    ],
    amenities: [
      "Family Dining Hall with Partitions",
      "Direct Highway Frontage & Drive-In Parking",
      "Quick Car Parking",
      "Clean Tourist Washrooms",
      "UPI Digital Payments",
      "Authentic Rural Hospitality"
    ],
    priceRange: "budget",
    internalNotes: "Verified local dhaba at Ghoti Phata junction on NH-160. Real photo to be uploaded by admin.",
    seo: {
      title: "Hotel Sai Darbar Dhaba Ghoti | Highway Dining at Ghoti Phata",
      description: "Hotel Sai Darbar Dhaba at Ghoti Phata junction. Authentic Maharashtrian gavran chicken handi, mutton sukka, bhakri, family dining, drive-in parking & UPI.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/hotel-sai-darbar-dhaba-ghoti",
      noIndex: false
    }
  }
];

async function seedTop5Restaurants() {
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

seedTop5Restaurants().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

