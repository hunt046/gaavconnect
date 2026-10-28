import "dotenv/config";
import mongoose from "mongoose";

const baseUri = process.env.MONGODB_URI;

if (!baseUri) {
  console.error("MONGODB_URI is not defined in environment variables");
  process.exit(1);
}

const dbTargets = [
  baseUri, // SEO-Om-dev
  baseUri.replace("SEO-Om-dev", "SEO-Om"), // SEO-Om (PROD)
];

async function updateDb(targetUri) {
  const dbName = targetUri.includes("SEO-Om-dev") ? "SEO-Om-dev" : "SEO-Om";
  console.log(`\n========================================`);
  console.log(`Updating Database: [${dbName}]`);
  console.log(`========================================`);

  const conn = await mongoose.createConnection(targetUri).asPromise();
  const db = conn.db;

  // 1. Fix seo_templates: change non-www gaavconnect.in to www.gaavconnect.in
  const templates = await db.collection("seo_templates").find({}).toArray();
  for (const t of templates) {
    if (t.canonicalTemplate && t.canonicalTemplate.includes("https://gaavconnect.in/")) {
      const fixedCanonical = t.canonicalTemplate.replace("https://gaavconnect.in/", "https://www.gaavconnect.in/");
      await db.collection("seo_templates").updateOne(
        { _id: t._id },
        { $set: { canonicalTemplate: fixedCanonical, updatedAt: new Date() } }
      );
      console.log(`Fixed template [${t.entityType}]: ${fixedCanonical}`);
    }
  }

  // 2. Fix seo_settings: ensure siteUrl is https://www.gaavconnect.in
  const settings = await db.collection("seo_settings").findOne({ key: "global" });
  if (settings) {
    if (!settings.siteUrl || settings.siteUrl === "https://gaavconnect.in") {
      await db.collection("seo_settings").updateOne(
        { key: "global" },
        { $set: { siteUrl: "https://www.gaavconnect.in", updatedAt: new Date() } }
      );
      console.log("Updated seo_settings.siteUrl to https://www.gaavconnect.in");
    }
  }

  // 3. Fix businesses with missing or malformed SEO
  // A. शुभांगी बिल्डिंग मटेरियल सप्लायर (slug: "business" -> "shubhangi-building-material-supplier-ghoti")
  const shubhangiOld = await db.collection("businesses").findOne({ slug: "business" });
  const shubhangiNew = await db.collection("businesses").findOne({ slug: "shubhangi-building-material-supplier-ghoti" });
  const shubhangiDoc = shubhangiOld || shubhangiNew;

  if (shubhangiDoc) {
    await db.collection("businesses").updateOne(
      { _id: shubhangiDoc._id },
      {
        $set: {
          slug: "shubhangi-building-material-supplier-ghoti",
          name: "Shubhangi Building Material Supplier (शुभांगी बिल्डिंग मटेरियल सप्लायर)",
          tagline: "उत्तम दर्जाचे सिमेंट, वाळू, विटा, खडी व मुरूम सप्लायर घोटी | Reliable Construction Supplies in Ghoti & Igatpuri",
          description: "शुभांगी बिल्डिंग मटेरियल सप्लायर (Shubhangi Building Material Supplier, Ghoti), managed by Sarthak Waghchaure (सार्थक वाघचौरे), is a leading construction materials and building supplies provider located in Ghoti, Taluka Igatpuri, Nashik District.\n\nWe supply premium quality building materials for residential construction, commercial projects, farmhouses, and industrial development across Ghoti, Igatpuri, and the NH-160 highway corridor:\n• सिमेंट (Branded Cement): UltraTech, ACC, Ambuja, and Birla A1 cement bags.\n• नदीची वाळू व क्रश सँड (River Sand & Crushed Sand / M-Sand): Screened, washed, and high-strength construction sand.\n• खडी (Aggregates & Gravel): 10mm, 20mm, and 40mm blue metal aggregates for RCC slab casting and foundation work.\n• विटा (Clay Bricks & Fly Ash Bricks): High-strength red clay bricks, concrete blocks, and AAC light-weight blocks.\n• मुरूम व माती भराव (Murrum & Earth Filling): High-quality compacting murrum for foundation filling and road development.\n• प्लंबिंग व ड्रेनेज सिमेंट पाईप्स (RCC Cement Pipes): Hume pipes and drainage covers.\n\nWe guarantee on-time tractor and tipper delivery directly to your construction site. Contact Sarthak Waghchaure on 7709327130 or 7276443359 for wholesale rates and prompt supply.",
          businessType: "retail",
          services: [
            "सिमेंट सप्लाय (UltraTech, ACC, Ambuja Cement)",
            "नदीची वाळू व एम-सँड (River Sand & M-Sand Supply)",
            "बांधकाम खडी (10mm, 20mm, 40mm Aggregates)",
            "लाल विटा व फ्लाय ॲश ब्रिक्स (Clay & Concrete Bricks)",
            "मुरूम व माती भराव (Murrum Foundation Filling)",
            "RCC सिमेंट पाईप्स व ड्रेनेज कव्हर (Hume Pipes)",
            "साइटवर वेळेवर डिलिव्हरी (Tipper & Tractor Transport)",
            "होलसेल व रिटेल सप्लाय (Wholesale Contractor Supply)"
          ],
          seo: {
            title: "Shubhangi Building Material Supplier Ghoti | Cement, Sand & Bricks",
            description: "शुभांगी बिल्डिंग मटेरियल सप्लायर (Shubhangi Building Materials, Ghoti). Managed by Sarthak Waghchaure. Top supplier of UltraTech cement, river sand, bricks, and 10/20mm metal aggregates in Ghoti & Igatpuri.",
            canonicalUrl: "https://www.gaavconnect.in/businesses/shubhangi-building-material-supplier-ghoti",
            noIndex: false
          },
          updatedAt: new Date(),
        }
      }
    );
    console.log(`Updated Shubhangi Building Materials: slug 'shubhangi-building-material-supplier-ghoti'`);
  }

  // B. SUNIL READYMADE AND SAREE CENTRE
  const sunil = await db.collection("businesses").findOne({ slug: "sunil-readymade-and-saree-centre" });
  if (sunil) {
    await db.collection("businesses").updateOne(
      { _id: sunil._id },
      {
        $set: {
          name: "Sunil Readymade and Saree Centre",
          tagline: "A Legacy of Trust Since 1992 | Complete Family Clothing, Sarees & Readymade Garments in Ghoti",
          description: "Sunil Readymade and Saree Centre (सुनील रेडीमेड अँड साडी सेंटर, घोटी), established in 1992 and managed by Sunil Mutha, is one of Ghoti and Igatpuri’s oldest and most prestigious family clothing stores with over 32+ years of community trust.\n\nWe offer an exquisite collection of traditional and modern fashion for all generations:\n• Exclusive Sarees: Paithani, Kanjeevaram, Banarasi, Nauvari, Chanderi, pure silk wedding sarees, designer party wear sarees, daily wear cotton and chiffon sarees.\n• Men's Wear: Branded formal shirts, trousers, jeans, T-shirts, traditional Kurta-Pyjama sets, and wedding sherwanis.\n• Women's Ethnic & Western Wear: Designer kurtis, dress materials, salwar kameez, lehenga cholis, dupattas, and Western tops.\n• Kids & Infants Wear: Festive suits, frocks, casual sets, school uniforms, and infant clothing.\n• Seasonal & Wedding Collections: Special festive and marriage wear with personalized styling and budget-friendly wholesale packages.\n\nLocated in the heart of Ghoti market on Old Agra Road, Sunil Readymade and Saree Centre welcomes families from across Igatpuri, Ghoti, and surrounding Nashik district villages. Contact 9422269565 or 8928343421 for festive collections and offers.",
          services: [
            "Designer & Traditional Wedding Sarees (Paithani, Silk, Nauvari)",
            "Exclusive Men's Formal, Casual & Ethnic Wear",
            "Women's Designer Kurtis, Salwar Suits & Dress Materials",
            "Kids & Toddler Festive Fashion & Daily Wear",
            "Wedding & Family Trousseau Packages",
            "School Uniforms & Seasonal Winter Wear",
            "Wholesale & Retail Family Clothing Supply"
          ],
          seo: {
            title: "Sunil Readymade and Saree Centre Ghoti | Family Wear & Sarees",
            description: "Sunil Readymade and Saree Centre (सुनील रेडीमेड अँड साडी सेंटर, घोटी) est. 1992 by Sunil Mutha. Premium Paithani sarees, men's & women's wear, kids clothing in Ghoti.",
            canonicalUrl: "https://www.gaavconnect.in/businesses/sunil-readymade-and-saree-centre",
            noIndex: false
          },
          updatedAt: new Date(),
        }
      }
    );
    console.log("Updated Sunil Readymade and Saree Centre SEO & details");
  }

  // C. BINNARS tours and travels
  const binnar = await db.collection("businesses").findOne({ slug: "binnars-tours-and-travels-best-car-and-bus-rental-in-igatpuri" });
  if (binnar) {
    await db.collection("businesses").updateOne(
      { _id: binnar._id },
      {
        $set: {
          name: "Binnars Tours and Travels (बिन्नर टूर्स अँड ट्रॅव्हल्स)",
          tagline: "Best Car, Bus & Tempo Traveller Rental in Igatpuri | 24/7 Outstation & Sightseeing Travel",
          description: "Binnars Tours and Travels (बिन्नर टूर्स अँड ट्रॅव्हल्स, इगतपुरी), managed by Chetan Binnar, provides reliable and comfortable car, bus, and luxury passenger vehicle rentals across Igatpuri, Ghoti, and Nashik District.\n\nWhether you need an AC luxury sedan for Mumbai airport drops, an Ertiga or Innova for family sightseeing around Igatpuri waterfalls and Bhandardara, or an AC bus / Force Traveller for corporate outings and Shirdi pilgrimage tours, Binnars Travels delivers clean vehicles and experienced professional drivers.\n\nServices offered:\n• Igatpuri Monsoon Sightseeing (Bhavali Dam, Vaitarna, Ghatandevi, Camel Valley)\n• Shirdi & Trimbakeshwar Jyotirlinga Darshan Tours\n• Outstation Cabs: Mumbai-Nashik NH-160 highway transfers & Pune trips\n• Wedding & Corporate Group Bus / Minibus Rentals\n• 24/7 Emergency Cabs & Punctual Pickup\n\nCall Chetan Binnar on 9834880393 or 9850065514 for prompt booking and competitive transparent rates.",
          services: [
            "AC Car Rental (Innova, Ertiga, Swift Dzire, Sedan)",
            "Luxury AC Bus & Minibus Rental for Weddings & Events",
            "Igatpuri Monsoon Sightseeing & Waterfall Tour Packages",
            "Bhandardara Lake & Kalsubai Peak Trek Transportation",
            "Shirdi Sai Baba & Trimbakeshwar Darshan Cabs",
            "Mumbai Airport Pickup & Drop Taxi Service",
            "24x7 Outstation Travel & Corporate Vehicle Rental"
          ],
          seo: {
            title: "Binnars Tours & Travels Igatpuri | Car & Bus Rental Service",
            description: "Binnars Tours and Travels in Igatpuri by Chetan Binnar. Luxury AC cars, tempo travellers & buses for Igatpuri sightseeing, Shirdi tours, Mumbai drops & weddings.",
            canonicalUrl: "https://www.gaavconnect.in/businesses/binnars-tours-and-travels-best-car-and-bus-rental-in-igatpuri",
            noIndex: false
          },
          updatedAt: new Date(),
        }
      }
    );
    console.log("Updated Binnars Tours and Travels SEO & details");
  }

  // D. B K AGRO INDUSTRIES
  const bkAgro = await db.collection("businesses").findOne({ slug: "b-k-agro-industries" });
  if (bkAgro) {
    await db.collection("businesses").updateOne(
      { _id: bkAgro._id },
      {
        $set: {
          name: "B K Agro Industries (बी के ॲग्रो इंडस्ट्रीज)",
          tagline: "Manufacturers & Wholesale Suppliers of Premium Indrayani, Wada Kolam & Lachkari Rice in Ghoti",
          description: "B K Agro Industries (बी के ॲग्रो इंडस्ट्रीज, घोटी), managed by Manish Picha and located opposite Ganpati Hospital on Station Road, Ghoti (Taluka Igatpuri, Nashik District), is one of Maharashtra’s premier rice processing mills and wholesale grain suppliers.\n\nWe specialize in milling, grading, sorting, and wholesale packaging of premium regional rice varieties harvested from the fertile soils of Igatpuri and western ghats:\n• Pure Ghoti Indrayani Rice (सुवासिक इंद्रायणी तांदूळ): Renowned for its natural aromatic fragrance, soft texture, and rich taste.\n• Authentic Wada Kolam Rice (वाडा कोलम): Fine-grain, daily staple rice polished and stone-free for families, caterers, and hotels.\n• 1008 Lachkari Rice (लचकारी तांदूळ): Long-grain polished rice preferred for weddings, feasts, and biryani preparations.\n• Broken Rice & Bran (कणी व कोंडा): High-nutrition animal fodder and cattle feed supply for dairy farmers.\n\nEquipped with modern Sortex cleaning and packaging machinery, B K Agro Industries supplies retail stores, supermarkets, wedding caterers, and bulk grain distributors across Mumbai, Thane, Pune, and Nashik. Contact Manish Picha on 8805816500 or 9822295965 for current mandi wholesale prices and bulk orders.",
          services: [
            "Premium Ghoti Indrayani Rice Wholesale Supply",
            "Authentic Wada Kolam Rice Processing & Distribution",
            "1008 Lachkari Long Grain Rice for Catering & Weddings",
            "Custom 25kg, 30kg & 50kg Branded Rice Bag Packaging",
            "Sortex Cleaned, Stone-Free & Dust-Free Grain Quality",
            "Direct Wholesale Supply to Mumbai, Thane & Nashik Markets",
            "Rice Bran & Cattle Feed By-Products for Dairy Farms"
          ],
          seo: {
            title: "B K Agro Industries Ghoti | Pure Indrayani & Wada Kolam Rice Mill",
            description: "B K Agro Industries by Manish Picha on Station Road, Ghoti. Leading manufacturers and wholesale suppliers of premium Indrayani, Wada Kolam, and 1008 Lachkari rice in Igatpuri.",
            canonicalUrl: "https://www.gaavconnect.in/businesses/b-k-agro-industries",
            noIndex: false
          },
          updatedAt: new Date(),
        }
      }
    );
    console.log("Updated B K Agro Industries SEO & details");
  }

  // E. Ensure Shreeram Motors in DEV has all images if they are missing
  const shreeram = await db.collection("businesses").findOne({ slug: "shreeram-motors-ghoti" });
  if (shreeram && (!shreeram.coverImage?.url || !shreeram.logo?.url)) {
    await db.collection("businesses").updateOne(
      { _id: shreeram._id },
      {
        $set: {
          logo: {
            url: "https://res.cloudinary.com/dxqpqgu8s/image/upload/v1793187891/seo-product/businesses/logos/d3f8cc47-952f-43bf-badb-161ae9057243.jpg",
            publicId: "seo-product/businesses/logos/d3f8cc47-952f-43bf-badb-161ae9057243",
            alt: "Shreeram Motors - Official Verified Logo"
          },
          coverImage: {
            url: "https://res.cloudinary.com/dxqpqgu8s/image/upload/v1793188536/seo-product/businesses/covers/5cfdc65a-464a-4131-a783-4bfab31acee6.jpg",
            publicId: "seo-product/businesses/covers/5cfdc65a-464a-4131-a783-4bfab31acee6",
            alt: "Shreeram Motors - Storefront & Premises in Ghoti, Nashik"
          },
          images: [
            {
              url: "https://res.cloudinary.com/dxqpqgu8s/image/upload/v1793188555/seo-product/businesses/gallery/b2fcc295-ba85-48aa-998b-d1d4ef2b7b3a.jpg",
              publicId: "seo-product/businesses/gallery/b2fcc295-ba85-48aa-998b-d1d4ef2b7b3a",
              alt: "Shreeram Motors - Business Photo 1 in Ghoti"
            }
          ],
          updatedAt: new Date()
        }
      }
    );
    console.log("Updated Shreeram Motors images");
  }

  // 4. Update any existing canonicalUrl in businesses if they had non-www
  const bizWithNonWww = await db.collection("businesses").find({
    "seo.canonicalUrl": { $regex: "^https://gaavconnect\\.in" }
  }).toArray();
  for (const b of bizWithNonWww) {
    const fixedUrl = b.seo.canonicalUrl.replace("https://gaavconnect.in", "https://www.gaavconnect.in");
    await db.collection("businesses").updateOne(
      { _id: b._id },
      { $set: { "seo.canonicalUrl": fixedUrl, updatedAt: new Date() } }
    );
    console.log(`Updated business [${b.slug}] canonical: ${fixedUrl}`);
  }

  await conn.close();
  console.log(`Finished updates for [${dbName}]!`);
}

async function run() {
  for (const target of dbTargets) {
    await updateDb(target);
  }
  console.log("\nAll database migrations complete!");
}

run().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
