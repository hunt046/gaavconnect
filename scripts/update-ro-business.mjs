import mongoose from 'mongoose';

const DEV_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om-dev?appName=ecommerce-cluster";
const PROD_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om?appName=ecommerce-cluster";

const UPDATED_DATA = {
  tagline: "Best RO Service & Water Purifier Repairs in Ghoti | Sales, Membrane Replacement & Softener AMC",
  services: [
    "Doorstep RO Service & Maintenance",
    "RO Water Purifier Repair & Servicing",
    "Multi-Brand RO Service (Kent, Aquaguard, Livpure, Havells)",
    "RO Water Purifier Sales & Installation",
    "Domestic & Commercial Water Purifier Repair",
    "Filter Cartridge & RO Membrane Replacement",
    "Water Softener & Hardness Descaling Treatment",
    "Borewell High TDS & Mud Sand Filtration Systems",
    "UV & UF Bacterial Water Disinfection",
    "Free Water TDS & Purity Quality Testing",
    "Annual Maintenance Contracts (RO AMC)",
    "Emergency Same-Day RO Repair Service in Ghoti & Igatpuri",
    "Genuine Spare Parts, Pump & Adapter Replacement",
    "0% Finance & Easy EMI Assistance"
  ],
  "seo.title": "Jai Bhagwati Water Solution | Best RO Service & Repair Ghoti",
  "seo.description": "Best RO service, water purifier repairs & filter replacement in Ghoti & Igatpuri. Fast doorstep technician for Kent, Aquaguard & all brands. Call 98819 67368.",
  description: `Jai Bhagwati Water Solution (जय भगवती वॉटर सोल्युशन, घोटी), founded in 2015 by Gaurav Walzade, is Ghoti and Igatpuri’s top-rated center for professional RO service, water purifier repair, sales, and water softener solutions. With over 11 years of hands-on technical expertise, we provide prompt doorstep RO service for all leading brands including Kent, Aquaguard, Livpure, Eureka Forbes, Blue Star, Pureit, and custom commercial plants.

Whether your water purifier is leaking, facing low water flow, motor pump failure, foul taste, membrane choking, or high TDS, our certified technicians deliver same-day doorstep diagnosis and repair with 100% genuine spare parts, carbon filters, sediment filters, and high-TDS RO membranes.

We solve critical water challenges across Ghoti, Igatpuri taluka, and surrounding rural Nashik areas—such as borewell hard water scaling (पाण्यातील पांढरा क्षार / scale buildup), muddy monsoon silt, bad odor, and harmful bacteria—ensuring 100% pure, sweet, and healthy drinking water for homes, highway dhabas on NH-160, Igatpuri farmstays, resorts, restaurants, and commercial establishments.

Our comprehensive offerings include RO installation, annual maintenance contracts (RO AMC), emergency repairs, water softener plant setup, free water TDS quality testing, and easy 0% EMI financing on new RO purifiers. Contact Gaurav Walzade on 98819 67368 for fast doorstep RO service in Ghoti.`,
  serviceAreas: ["Ghoti", "Igatpuri", "Bhavali", "Kavathe", "Ghoti Camp", "Waki", "Nashik", "NH-160"],
  amenities: [
    "Doorstep RO Service & Support",
    "Same-Day Emergency RO Repair",
    "Annual Maintenance Contracts (AMC)",
    "11 Years of Technical Service Expertise",
    "0% Finance & Easy EMI Available",
    "Certified & Expert Technicians",
    "Genuine OEM Spare Parts & Membranes",
    "Free Water TDS Testing & Consultation",
    "Customer Parking Available",
    "All Major Water Purifier Brands Serviced",
    "UPI & Digital Payments Accepted"
  ]
};

async function updateDatabase(name, uri) {
  console.log(`\n=================== Updating ${name} ===================`);
  const conn = await mongoose.createConnection(uri).asPromise();
  const db = conn.db;

  const filter = { slug: 'jai-bhagwati-water-solution' };
  const existing = await db.collection('businesses').findOne(filter);

  if (!existing) {
    console.error(`Jai Bhagwati Water Solution not found in ${name}!`);
    await conn.close();
    return;
  }

  console.log(`Existing business found in ${name}: ID=${existing._id}`);

  const updateResult = await db.collection('businesses').updateOne(filter, {
    $set: {
      tagline: UPDATED_DATA.tagline,
      services: UPDATED_DATA.services,
      "seo.title": UPDATED_DATA["seo.title"],
      "seo.description": UPDATED_DATA["seo.description"],
      description: UPDATED_DATA.description,
      serviceAreas: UPDATED_DATA.serviceAreas,
      amenities: UPDATED_DATA.amenities,
      updatedAt: new Date(),
    }
  });

  console.log(`Update result in ${name}: matchedCount=${updateResult.matchedCount}, modifiedCount=${updateResult.modifiedCount}`);

  // Fetch updated doc to confirm
  const updated = await db.collection('businesses').findOne(filter);
  console.log(`Verified updated doc in ${name}:`);
  console.log('  Tagline:', updated.tagline);
  console.log('  SEO Title:', updated.seo?.title);
  console.log('  SEO Description:', updated.seo?.description);
  console.log('  Services count:', updated.services?.length);
  console.log('  First 3 services:', updated.services?.slice(0, 3));
  console.log('  Service areas:', updated.serviceAreas);

  await conn.close();
}

async function run() {
  await updateDatabase("DEV", DEV_URI);
  await updateDatabase("PROD", PROD_URI);
  console.log("\nAll database updates finished successfully!");
}

run().catch(console.error);
