import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const LOCATIONS_ENRICHED = [
  {
    slug: "ghoti",
    name: "Ghoti",
    marathiName: "घोटी",
    type: "town",
    tagline: "Crossroads of NH-160 & Samruddhi • World-Renowned Indrayani Rice & Agro Hub",
    description: "Ghoti (Ghoti Budruk) is a pivotal commercial trading hub and historic highway crossroads located at the foothills of the Western Ghats in Igatpuri Taluka, Nashik District, Maharashtra. Situated along the major Mumbai-Nashik National Highway (NH-160) and serving as the direct transit gateway between Mumbai, Kasara Ghat, the Samruddhi Mahamarg expressway, Bhandardara, and Mount Kalsubai, Ghoti is known throughout Maharashtra for its agricultural vigor, bustling weekly agricultural mandis, and premier rice milling industry. The region's mineral-rich Sahyadri soil and monsoon river streams yield the celebrated fragrant Ghoti Indrayani and Wada Kolam rice varieties. In winter (October to February), Ghoti experiences refreshing mountain breezes, morning mist rolling over nearby Bhavali Dam, and pleasant daytime temperatures between 14°C and 26°C. The town's vibrant bazaars, 24/7 highway dhabas serving authentic wood-fired Gavran chicken and pithla-bhakri, automobile engineering workshops, and agro-service centers make it an indispensable lifeline for both local farmers and thousands of daily interstate highway commuters.",
    seo: {
      title: "Ghoti Town Directory | Highway Dhabas, Rice Mills & APMC Mandi",
      description: "Discover verified shops, authentic Indrayani rice mills, 24/7 highway dhabas, garages, and medical services in Ghoti Budruk, Nashik district on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "igatpuri",
    name: "Igatpuri",
    marathiName: "इगतपुरी",
    type: "town",
    tagline: "Western Ghats Hill Station Gateway • Foggy Winter Stays & Waterfalls",
    description: "Perched atop the legendary Thal Ghat (Kasara Ghat) at an elevation of 600 meters in the Sahyadri mountains, Igatpuri is Maharashtra's premier monsoon and winter hill station getaway. Renowned for its emerald valley viewpoints, cool mountain climate, cascading monsoon waterfalls, and tranquil forests, Igatpuri serves as the world headquarters of Vipassana Meditation at Dhamma Giri, featuring the iconic golden Myanmar Pagoda. In winter (October to March), morning temperatures regularly drop to a crisp 12°C to 15°C with dense fog blanketing the valleys, creating perfect conditions for lakeside camping at Talegaon lake, hiking Tringalwadi Fort, exploring Camel Valley gorges, and weekend staycations in luxury mountain villas. Connected directly via the Central Railway mainline and NH-160 highway, Igatpuri boasts a thriving tourism ecosystem of boutique agro-resorts, pure-veg family restaurants, adventure camping operators, and local tribal handicrafts.",
    seo: {
      title: "Igatpuri Hill Station Directory | Resorts, Camping, Dhabas & Places",
      description: "Plan your trip to Igatpuri hill station. Explore verified luxury resorts, lakeside camping, Dhamma Giri Vipassana, highway dhabas, and winter viewpoints.",
      noIndex: false
    }
  },
  {
    slug: "trimbakeshwar",
    name: "Trimbakeshwar",
    marathiName: "त्र्यंबकेश्वर",
    type: "town",
    tagline: "Sacred Jyotirlinga • Origin of Godavari River • Ancient Brahmagiri Heritage",
    description: "Nestled at the base of the dramatic Brahmagiri mountain cliffs 28 km west of Nashik, Trimbakeshwar is one of the holiest pilgrimage destinations in the world. It enshrines one of the twelve sacred Jyotirlingas of Lord Shiva, distinctively venerated for its three-faced Trimurti Linga representing Brahma, Vishnu, and Shiva. Trimbakeshwar is also celebrated as the sacred geographical origin of the holy Godavari River (Dakshin Ganga), which cascades down from Brahmagiri fissures into the monumental stepped waters of Kushavarta Kund. The town is rich in Peshwa-era black basalt Hemadpanthi architecture, historic Vedic pathashalas, dharmashalas, and religious hospitality. In winter, pilgrims and travelers enjoy pleasant 15°C to 25°C weather, making it the perfect season for holy darshan, parikrama around Brahmagiri hill, climbing the 80-degree vertical rock stairs of nearby Harihar Fort, and visiting the sacred Hanuman birthplace at Anjaneri.",
    seo: {
      title: "Trimbakeshwar Temple & Town Directory | Jyotirlinga Darshan, Stays & Pooja",
      description: "Complete guide to Trimbakeshwar town. Find verified dharmashalas, hotels, VIP darshan details, pooja services, and local businesses in Nashik district.",
      noIndex: false
    }
  },
  {
    slug: "nashik",
    name: "Nashik",
    marathiName: "नाशिक",
    type: "city",
    tagline: "Wine Capital of India • Ancient Godavari Heritage & Industrial Powerhouse",
    description: "Spanning the banks of the sacred Godavari River in northwest Maharashtra, Nashik is a dynamic metropolis that seamlessly blends mythological antiquity with rapid modern industrial and agricultural prosperity. Historically celebrated as the setting for pivotal episodes of the Ramayana in holy Panchavati, Ramkund, and Sita Gumpha, Nashik hosts the sacred Simhastha Kumbh Mela once every 12 years. In modern times, the city has earned international acclaim as the 'Wine Capital of India', anchored by rolling vineyards like Sula and York. Nashik also boasts a powerful manufacturing and engineering ecosystem across Ambad and Satpur MIDCs, multi-specialty healthcare hospitals, premier educational universities, and Maharashtra's legendary Misal Pav culinary culture. Winter in Nashik offers glorious sunny days and cool evenings (12°C–24°C), making it a prime destination for wine tours, heritage trails, and commercial shopping.",
    seo: {
      title: "Nashik City Business & Tourism Directory | Wine, Temples & Hospitals",
      description: "Explore verified local shops, multi-specialty hospitals, Sula vineyards, Panchavati temples, and authentic restaurants across Nashik City on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "sinnar",
    name: "Sinnar",
    marathiName: "सिन्नर",
    type: "town",
    tagline: "Gondeshwar Temple Heritage • MIDC Manufacturing & Trade Hub",
    description: "Located 30 km southeast of Nashik on the Pune-Nashik highway corridor, Sinnar is an ancient historical town and an economic growth engine of North Maharashtra. The town is globally renowned for the 11th-century Gondeshwar Temple, a pristine architectural marvel built in the classic panchayatana style entirely from carved stone by the Seuna (Yadava) dynasty. In modern commercial commerce, Sinnar houses the massive Malegaon-Sinnar MIDC industrial zone, featuring automobile component manufacturers, electrical machinery plants, engineering fabrication units, and packaging giants. Sinnar serves as a vital junction connecting Nashik, Sangamner, Shirdi, and Pune, supported by robust agricultural markets, hardware merchants, and transport logistics.",
    seo: {
      title: "Sinnar Town Directory | Gondeshwar Temple, MIDC Industries & Services",
      description: "Connect with verified industrial manufacturers, engineering workshops, hardware suppliers, and retail businesses in Sinnar, Nashik district.",
      noIndex: false
    }
  },
  {
    slug: "shirdi",
    name: "Shirdi",
    marathiName: "शिर्डी",
    type: "town",
    tagline: "Universal Spiritual Capital of Sai Baba • Pilgrim Hospitality Hub",
    description: "Located in the Rahata taluka of Ahmednagar district adjacent to the Nashik border, Shirdi is the revered universal sanctuary of the 19th-century saint Sai Baba. Attracting millions of global devotees annually with his timeless teachings of 'Shraddha' (Faith) and 'Saburi' (Patience), Shirdi boasts world-class pilgrim infrastructure, including the grand Sai Baba Samadhi Mandir, Gurusthan, Dwarkamai, and Lendi Baug. The town supports an extensive hospitality sector comprising hundreds of hotels, pure-vegetarian bhojanalayas, religious souvenir markets, tour operators, and direct connectivity via Shirdi International Airport and the Sainagar Shirdi railway terminus.",
    seo: {
      title: "Shirdi Town & Hotel Directory | Sai Baba Darshan, Stays & Services",
      description: "Find verified hotels, budget dharmashalas, taxi services, restaurants, and shops near Sai Baba Samadhi Mandir in Shirdi on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "pune",
    name: "Pune",
    marathiName: "पुणे",
    type: "city",
    tagline: "Oxford of the East • Automotive, IT & Cultural Capital of Maharashtra",
    description: "Pune is Maharashtra's preeminent cultural, educational, and technological powerhouse, celebrated as the historic seat of the Peshwas and the vibrant intellectual center of western India. Nestled against the Sahyadri mountains, Pune is a global leader in automotive engineering, heavy manufacturing, information technology hubs across Hinjawadi and Magarpatta, and premier research academies. The city maintains strong economic and transit links with rural Nashik, Ghoti, and Ahmednagar, driving agricultural supply chains, agro-equipment trading, and educational exchange.",
    seo: {
      title: "Pune Business & Trade Directory | Manufacturing, Tech & Education",
      description: "Connect with verified suppliers, industrial manufacturers, transport services, and business networks in Pune, Maharashtra on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "mumbai",
    name: "Mumbai",
    marathiName: "मुंबई",
    type: "city",
    tagline: "Financial Capital of India • Wholesale Trade & Maritime Commerce Gateway",
    description: "Mumbai, the commercial and financial capital of India, is the vibrant engine of national trade, banking, shipping, and entertainment. Anchored by major ports, corporate headquarters, and sprawling wholesale commercial markets, Mumbai is connected directly to Nashik District via the four-lane NH-160 highway and the Central Railway suburban corridor ending at Kasara. Thousands of businesses in Ghoti, Igatpuri, and Nashik supply fresh agricultural produce, Indrayani rice, and industrial materials directly to Mumbai wholesale networks.",
    seo: {
      title: "Mumbai Commercial & Wholesale Directory | Trade, Logistics & Services",
      description: "Discover verified trade partners, suppliers, logistics services, and wholesale distributors connecting Mumbai and Maharashtra on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "thane",
    name: "Thane",
    marathiName: "ठाणे",
    type: "city",
    tagline: "City of Lakes • Industrial Hub & Northeast Transit Gateway",
    description: "Thane is a bustling metropolitan hub and industrial center situated immediately northeast of Mumbai, serving as the essential bridge between the coastal Mumbai Metropolitan Region (MMR) and the inland districts of Nashik and Pune. Known as the 'City of Lakes', Thane is a major transit junction along the NH-160 corridor, linking suburban commuters to Kasara Ghat, Igatpuri, and Ghoti, with flourishing retail, engineering, logistics, and residential sectors.",
    seo: {
      title: "Thane City Business Directory | Industrial Hub, Logistics & Services",
      description: "Explore verified businesses, manufacturing units, transport services, and local trade networks across Thane on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "kalyan",
    name: "Kalyan",
    marathiName: "कल्याण",
    type: "city",
    tagline: "Historic Railway Junction • Vibrant Suburban Commercial Bazaars",
    description: "Kalyan is a pivotal railway junction and historical trading city in the Thane district, where the Central Railway lines bifurcate toward Nashik/Kasara in the northeast and Pune in the southeast. With roots dating back to ancient Roman trade along the Ulhas River, modern Kalyan thrives as a bustling retail and commercial nexus, providing direct daily rail and road connectivity for passengers and cargo traveling toward the Western Ghats and Nashik.",
    seo: {
      title: "Kalyan City Directory | Railway Junction, Retail Bazaars & Services",
      description: "Find verified local shops, transit services, retail businesses, and commercial trade partners in Kalyan-Dombivli on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "navi-mumbai",
    name: "Navi Mumbai",
    marathiName: "नवी मुंबई",
    type: "city",
    tagline: "Planned Commercial Metropolis • Asia's Largest APMC Wholesale Mandi",
    description: "Navi Mumbai is a world-class planned modern metropolis renowned for hosting the monumental APMC Agricultural Produce Market Committee in Vashi—the largest wholesale commodity marketplace in Asia. Farmers and rice millers from Ghoti, Igatpuri, and Nashik send daily truckloads of Indrayani rice, fresh onions, tomatoes, and vegetables to Navi Mumbai wholesale markets for distribution across India and international maritime export.",
    seo: {
      title: "Navi Mumbai Commercial Directory | APMC Wholesale, Logistics & Tech",
      description: "Connect with verified APMC wholesale traders, logistics hubs, industrial suppliers, and businesses in Navi Mumbai on GaavConnect.",
      noIndex: false
    }
  },
  {
    slug: "chhatrapati-sambhajinagar",
    name: "Chhatrapati Sambhajinagar",
    marathiName: "छत्रपती संभाजीनगर",
    type: "city",
    tagline: "Tourism Capital of Maharashtra • UNESCO Ajanta & Ellora Gateway",
    description: "Chhatrapati Sambhajinagar (formerly Aurangabad) is the internationally acclaimed tourism and industrial capital of the Marathwada region. The direct gateway to the UNESCO World Heritage monuments of Ajanta and Ellora Caves, the magnificent Bibi Ka Maqbara, and Daulatabad Fort, the city is connected directly to Nashik and Ghoti via the world-class Samruddhi Mahamarg expressway, fostering rapid economic, industrial, and tourist exchange.",
    seo: {
      title: "Chhatrapati Sambhajinagar Directory | Heritage Tourism & Industries",
      description: "Discover verified tourism operators, manufacturing industries, hotels, and businesses in Chhatrapati Sambhajinagar on GaavConnect.",
      noIndex: false
    }
  }
];

async function updateAllLocations() {
  const devUri = process.env.MONGODB_URI;
  const prodUri = devUri.replace("SEO-Om-dev", "SEO-Om");

  for (const [envName, uri] of [["DEV", devUri], ["PROD", prodUri]]) {
    console.log(`\n========================================`);
    console.log(`UPDATING ALL 12 LOCATIONS WITH RICH CONTENT IN [${envName}] DB...`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    console.log(`Connected to: ${conn.name}`);

    const Location = conn.model("Location", new mongoose.Schema({}, { strict: false }));

    for (const loc of LOCATIONS_ENRICHED) {
      const updateData = {
        description: loc.description,
        tagline: loc.tagline,
        marathiName: loc.marathiName,
        type: loc.type,
        "seo.title": loc.seo.title,
        "seo.description": loc.seo.description,
        "seo.noIndex": false,
        updatedAt: new Date()
      };

      const res = await Location.updateOne(
        { slug: loc.slug },
        { $set: updateData }
      );

      if (res.matchedCount > 0) {
        console.log(`✔ [${envName}] ${loc.name} (${loc.slug}) -> UPDATED (${loc.description.length} chars)`);
      } else {
        console.warn(`⚠ [${envName}] ${loc.name} (${loc.slug}) -> NOT FOUND in DB`);
      }
    }

    await conn.close();
  }

  console.log("\n🎉 ALL 12 LOCATIONS IN BOTH DATABASES HAVE RICH CONTENT!");
}

updateAllLocations().catch(err => {
  console.error("Location update error:", err);
  process.exit(1);
});
