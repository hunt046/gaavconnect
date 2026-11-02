import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const CREATOR_ID = "6ac8771980657e353d95ca16";
const CATEGORY_SLUG = "automotive-garages";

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
  notes: "Open 24 hours daily with round-the-clock fuel dispensing, digital air inflation, and highway restrooms."
};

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
  "Credit Card",
  "Debit Card",
  "Fleet Card"
];

const DEFAULT_LANGUAGES = ["Marathi", "Hindi", "English"];

const PETROL_PUMPS = [
  {
    name: "Parvati Filling Station (HPCL)",
    slug: "parvati-filling-station-hpcl-igatpuri",
    tagline: "24/7 Highway Fueling, EV Fast Charging & Clean Restrooms on NH-160",
    locationSlug: "igatpuri",
    establishedYear: 2012,
    businessType: "business",
    description: `Parvati Filling Station is a premier 24/7 highway fuel plaza operated by Hindustan Petroleum (HPCL) along the Mumbai–Nashik Expressway corridor (NH-160) at Talegaon near Igatpuri. Strategically positioned between Igatpuri and Ghoti, this fuel station serves thousands of intercity motorists, holidaymakers, and heavy logistics vehicles daily.

The fuel station offers High-Octane Power Petrol, regular unleaded fuel, and Turbojet High-Speed Diesel with automated multi-bay dispensing units for zero waiting times. Additionally, Parvati Filling Station features an active HPCL Electric Vehicle (EV) Fast Charging station compatible with modern four-wheelers and commercial fleets.

Amenities include 24-hour clean and maintained washrooms for families, free automated digital tyre pressure and nitrogen filling, pure RO drinking water, and contactless digital payments via PhonePe, Google Pay, debit/credit card POS, and HP Pay fleet rewards. Essential stop before undertaking the winding descent of Kasara Ghat or transitioning onto the Samruddhi Mahamarg.`,
    contact: {
      phone: "+919422244101",
      alternatePhone: "",
      whatsapp: "919422244101",
      email: "",
      website: "https://maps.google.com/?q=19.7042,73.5786",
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
          url: "https://maps.google.com/?q=19.7042,73.5786"
        }
      ]
    },
    address: {
      line1: "Gut No. 38 & 39/P, NH-160 Mumbai–Nashik Highway",
      line2: "Near Sahyadri Nagar, Talegaon Approach",
      area: "Talegaon",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Gut No. 38 & 39/P, NH-160 Mumbai–Nashik Highway, Talegaon, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7042,
      longitude: 73.5786
    },
    serviceAreas: [
      "Talegaon",
      "Igatpuri",
      "Ghoti",
      "NH-160 Mumbai-Nashik Highway",
      "Kasara Ghat Corridor"
    ],
    openingHours: HOURS_24_7,
    services: [
      "24/7 Petrol & High-Octane Fuel",
      "Turbojet High-Speed Diesel",
      "EV Fast Charging Station",
      "Free Digital Air & Nitrogen",
      "HP Lubricants & Engine Oil",
      "Fleet Card Acceptance",
      "Multi-Bay Dispensing"
    ],
    amenities: [
      "24/7 Highway Restrooms",
      "Drinking Water Point",
      "Spacious Driveway",
      "EV Charging Bays",
      "Nitrogen Machine",
      "UPI & Card Payments",
      "Well-Lit Night Campus"
    ],
    internalNotes: "Verified HPCL retail outlet on NH-160 Talegaon near Igatpuri. Features active EV charger and clean restrooms. Photos to be uploaded by admin.",
    seo: {
      title: "Parvati Filling Station HPCL | 24/7 Petrol & EV Igatpuri NH-160",
      description: "24/7 HPCL petrol pump and EV fast charging station on Mumbai–Nashik Highway (NH-160) at Talegaon, Igatpuri. Power petrol, diesel, clean restrooms & air.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/parvati-filling-station-hpcl-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Shiv Shakti Petroleum & CNG Station (HPCL)",
    slug: "shiv-shakti-petroleum-cng-ghoti-bypass",
    tagline: "High-Pressure Highway CNG Station, Petrol & Diesel on Ghoti Bypass",
    locationSlug: "ghoti",
    establishedYear: 2015,
    businessType: "business",
    description: `Shiv Shakti Petroleum is a major 24-hour fuel and Compressed Natural Gas (CNG) station located along the Ghoti Bypass section of the Mumbai–Nashik National Highway (NH-160) near Khambale Fata. Serving as the vital green fuel hub of Igatpuri taluka, it caters extensively to private CNG cars, commercial taxis, and long-haul highway commuters.

Equipped with high-capacity multi-nozzle CNG cascades, Shiv Shakti Petroleum delivers optimum cylinder pressure, minimizing refilling queues. Alongside CNG, the outlet provides high-grade unleaded petrol, Power 95, and high-speed diesel backed by automated meter calibration and quality density checks.

The campus includes a 24-hour tyre care and puncture repair center, essential for vehicles preparing to climb or descend the nearby mountain ghats. Drivers benefit from clean washroom facilities, convenience kiosks for packaged water and travel snacks, and seamless digital transaction support via UPI, credit/debit cards, and HP DriveTrack Plus fleet cards.`,
    contact: {
      phone: "+919822021202",
      alternatePhone: "",
      whatsapp: "919822021202",
      email: "",
      website: "https://maps.google.com/?q=19.7214,73.6492",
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
          url: "https://maps.google.com/?q=19.7214,73.6492"
        }
      ]
    },
    address: {
      line1: "NH-160 Mumbai–Agra Road, Khambale Fata",
      line2: "Ghoti Bypass Corridor",
      area: "Ghoti",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "NH-160 Mumbai–Agra Road, Khambale Fata, Ghoti Bypass, Igatpuri Taluka, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7214,
      longitude: 73.6492
    },
    serviceAreas: [
      "Ghoti Bypass",
      "Khambale",
      "Ghoti Town",
      "Igatpuri",
      "NH-160 Mumbai-Nashik Highway"
    ],
    openingHours: HOURS_24_7,
    services: [
      "High-Pressure Highway CNG",
      "Power 95 & Unleaded Petrol",
      "High-Speed Commercial Diesel",
      "Tyre Care & Puncture Repair",
      "Engine Oil Top-up",
      "Automated Billing"
    ],
    amenities: [
      "Dedicated CNG Bays",
      "Clean Highway Restrooms",
      "Puncture Repair Shop",
      "Travel Snacks Kiosk",
      "Digital Payments (UPI & Cards)",
      "Spacious Vehicle Apron"
    ],
    internalNotes: "Verified HPCL CNG & fuel hub on Ghoti Bypass. Primary green fuel station for Mumbai-Nashik travelers. Puncture repair available. Admin photos pending.",
    seo: {
      title: "Shiv Shakti Petroleum & CNG Station | Ghoti Bypass NH-160",
      description: "24-hour HPCL fuel and high-pressure CNG pump on Ghoti Bypass (NH-160). Top up CNG, petrol & diesel with tyre puncture assistance near Khambale.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shiv-shakti-petroleum-cng-ghoti-bypass",
      noIndex: false
    }
  },
  {
    name: "Jio-bp Mobility Station",
    slug: "jio-bp-mobility-station-talegaon-igatpuri",
    tagline: "Active Technology Fuels, Pulse EV Fast Charging & Wild Bean Cafe",
    locationSlug: "igatpuri",
    establishedYear: 2022,
    businessType: "business",
    description: `Jio-bp Mobility Station at Talegaon Budruk on the Mumbai–Nashik Highway (NH-160) represents the next generation of integrated highway convenience in Maharashtra. Operated under the Reliance BP Mobility Limited joint venture, this mobility hub provides international-grade fuel quality, EV infrastructure, and highway amenities.

The station dispenses proprietary ACTIVE Technology Diesel and Petrol formulated to protect modern engine fuel injectors from dirt accumulation and enhance overall mileage on demanding highway drives. For electric vehicle owners, the station features high-power Jio-bp Pulse DC fast chargers with universal CCS2 connectors, offering rapid top-ups during coffee breaks.

The campus features the renowned Wild Bean Cafe, serving fresh brewed coffee, snacks, bakery items, and travel necessities. Motorists enjoy five-star hygienic restrooms, automated nitrogen tyre inflation, wide lanes for easy turning of buses and caravans, and full support for Reliance One and Fleet card digital solutions.`,
    contact: {
      phone: "+9118008919023",
      alternatePhone: "",
      whatsapp: "9118008919023",
      email: "",
      website: "https://maps.google.com/?q=19.7088,73.5854",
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
          url: "https://maps.google.com/?q=19.7088,73.5854"
        }
      ]
    },
    address: {
      line1: "Gat No. 78 & 789, Talegaon Budruk",
      line2: "NH-160 Mumbai–Nashik Highway, Mumbai-bound carriage",
      area: "Talegaon Budruk",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Gat No. 78 & 789, Talegaon Budruk, NH-160, Igatpuri Taluka, Nashik District 422403"
    },
    coordinates: {
      latitude: 19.7088,
      longitude: 73.5854
    },
    serviceAreas: [
      "Talegaon Budruk",
      "Igatpuri",
      "Ghoti",
      "NH-160 Mumbai-Nashik Highway",
      "Nashik Road Corridor"
    ],
    openingHours: HOURS_24_7,
    services: [
      "ACTIVE Technology Petrol",
      "ACTIVE Technology Diesel",
      "Jio-bp Pulse EV Fast Charging",
      "Castrol Express Lubricant Service",
      "Nitrogen Air Dispenser",
      "Wild Bean Cafe & Mart",
      "Fleet Card Support"
    ],
    amenities: [
      "Premium Clean Restrooms",
      "Wild Bean Cafe",
      "Spacious Parking Apron",
      "EV Fast Chargers",
      "Nitrogen Inflation",
      "All Cards & UPI Accepted",
      "24/7 Security & CCTV"
    ],
    internalNotes: "Verified modern Jio-bp mobility hub. Features Wild Bean Cafe and Jio-bp Pulse DC chargers. Outstanding highway convenience stop. Admin photos pending.",
    seo: {
      title: "Jio-bp Mobility Station Igatpuri | 24/7 Fuel, EV Charger & Cafe",
      description: "Modern Jio-bp fuel plaza on Mumbai-Nashik Highway at Talegaon, Igatpuri. ACTIVE fuel, Jio-bp pulse EV fast charger, Wild Bean Cafe & clean restrooms.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/jio-bp-mobility-station-talegaon-igatpuri",
      noIndex: false
    }
  },
  {
    name: "R.N. Gupta Brothers & Sons (BPCL)",
    slug: "rn-gupta-brothers-bpcl-igatpuri",
    tagline: "Trusted Bharat Petroleum Station & eDrive EV Hub in Central Igatpuri",
    locationSlug: "igatpuri",
    establishedYear: 1998,
    businessType: "business",
    description: `R.N. Gupta Brothers & Sons is one of the most long-standing and respected Bharat Petroleum (BPCL) retail fuel stations in Igatpuri. Located on the main thoroughfare connecting Igatpuri town with the NH-160 expressway corridor, it serves local residents, regional commuters, and guests staying at nearby luxury resorts.

The station provides BPCL Speed High-Octane Petrol, standard unleaded petrol, and high-speed diesel with stringent density checks. Catering to modern mobility, the facility has integrated a BPCL eDrive EV fast-charging unit, enabling eco-conscious travelers to recharge their electric cars conveniently close to central Igatpuri.

With its strategic location near premier hotels including Manas Resort and Ashwin Hotel, R.N. Gupta Brothers & Sons is the preferred fueling point for holiday travelers before exploring local attractions like Bhavali Dam, Camel Valley, and Myanmar Gate. Amenities include tyre air calibration, Mak lubricants counter, clean drinking water, and seamless UPI and Smartfleet card processing.`,
    contact: {
      phone: "+919422244035",
      alternatePhone: "",
      whatsapp: "919422244035",
      email: "",
      website: "https://maps.google.com/?q=19.6975,73.5621",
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
          url: "https://maps.google.com/?q=19.6975,73.5621"
        }
      ]
    },
    address: {
      line1: "Mumbai–Nashik Expressway Corridor, Old Agra Road Junction",
      line2: "Opposite Town Approach, Near Resort Belt",
      area: "Igatpuri Town",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Old Agra Road Junction, Mumbai–Nashik Expressway Corridor, Igatpuri, Nashik 422403"
    },
    coordinates: {
      latitude: 19.6975,
      longitude: 73.5621
    },
    serviceAreas: [
      "Igatpuri Town",
      "Old Agra Road",
      "Bhavali Dam Corridor",
      "Camel Valley",
      "NH-160 Highway"
    ],
    openingHours: HOURS_DAY("06:00", "23:30", "Open daily from 6:00 AM to 11:30 PM. Convenient fueling for Igatpuri resort visitors and town commuters."),
    services: [
      "BPCL Speed High-Octane Petrol",
      "Unleaded Petrol & Hi-Speed Diesel",
      "BPCL eDrive EV Charging Hub",
      "Mak Lubricants & Engine Oils",
      "Tyre Pressure Checking",
      "Smartfleet & PetroCard Support"
    ],
    amenities: [
      "Customer Restrooms",
      "EV Charging Unit",
      "Drinking Water Point",
      "Air Check Station",
      "UPI & POS Card Terminals",
      "Near Major Resorts"
    ],
    internalNotes: "Established BPCL outlet in central Igatpuri near Manas Resort junction. BPCL eDrive EV charging available. Admin photos pending.",
    seo: {
      title: "R.N. Gupta Brothers BPCL | Petrol Pump & EV Hub Igatpuri",
      description: "Authorized Bharat Petroleum (BPCL) fuel station and EV charger in Igatpuri. Speed petrol, diesel, Mak lubricants & quick service near resorts.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/rn-gupta-brothers-bpcl-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Dhongade & Sons Fuel Station (IndianOil)",
    slug: "dhongade-and-sons-indianoil-gonde-igatpuri",
    tagline: "24/7 Heavy Fleet Diesel, XP95 & Logistics Fueling at Gonde MIDC",
    locationSlug: "igatpuri",
    establishedYear: 2005,
    businessType: "business",
    description: `Dhongade & Sons is a high-volume 24-hour IndianOil (IOCL) commercial retail station located at Gonde Dhumala (Gat No. 553) along the Mumbai–Nashik Highway (NH-160), right at the gateway to the Gonde MIDC industrial sector in Igatpuri taluka.

The station specializes in heavy vehicle logistics and long-haul transportation support. It features high-delivery commercial diesel nozzles, IndianOil XTRAGREEN eco-friendly high-performance diesel, and XP95 premium 95-octane petrol for modern turbocharged passenger vehicles. Servo engine lubricants and grease products are available in bulk and retail packs.

Designed with wide entry aprons and an extensive truck parking bay, Dhongade & Sons provides essential rest facilities for long-distance drivers, automated tyre pressure stations, clean drinking water, and highway washrooms. All IndianOil XTRAREWARDS loyalty points and national fleet payment cards are honored around the clock.`,
    contact: {
      phone: "+919822323405",
      alternatePhone: "",
      whatsapp: "919822323405",
      email: "",
      website: "https://maps.google.com/?q=19.7521,73.7145",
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
          url: "https://maps.google.com/?q=19.7521,73.7145"
        }
      ]
    },
    address: {
      line1: "Gat No. 553, Gonde Dhumala",
      line2: "Near Gonde MIDC Industrial Entrance, NH-160",
      area: "Gonde Dhumala",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Gat No. 553, Gonde Dhumala, NH-160, near Gonde MIDC, Igatpuri Taluka, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7521,
      longitude: 73.7145
    },
    serviceAreas: [
      "Gonde MIDC",
      "Gonde Dhumala",
      "Igatpuri",
      "Wadivarhe",
      "NH-160 Mumbai-Nashik Corridor"
    ],
    openingHours: HOURS_24_7,
    services: [
      "24/7 XP95 Premium Petrol",
      "XTRAGREEN High Performance Diesel",
      "Commercial High-Flow Fuel Nozzles",
      "Servo Lubricants & Industrial Oils",
      "Heavy Vehicle Parking Apron",
      "XTRAREWARDS Loyalty Program"
    ],
    amenities: [
      "24/7 Restrooms",
      "Truck Parking Bay",
      "Automated Air Check",
      "Drinking Water Facility",
      "UPI & Fleet Card POS",
      "Wide Entrance for Heavy Trucks"
    ],
    internalNotes: "Major IndianOil fleet and commercial fuel plaza at Gonde MIDC entrance. High-speed flow nozzles, Servo oils. Admin photos pending.",
    seo: {
      title: "Dhongade & Sons IndianOil | 24/7 Petrol Pump Gonde Igatpuri",
      description: "24-hour IndianOil station on Mumbai-Nashik Highway near Gonde MIDC, Igatpuri. XP95 petrol, XTRAGREEN diesel, truck parking & Servo lubricants.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/dhongade-and-sons-indianoil-gonde-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Shri Kuber Fuel Station (HPCL)",
    slug: "shri-kuber-fuel-station-hpcl-ubhade-ghoti",
    tagline: "Reliable HPCL Fueling on Ghoti–Sinnar State Highway at Ubhade",
    locationSlug: "ghoti",
    establishedYear: 2017,
    businessType: "business",
    description: `Shri Kuber Fuel Station is an authorized Hindustan Petroleum (HPCL) retail outlet situated in Village Ubhade along the Ghoti–Sinnar State Highway (SH-44) in Igatpuri taluka. It provides essential fuel infrastructure for the agricultural, pilgrimage, and regional traffic moving between Ghoti, Sinnar, and Shirdi.

The station dispenses quality-assured regular unleaded petrol and high-speed diesel, with dedicated filling arrangements for tractors, agricultural harvesters, milk collection tankers, and regional passenger jeeps. Routine quality tests for fuel density and measure calibration are conducted openly under HPCL standards.

Motorists traveling towards rural tourism circuits, Taked pilgrimage centers, and ancient temple trails find Shri Kuber Fuel Station an indispensable stopping point before entering remote countryside routes. The outlet features free air checks, fresh drinking water, clean customer restrooms, and instant digital payments via PhonePe, Google Pay, and UPI.`,
    contact: {
      phone: "+919422745100",
      alternatePhone: "",
      whatsapp: "919422745100",
      email: "",
      website: "https://maps.google.com/?q=19.7315,73.6912",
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
          url: "https://maps.google.com/?q=19.7315,73.6912"
        }
      ]
    },
    address: {
      line1: "Village Ubhade, Ghoti–Sinnar State Highway (SH-44)",
      line2: "3 km from Ghoti Central Naka",
      area: "Ubhade",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Village Ubhade, Ghoti–Sinnar State Highway, Igatpuri Taluka, Nashik District 422403"
    },
    coordinates: {
      latitude: 19.7315,
      longitude: 73.6912
    },
    serviceAreas: [
      "Ubhade",
      "Ghoti Rural",
      "SH-44 Ghoti-Sinnar Highway",
      "Taked Pilgrimage Route",
      "Sinnar Corridor"
    ],
    openingHours: HOURS_DAY("06:00", "22:30", "Open daily from 6:00 AM to 10:30 PM. Serving agricultural machinery, local vehicles, and Sinnar state highway commuters."),
    services: [
      "Hindustan Petroleum Regular Petrol",
      "High-Speed Diesel for Commercial & Agri",
      "HP Milcy & Racer Engine Lubricants",
      "Tractor & Agri Vehicle Fueling",
      "Tyre Air Checking Facility"
    ],
    amenities: [
      "Clean Customer Restrooms",
      "Drinking Water Point",
      "Spacious Farm Vehicle Bay",
      "UPI QR Code Payments",
      "Prompt Local Service"
    ],
    internalNotes: "HPCL retail station in Ubhade on Ghoti-Sinnar SH-44. Crucial for Shirdi & Taked route travelers and local farmers. Admin photos pending.",
    seo: {
      title: "Shri Kuber Fuel Station HPCL | Ghoti Sinnar Highway Ubhade",
      description: "Authorized HPCL petrol pump at Village Ubhade on Ghoti–Sinnar Highway (SH-44). Reliable petrol, diesel, lubricants and agricultural fueling.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shri-kuber-fuel-station-hpcl-ubhade-ghoti",
      noIndex: false
    }
  },
  {
    name: "Shree Laxmi Automobiles (IndianOil)",
    slug: "shree-laxmi-automobiles-indianoil-bortembhe-igatpuri",
    tagline: "Quick Highway Fueling, XP95 & Farm-Stay Access at Bortembhe",
    locationSlug: "igatpuri",
    establishedYear: 2014,
    businessType: "business",
    description: `Shree Laxmi Automobiles is an IndianOil Corporation (IOCL) petrol pump located at Bortembhe near the Talegaon highway interchange on NH-160 in Igatpuri taluka. Situated with easy access from both the main highway lane and local connecting village service roads, it offers quick, queue-free refueling.

The outlet provides IndianOil XP95 premium high-octane petrol alongside standard unleaded petrol and diesel. Backed by automated electronic metering, customers receive transparent measure and density assurance on every liter dispensed. A complete range of IndianOil Servo lubricants is available on site.

The station is strategically positioned for visitors heading towards lakefront campsites, agro-tourism centers, and countryside resorts in the Bortembhe and Talegaon lake zone. Amenities include free air filling, drinking water, clean restrooms, and instant cashless payment processing via BHIM UPI and credit/debit card terminals.`,
    contact: {
      phone: "+919422244220",
      alternatePhone: "",
      whatsapp: "919422244220",
      email: "",
      website: "https://maps.google.com/?q=19.7018,73.5724",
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
          url: "https://maps.google.com/?q=19.7018,73.5724"
        }
      ]
    },
    address: {
      line1: "NH-160, Bortembhe Phata",
      line2: "Near Talegaon Highway Interchange",
      area: "Bortembhe",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Bortembhe Phata, NH-160, near Talegaon Interchange, Igatpuri Taluka, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7018,
      longitude: 73.5724
    },
    serviceAreas: [
      "Bortembhe",
      "Talegaon Lake Zone",
      "Igatpuri",
      "NH-160 Mumbai-Nashik Highway",
      "Agro-Tourism Camp Belts"
    ],
    openingHours: HOURS_DAY("06:00", "23:00", "Open daily from 6:00 AM to 11:00 PM. Smooth, queue-free fueling near Bortembhe and Talegaon lake zone."),
    services: [
      "IndianOil XP95 Octane Petrol",
      "Regular Petrol & High-Speed Diesel",
      "Servo Engine Oils & Greases",
      "Free Air Checking",
      "Automated Cashless POS"
    ],
    amenities: [
      "Motorist Restrooms",
      "Filtered Drinking Water",
      "Easy Service Road Access",
      "UPI & Card Payment",
      "Near Agro-Tourism Resorts"
    ],
    internalNotes: "IndianOil pump near Bortembhe Phata & Talegaon interchange. Convenient for agro-tourism resort visitors. Admin photos pending.",
    seo: {
      title: "Shree Laxmi Automobiles IndianOil | Bortembhe Igatpuri NH-160",
      description: "IndianOil petrol pump at Bortembhe on Mumbai-Nashik Highway near Talegaon, Igatpuri. XP95 petrol, diesel, Servo lubricants and quick service.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shree-laxmi-automobiles-indianoil-bortembhe-igatpuri",
      noIndex: false
    }
  },
  {
    name: "M.R. Rathi & Co. (BPCL)",
    slug: "mr-rathi-and-co-bpcl-takeghoti-ghoti",
    tagline: "Honest Metering & Community Fuel Hub Opposite Govardhane College",
    locationSlug: "ghoti",
    establishedYear: 1985,
    businessType: "business",
    description: `M.R. Rathi & Co. is a trusted Bharat Petroleum (BPCL) dealer located in Takeghoti on the Old Highway road, directly opposite Karmaveer Punjababa Govardhane Arts, Commerce & Science College in Ghoti. Known across the community for honest meter calibration and friendly local service, it has served Ghoti for decades.

The station dispenses BPCL Speed high-octane petrol, regular petrol, and commercial diesel. It is the preferred daily fueling point for college students, two-wheeler commuters, municipal transport, and commercial tempos operating between Ghoti market, Igatpuri, and neighboring villages.

The pump features an easy-to-navigate shaded fueling apron, an automated digital tyre air pressure unit, pure drinking water, and quick digital checkout through all UPI QR applications. Drivers traversing Ghoti town rely on M.R. Rathi & Co. for genuine fuel quality without long highway diversions.`,
    contact: {
      phone: "+919822020115",
      alternatePhone: "",
      whatsapp: "919822020115",
      email: "",
      website: "https://maps.google.com/?q=19.7208,73.6641",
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
          url: "https://maps.google.com/?q=19.7208,73.6641"
        }
      ]
    },
    address: {
      line1: "Opposite Karmaveer Punjababa Govardhane Arts College",
      line2: "Takeghoti, Old Highway Road",
      area: "Takeghoti",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Opposite Govardhane College, Takeghoti, Old Highway Road, Ghoti, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7208,
      longitude: 73.6641
    },
    serviceAreas: [
      "Takeghoti",
      "Ghoti Central Market",
      "Govardhane College Campus",
      "Old Highway Area",
      "Igatpuri Rural"
    ],
    openingHours: HOURS_DAY("06:30", "22:30", "Open daily from 6:30 AM to 10:30 PM. Convenient city-center fueling opposite Govardhane College in Ghoti."),
    services: [
      "BPCL Speed Petrol",
      "Unleaded Petrol & Commercial Diesel",
      "Mak Lubricants for Bikes & Cars",
      "Digital Tyre Pressure Checking",
      "Instant Cashless Billing"
    ],
    amenities: [
      "Customer Restroom",
      "Clean Drinking Water",
      "Shaded Fueling Court",
      "UPI QR Code Payments",
      "Town-Center Location"
    ],
    internalNotes: "Legacy Bharat Petroleum pump opposite Govardhane College in Takeghoti. Trusted by locals for 35+ years. Admin photos pending.",
    seo: {
      title: "M.R. Rathi & Co. BPCL | Petrol Pump Takeghoti Ghoti",
      description: "Trusted Bharat Petroleum (BPCL) pump in Takeghoti, opposite Govardhane College, Ghoti. Speed petrol, diesel, genuine metering and UPI payments.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/mr-rathi-and-co-bpcl-takeghoti-ghoti",
      noIndex: false
    }
  },
  {
    name: "Natraj Fuel Station & CNG Hub (IndianOil)",
    slug: "natraj-fuel-station-cng-ghoti-phata",
    tagline: "24/7 Gateway Fuel & CNG Station for Bhandardara, Kalsubai & NH-160",
    locationSlug: "ghoti",
    establishedYear: 2010,
    businessType: "business",
    description: `Natraj Fuel Station is an essential 24/7 IndianOil (IOCL) petrol, diesel, and Auto CNG complex located at Khambale near the pivotal Ghoti Phata junction on NH-160. This location marks the primary turning point where tourists leave the national highway to travel toward Bhandardara Dam, Mount Kalsubai, and Arthur Lake.

Because the remote interior roads winding through the Sahyadri mountains feature zero fuel pumps for the next 45 km, Natraj Fuel Station serves as the mandatory last-chance refueling and CNG top-up point for all hill station tourists, trekkers, and safari jeeps. The station maintains high CNG cascade pressures around the clock to ensure full cylinder filling.

The facility includes a tyre air calibration and puncture repair center, an attached highway tea and snack stall, clean rest stop washrooms, and comprehensive digital payment acceptance through UPI, debit/credit cards, and IndianOil fleet programs.`,
    contact: {
      phone: "+919822021450",
      alternatePhone: "",
      whatsapp: "919822021450",
      email: "",
      website: "https://maps.google.com/?q=19.7247,73.6533",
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
          url: "https://maps.google.com/?q=19.7247,73.6533"
        }
      ]
    },
    address: {
      line1: "Khambale, Ghoti Phata Junction",
      line2: "Turning for Bhandardara & Shendi Road, NH-160",
      area: "Ghoti Phata",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Khambale, Ghoti Phata Junction, NH-160, Igatpuri Taluka, Nashik District 422402"
    },
    coordinates: {
      latitude: 19.7247,
      longitude: 73.6533
    },
    serviceAreas: [
      "Ghoti Phata Junction",
      "Bhandardara Road Gateway",
      "Kalsubai Trek Base Route",
      "Khambale",
      "NH-160 Highway"
    ],
    openingHours: HOURS_24_7,
    services: [
      "24/7 Auto CNG Refilling",
      "XP95 High Performance Petrol",
      "Unleaded Petrol & Commercial Diesel",
      "Servo Engine Oils & Coolants",
      "Tyre Care & Puncture Assistance",
      "Pre-Bhandardara Fuel Check"
    ],
    amenities: [
      "Dedicated High-Capacity CNG Bay",
      "Highway Restrooms",
      "Puncture Repair Counter",
      "Highway Tea & Refreshment Stall",
      "24/7 UPI & Card Terminals",
      "Wide Turning Radius"
    ],
    internalNotes: "24/7 IndianOil CNG & fuel gateway at Ghoti Phata. Critical pre-Bhandardara fill station. Puncture shop on site. Admin photos pending.",
    seo: {
      title: "Natraj Fuel & CNG Station | Ghoti Phata Bhandardara Turn",
      description: "24/7 IndianOil petrol, diesel and CNG pump at Ghoti Phata junction (NH-160). Mandatory fuel & CNG top-up before Bhandardara and Kalsubai hills.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/natraj-fuel-station-cng-ghoti-phata",
      noIndex: false
    }
  },
  {
    name: "IndianOil Ashwin Nagar Station",
    slug: "indianoil-ashwin-nagar-station-igatpuri",
    tagline: "Convenient In-Town Fueling near Igatpuri Railway Station & Market",
    locationSlug: "igatpuri",
    establishedYear: 2000,
    businessType: "business",
    description: `IndianOil Ashwin Nagar Station is an urban retail fuel outlet situated on the Service Road near Hotel Ashwin, within comfortable walking distance of Igatpuri Railway Station and the bustling central bazaar. It serves as the primary fueling hub for city residents, commercial auto-rickshaws, and tourists exploring the town center.

The outlet dispenses genuine IndianOil unleaded petrol and regular diesel with automated electronic calibration. Its location off the high-speed highway carriage makes it particularly safe and convenient for two-wheelers, family hatchbacks, and local school vans seeking a relaxed, queue-free fill.

Visitors staying at heritage lodges, cottages, and homestays around central Igatpuri appreciate the proximity of this station for routine morning top-ups before heading to Tringalwadi Fort, Ghatandevi Temple, and Vipassana Pagoda. Free tyre air checks and instant PhonePe, Google Pay, and card swipe facilities are standard.`,
    contact: {
      phone: "+919422244512",
      alternatePhone: "",
      whatsapp: "919422244512",
      email: "",
      website: "https://maps.google.com/?q=19.6948,73.5583",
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
          url: "https://maps.google.com/?q=19.6948,73.5583"
        }
      ]
    },
    address: {
      line1: "Service Road, Near Hotel Ashwin",
      line2: "Ashwin Nagar, Station Approach",
      area: "Ashwin Nagar",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Service Road, Near Hotel Ashwin, Ashwin Nagar, Igatpuri Town, Nashik 422403"
    },
    coordinates: {
      latitude: 19.6948,
      longitude: 73.5583
    },
    serviceAreas: [
      "Ashwin Nagar",
      "Igatpuri Railway Station Area",
      "Central Igatpuri Bazaar",
      "Old Mumbai-Agra Service Road",
      "Ghatandevi Approach"
    ],
    openingHours: HOURS_DAY("06:00", "23:00", "Open daily from 6:00 AM to 11:00 PM. Accessible in-town fueling near Igatpuri Railway Station and central market."),
    services: [
      "IndianOil Regular Petrol",
      "Standard High-Speed Diesel",
      "Servo 2-Stroke & 4-Stroke Engine Oils",
      "Quick Tyre Air Check",
      "Contactless Digital Billing"
    ],
    amenities: [
      "Clean Restroom",
      "Drinking Water Point",
      "Compact Vehicle Friendly Bays",
      "UPI QR Code Scanning",
      "Near Railway Station & Market"
    ],
    internalNotes: "In-town IndianOil station near Railway Station and Hotel Ashwin. Safe for local two-wheelers and tourists. Admin photos pending.",
    seo: {
      title: "IndianOil Ashwin Nagar | Petrol Pump Igatpuri Station Road",
      description: "Convenient IndianOil fuel station on Service Road near Hotel Ashwin, Igatpuri. Quick petrol, diesel & Servo oils near Railway Station & market.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/indianoil-ashwin-nagar-station-igatpuri",
      noIndex: false
    }
  }
];

async function seedPetrolPumps() {
  const baseUri = process.env.MONGODB_URI;
  if (!baseUri) {
    throw new Error("MONGODB_URI missing in .env.local");
  }

  const devUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om-dev$1")
    : baseUri;
  const prodUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om$1")
    : baseUri;

  for (const [envName, uri] of [["DEV", devUri], ["PROD", prodUri]]) {
    console.log(`\n========================================`);
    console.log(`SEEDING PETROL PUMPS INTO [${envName}] DATABASE...`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    console.log(`Connected to: ${conn.name}`);

    const Business = conn.model("Business", new mongoose.Schema({}, { strict: false }));
    const Category = conn.model("Category", new mongoose.Schema({ slug: String, name: String }, { strict: false }));
    const Location = conn.model("Location", new mongoose.Schema({ slug: String, name: String }, { strict: false }));

    const categoryDoc = await Category.findOne({ slug: CATEGORY_SLUG }).lean();
    if (!categoryDoc) {
      throw new Error(`Category not found in ${envName} for slug: ${CATEGORY_SLUG}`);
    }
    console.log(`Found Category [${categoryDoc.name}] with _id: ${categoryDoc._id}`);

    const locations = await Location.find().lean();
    const locMap = {};
    locations.forEach(l => { locMap[l.slug] = l._id; });

    for (const pump of PETROL_PUMPS) {
      const locationId = locMap[pump.locationSlug];
      if (!locationId) {
        console.warn(`[WARN] Location not found for slug: ${pump.locationSlug}`);
        continue;
      }

      const doc = {
        name: pump.name,
        slug: pump.slug,
        tagline: pump.tagline,
        description: pump.description,
        businessType: pump.businessType || "business",
        category: categoryDoc._id,
        location: locationId,
        establishedYear: pump.establishedYear || null,
        contact: pump.contact || {},
        socialLinks: pump.socialLinks || { instagram: "", facebook: "", youtube: "", linkedin: "", x: "", tiktok: "", other: [] },
        address: pump.address,
        coordinates: pump.coordinates,
        serviceAreas: pump.serviceAreas || [],
        openingHours: pump.openingHours,
        services: pump.services,
        amenities: pump.amenities,
        paymentMethods: DEFAULT_PAYMENTS,
        languages: DEFAULT_LANGUAGES,
        priceRange: "moderate",
        logo: null,
        coverImage: null,
        images: [],
        internalNotes: pump.internalNotes || "",
        membership: {
          status: "unpaid",
          amount: 0,
          paidAt: null,
          expiresAt: null,
          plan: "Founding Member (1 Year)",
          paymentMethod: "UPI",
          notes: "Public highway utility & fuel station listing"
        },
        metrics: {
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
        seo: pump.seo,
        status: "published",
        verificationStatus: "verified",
        publishedAt: new Date(),
        createdBy: new mongoose.Types.ObjectId(CREATOR_ID),
        updatedBy: new mongoose.Types.ObjectId(CREATOR_ID),
        updatedAt: new Date()
      };

      const res = await Business.updateOne(
        { slug: pump.slug },
        {
          $set: doc,
          $setOnInsert: { createdAt: new Date() }
        },
        { upsert: true }
      );

      console.log(`✔ [${envName}] ${pump.name} -> ${res.upsertedCount > 0 ? "INSERTED" : "UPDATED"}`);
    }

    const totalBusinesses = await Business.countDocuments({ status: "published" });
    console.log(`[${envName}] Total Published Businesses in database: ${totalBusinesses}`);

    await conn.close();
  }

  console.log("\n🎉 ALL 10 PETROL PUMPS UPDATED WITH DYNAMIC CATEGORY AND LOCATION IN DEV AND PROD!");
}

seedPetrolPumps().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
