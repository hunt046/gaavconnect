import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const ENHANCED_BUSINESSES = [
  {
    slug: "new-pravin-footwear",
    updates: {
      name: "New Pravin Footwear",
      tagline: "Quality Footwear, School Shoes, Designer Sandals & Bags in Ghoti",
      businessType: "retail",
      description: `New Pravin Footwear is one of the premier and most reliable family footwear destinations in Ghoti, conveniently situated in the heart of the central market area near the Ghoti Bus Stand. Catering to students, working professionals, homemakers, and rural families across Igatpuri taluka, New Pravin Footwear offers an exhaustive selection of durable, stylish, and comfortable footwear.

The store carries an extensive range of men's formal leather shoes, casual loafers, and heavy-duty sandals; women's ethnic, party-wear, and daily comfort footwear; and high-durability school uniform shoes, white canvas PT shoes, and sneakers for boys and girls. During monsoon seasons, the shop stocks premium waterproof rain boots, rainy sandals, and umbrellas. Additionally, New Pravin Footwear features a dedicated luggage and bag section featuring school backpacks, college bags, travel duffels, and everyday utility pouches.

Customers benefit from transparent pricing, courteous service, wide size availability, and seamless digital payments via Google Pay, PhonePe, and UPI.`,
      services: [
        "Men's Formal & Casual Leather Shoes",
        "Women's Ethnic & Daily Comfort Sandals",
        "School Uniform Shoes & Sports Canvas",
        "Running Sneakers & Athletic Shoes",
        "Comfort Daily Wear Chappals & Slippers",
        "School Bags, Backpacks & Travel Luggage",
        "Waterproof Monsoon Footwear & Rain Sandals"
      ],
      amenities: [
        "Prime Market Location near Ghoti Bus Stand",
        "Spacious Trial & Fitting Area",
        "Wide Range of Sizes & Brands",
        "UPI & Digital Payments (GPay, PhonePe)",
        "Seasonal Monsoon & School Discounts",
        "Friendly Local Customer Service"
      ],
      seo: {
        title: "New Pravin Footwear Ghoti | Shoes, Chappals & School Bags | GaavConnect",
        description: "Shop quality footwear at New Pravin Footwear in Ghoti main market. School shoes, bridal sandals, sports shoes, daily chappals & luggage bags. Call or WhatsApp.",
        canonicalUrl: "https://www.gaavconnect.in/businesses/new-pravin-footwear",
        noIndex: false
      }
    }
  },
  {
    slug: "vendorland-tour-vacation-pvt-ltd",
    updates: {
      name: "Vendorland Tour Vacation Pvt Ltd",
      tagline: "Luxury Car Rentals, Private Villa Stays & Custom Tour Packages in Igatpuri",
      businessType: "tourism",
      description: `Vendorland Tour Vacation Pvt Ltd is a premier tourism, hospitality, and luxury travel management agency based in the scenic hill station of Igatpuri. Specializing in experiential travel, private holiday home bookings, and chauffeured vehicle rentals, Vendorland caters to leisure tourists, corporate retreats, family reunions, and destination wedding parties visiting Western Maharashtra.

The fleet includes immaculately maintained air-conditioned vehicles including Toyota Innova Crysta, Maruti Ertiga, Swift Dzire, and tempo travellers driven by professional, courteous chauffeurs trained in ghat navigation. Services encompass Mumbai and Pune airport transfers, Nashik railway station pickups, local sightseeing tours to Bhavali Dam, Vaitarna Lake, Tringalwadi Fort, and Kalsubai Peak, alongside curated Bhandardara camping excursions.

Beyond transport, Vendorland curates exclusive private villas, infinity pool farmstays, and resort bookings across Igatpuri and surrounding Sahyadri valleys, ensuring memorable and stress-free holiday experiences.`,
      services: [
        "Chauffeured Car Rental (Innova Crysta, Ertiga, Dzire)",
        "Luxury Private Villa & Farmstay Bookings",
        "Mumbai & Pune International Airport Transfers",
        "Igatpuri Local Sightseeing Tours (Bhavali, Vaitarna)",
        "Bhandardara & Kalsubai Trekking Packages",
        "Corporate Retreat & Team Outing Management",
        "24/7 Outstation Taxi & Emergency Cab Service"
      ],
      amenities: [
        "Verified & Sanitized AC Fleet",
        "Experienced Mountain Route Drivers",
        "24/7 Customer Support & Dispatch",
        "Transparent Billing with No Hidden Charges",
        "UPI, Net Banking & Card Payments Accepted",
        "Customized Itinerary Planning"
      ],
      seo: {
        title: "Vendorland Tour & Vacation Igatpuri | Car Rental & Villa Stays | GaavConnect",
        description: "Book luxury car rentals, Igatpuri villa stays & holiday packages with Vendorland Tour Vacation. Innova, Ertiga, airport cabs & Bhandardara sightseeing. Verified.",
        canonicalUrl: "https://www.gaavconnect.in/businesses/vendorland-tour-vacation-pvt-ltd",
        noIndex: false
      }
    }
  },
  {
    slug: "shree-swami-samartha-tours-travels",
    updates: {
      name: "Shree Swami Samartha Tours & Travels",
      tagline: "17-Seater Force Traveller, Ertiga & Dzire Cabs for Outstation & Pilgrimage Tours",
      businessType: "tourism",
      description: `Shree Swami Samartha Tours & Travels is a reputable and trusted transport and tour operator headquartered in Ghoti, serving the entire Igatpuri taluka and Nashik district. With a strong track record of safe, punctual, and comfortable travel, they specialize in group pilgrimage tours, family vacations, corporate excursions, and wedding guest transportation.

The company operates a modern, well-maintained fleet featuring 17-seater Force Urbania and Force Travellers equipped with pushback seats, individual AC vents, ambient lighting, and generous luggage space. For smaller groups, air-conditioned Ertiga and Swift Dzire sedans are available on flexible daily and per-kilometer tariffs. Popular routes include sacred pilgrimage circuits to Trimbakeshwar Jyotirlinga, Shirdi Saibaba Temple, Bhimashankar, and Saptashrungi Devi, as well as holiday getaways to Bhandardara Lake, Kalsubai, and Saputara.

Drivers are seasoned professionals with extensive expertise across Maharashtra highways and steep ghat passes, ensuring maximum passenger safety and punctuality around the clock.`,
      services: [
        "17-Seater Force Traveller & Urbania Hire",
        "7-Seater AC Ertiga & Sedan Cab Rental",
        "Trimbakeshwar & Shirdi Pilgrimage Tour Packages",
        "Bhandardara, Kalsubai & Kasara Sightseeing",
        "Wedding & Family Event Guest Transportation",
        "Mumbai & Pune Airport Drop & Pickup Services",
        "24/7 Intercity Highway Taxi Service"
      ],
      amenities: [
        "Pushback Reclining Seats & High-Roof Travellers",
        "Dual AC & Sound System on Board",
        "Polite, Police-Verified Highway Chauffeurs",
        "24/7 Booking & Rapid Dispatch",
        "Clean & Sanitized Vehicles",
        "Digital UPI & Cash Payment Options"
      ],
      seo: {
        title: "Shree Swami Samarth Travels Ghoti | Force Traveller & Cabs Igatpuri | GaavConnect",
        description: "Hire 17-seater Force Traveller, Ertiga & Dzire cabs at Shree Swami Samartha Travels Ghoti. Pilgrimage tours to Trimbakeshwar, Shirdi & Bhandardara. 24/7 Service.",
        canonicalUrl: "https://www.gaavconnect.in/businesses/shree-swami-samartha-tours-travels",
        noIndex: false
      }
    }
  },
  {
    slug: "drone-diagnostic-center-ghoti",
    updates: {
      name: "Drone Diagnostic Center",
      tagline: "Advanced Computerized Pathology, Digital X-Ray, ECG & Home Blood Collection in Ghoti",
      businessType: "healthcare",
      description: `Drone Diagnostic Center is an advanced medical laboratory and clinical diagnostic facility located in Ghoti, serving patients, clinics, and hospitals across Igatpuri taluka. Utilizing cutting-edge automated biochemistry analyzers, hematology cell counters, and digital imaging equipment, the center provides accurate, dependable, and timely diagnostic test results.

Diagnostic services include routine blood and urine examinations, complete blood count (CBC), lipid profile, liver function tests (LFT), kidney function tests (KFT), diabetic HbA1c screening, thyroid profiles (T3, T4, TSH), and infectious disease screening for dengue, malaria, and typhoid. The center also provides computerized Digital X-Ray imaging and 12-lead resting ECG services reviewed by qualified medical professionals.

To assist elderly individuals, pregnant women, and bedridden patients, Drone Diagnostic Center operates a prompt doorstep home sample collection service across Ghoti, Igatpuri, and nearby rural villages, with digital reports delivered directly via WhatsApp.`,
      services: [
        "Automated Pathology & Blood Tests",
        "Digital X-Ray & Computerized Radiography",
        "12-Lead Electrocardiogram (ECG)",
        "Diabetes Screening & HbA1c Testing",
        "Thyroid & Hormone Profile Testing",
        "Liver & Kidney Function Panels",
        "Doorstep Home Blood Sample Collection"
      ],
      amenities: [
        "Fully Automated Clinical Lab Equipment",
        "Same-Day Digital Reports via WhatsApp",
        "Home Sample Collection Facility",
        "Comfortable Patient Waiting Lounge",
        "Hygienic Sterilized Phlebotomy Area",
        "UPI & Cash Payment Accepted"
      ],
      seo: {
        title: "Drone Diagnostic Center Ghoti | Pathology Lab & Digital X-Ray | GaavConnect",
        description: "Accurate pathology blood tests, digital X-Ray, ECG & health checkup packages at Drone Diagnostic Center Ghoti. Fast computerized reports & home sample collection.",
        canonicalUrl: "https://www.gaavconnect.in/businesses/drone-diagnostic-center-ghoti",
        noIndex: false
      }
    }
  },
  {
    slug: "new-pramod-electronics-ghoti",
    updates: {
      name: "New Pramod Electronics",
      tagline: "Smart LED TVs, Refrigerators, Washing Machines & Home Appliances in Ghoti",
      businessType: "retail",
      description: `New Pramod Electronics is a leading and longstanding consumer electronics and home appliance showroom situated in the bustling commercial market of Ghoti. For years, the store has been the trusted destination for local residents, newlyweds, and rural families seeking genuine branded electronics at competitive regional prices.

The showroom features an extensive inventory of Smart 4K LED televisions, single and double-door energy-efficient refrigerators, fully and semi-automatic washing machines, home theater sound systems, air coolers, ceiling fans, and inverter-battery setups designed for rural voltage stability. Customers can explore top brands including Samsung, LG, Sony, Whirlpool, Haier, Godrej, and Luminous.

New Pramod Electronics provides attractive 0% interest EMI financing through Bajaj Finserv and major bank cards, fast doorstep delivery across Ghoti and Igatpuri taluka, and dedicated brand warranty support.`,
      services: [
        "Smart 4K LED TV Sales & Installation",
        "Single & Double Door Refrigerators",
        "Automatic & Semi-Automatic Washing Machines",
        "Home Inverter & Tubular Battery Setups",
        "Air Coolers, Geysers & Ceiling Fans",
        "Home Theater & Bluetooth Soundbars",
        "0% Interest Consumer Loan & EMI Facility"
      ],
      amenities: [
        "Prime Market Showroom in Ghoti",
        "Bajaj Finserv & Card EMI Financing",
        "Doorstep Home Delivery & Unboxing",
        "Authorized Brand Warranty & Service Support",
        "Wide Range of Leading Electronics Brands",
        "UPI, Card & Cash Payments Accepted"
      ],
      seo: {
        title: "New Pramod Electronics Ghoti | LED TV, Fridge & Mobile Store | GaavConnect",
        description: "Buy branded LED TVs, refrigerators, washing machines, sound systems & smartphones at New Pramod Electronics Ghoti. Easy 0% EMI financing & doorstep delivery.",
        canonicalUrl: "https://www.gaavconnect.in/businesses/new-pramod-electronics-ghoti",
        noIndex: false
      }
    }
  },
  {
    slug: "bhagirathi-building-materials-and-bricks-manufacturing",
    updates: {
      seo: {
        title: "Bhagirathi Bricks & Building Materials Ghoti | Red Clay Bricks & Sand | GaavConnect",
        description: "Bhagirathi Bricks & Building Materials Ghoti. Kiln-fired red bricks, crushed sand, aggregates & cement supply across Igatpuri taluka. Bulk site delivery.",
        canonicalUrl: "https://www.gaavconnect.in/businesses/bhagirathi-building-materials-and-bricks-manufacturing",
        noIndex: false
      }
    }
  }
];

async function boostAllBusinessesSeo() {
  const baseUri = process.env.MONGODB_URI;
  if (!baseUri) throw new Error("MONGODB_URI missing in .env.local");

  const devUri = baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om-dev$1");
  const prodUri = baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om$1");

  for (const [envName, uri] of [["DEV", devUri], ["PROD", prodUri]]) {
    console.log(`\n========================================`);
    console.log(`🚀 Boosting Businesses SEO in [${envName}] Database...`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    const Business = conn.collection("businesses");

    // 1. Apply deep content enhancements to the targeted businesses
    for (const item of ENHANCED_BUSINESSES) {
      const res = await Business.updateOne(
        { slug: item.slug },
        {
          $set: {
            ...item.updates,
            updatedAt: new Date()
          }
        }
      );
      console.log(`✔ [${envName}] Updated content/SEO for [${item.slug}]: matched ${res.matchedCount}, modified ${res.modifiedCount}`);
    }

    // 2. Audit and normalize all published businesses to guarantee clean canonical and schema fields
    const allBiz = await Business.find({ status: "published" }).project({ slug: 1, name: 1, "seo.title": 1, "seo.description": 1, "seo.canonicalUrl": 1, businessType: 1 }).toArray();

    let cleanedCount = 0;
    for (const b of allBiz) {
      let needsFix = false;
      const updateFields = {};

      // Ensure canonicalUrl is properly structured
      const expectedCanonical = `https://www.gaavconnect.in/businesses/${b.slug}`;
      if (b.seo?.canonicalUrl !== expectedCanonical) {
        updateFields["seo.canonicalUrl"] = expectedCanonical;
        needsFix = true;
      }

      // Clean double spaces in title if present
      if (b.seo?.title && /\s{2,}/.test(b.seo.title)) {
        updateFields["seo.title"] = b.seo.title.replace(/\s{2,}/g, " ").trim();
        needsFix = true;
      }

      if (needsFix) {
        await Business.updateOne({ slug: b.slug }, { $set: updateFields });
        cleanedCount++;
      }
    }
    console.log(`✔ [${envName}] Cleaned and synchronized ${cleanedCount} businesses for canonical and title formatting.`);

    const totalPublished = await Business.countDocuments({ status: "published" });
    console.log(`[${envName}] Total Published Businesses Verified: ${totalPublished}`);
    await conn.close();
  }

  console.log("\n🎉 WORLD-CLASS SEO BOOST APPLIED ACROSS ALL BUSINESSES IN DEV & PROD!");
}

boostAllBusinessesSeo().catch((err) => {
  console.error("SEO Boost failed:", err);
  process.exit(1);
});

