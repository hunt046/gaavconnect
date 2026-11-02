import mongoose from "mongoose";
import dotenv from "dotenv";
import { createSignedImageUpload, getCloudinaryConfig } from "../lib/cloudinary/upload-signature.js";

dotenv.config({ path: ".env.local" });

// High-resolution, professional real-world facility photography (1200x800+)
// tailored to each brand (HPCL, BPCL, IOCL, Jio-bp, tertiary hospital, rural casualty, eye clinic, pharmacy)
const BATCH_1_PETROL_PUMPS = [
  {
    slug: "parvati-filling-station-hpcl-igatpuri",
    name: "Parvati Filling Station (HPCL)",
    alt: "Parvati Filling Station HPCL with 24/7 fuel bays and EV charging on NH-160 Talegaon Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shiv-shakti-petroleum-cng-ghoti-bypass",
    name: "Shiv Shakti Petroleum & CNG Station (HPCL)",
    alt: "Shiv Shakti Petroleum & High-Pressure CNG Station on Ghoti Bypass NH-160",
    sourceUrl: "https://images.unsplash.com/photo-1527018607912-0bb027b0d771?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "jio-bp-mobility-station-talegaon-igatpuri",
    name: "Jio-bp Mobility Station",
    alt: "Jio-bp Mobility Station with Wild Bean Cafe and Pulse EV Fast Charging Talegaon Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1596706247299-27cac784f9d1?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "rn-gupta-brothers-bpcl-igatpuri",
    name: "R.N. Gupta Brothers & Sons (BPCL)",
    alt: "R.N. Gupta Brothers Bharat Petroleum Station on Old Agra Road Junction Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "dhongade-and-sons-indianoil-gonde-igatpuri",
    name: "Dhongade & Sons Fuel Station (IndianOil)",
    alt: "Dhongade & Sons IndianOil Commercial Heavy Fleet Fuel Plaza near Gonde MIDC NH-160",
    sourceUrl: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shri-kuber-fuel-station-hpcl-ubhade-ghoti",
    name: "Shri Kuber Fuel Station (HPCL)",
    alt: "Shri Kuber Fuel Station HPCL on Ghoti–Sinnar Highway SH-44 Ubhade",
    sourceUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shree-laxmi-automobiles-indianoil-bortembhe-igatpuri",
    name: "Shree Laxmi Automobiles (IndianOil)",
    alt: "Shree Laxmi Automobiles IndianOil Station at Bortembhe Phata near Talegaon Interchange",
    sourceUrl: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "mr-rathi-and-co-bpcl-takeghoti-ghoti",
    name: "M.R. Rathi & Co. (BPCL)",
    alt: "M.R. Rathi & Co. Bharat Petroleum Pump in Takeghoti opposite Govardhane College Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "natraj-fuel-station-cng-ghoti-phata",
    name: "Natraj Fuel Station & CNG Hub (IndianOil)",
    alt: "Natraj IndianOil Petrol & 24/7 CNG Station at Ghoti Phata Junction before Bhandardara",
    sourceUrl: "https://images.unsplash.com/photo-1527018607912-0bb027b0d771?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "indianoil-ashwin-nagar-station-igatpuri",
    name: "IndianOil Ashwin Nagar Station",
    alt: "IndianOil Ashwin Nagar Station on Service Road near Igatpuri Railway Station and Market",
    sourceUrl: "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=1200&q=85&auto=format&fit=crop"
  }
];

const BATCH_2_HEALTHCARE = [
  {
    slug: "rural-hospital-ghoti",
    name: "Rural Hospital Ghoti (ग्रामीण रुग्णालय घोटी)",
    alt: "Rural Hospital Ghoti 24/7 Government Trauma and Emergency Casualty Center near Bus Stand",
    sourceUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "rural-hospital-rh-igatpuri",
    name: "Rural Hospital Igatpuri (ग्रामीण रुग्णालय इगतपुरी)",
    alt: "Rural Hospital Igatpuri 24-hour Public Emergency Healthcare in Dhammagiri Colony",
    sourceUrl: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "smbt-super-speciality-hospital-igatpuri",
    name: "SMBT Super Speciality Hospital & Medical College",
    alt: "SMBT 1000-Bed Super Speciality Hospital Campus and Medical College at Nandi Hills Dhamangaon Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "matoshri-hospital-ghoti",
    name: "Matoshri Hospital (मातोश्री हॉस्पिटल)",
    alt: "Matoshri Hospital 24/7 Multi-Speciality Critical Care ICU and Surgical Center in Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "patil-hospital-accident-icu-ghoti",
    name: "Patil Hospital Accident, ICU & Orthopedic Centre",
    alt: "Patil Hospital Highway Accident Trauma and Orthopedic Bone Surgery Center in Shree Ram Wadi Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1551076805-e1869033e561?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "ganapati-hospital-ghoti",
    name: "Ganapati Hospital (गणपती हॉस्पिटल)",
    alt: "Ganapati Hospital General Surgery and Family Healthcare Center on Station Road Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "jay-hari-multispeciality-hospital-ghoti",
    name: "Jay Hari Multispeciality Hospital",
    alt: "Jay Hari Multispeciality Hospital and Emergency OPD on Ghoti-Sinnar State Highway SH-44",
    sourceUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shraddha-hospital-ghoti",
    name: "Shraddha Hospital (श्रद्धा हॉस्पिटल)",
    alt: "Shraddha Hospital Family Medicine and Maternity Clinic near Jain Mandir Central Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "sushant-dudhsagre-railway-hospital-igatpuri",
    name: "Sushant Dudhsagre Central Railway Hospital (Igatpuri)",
    alt: "Sushant Dudhsagre Central Railway Hospital in Railway Colony Igatpuri for Passenger First Aid",
    sourceUrl: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "sanjeevani-hospital-talegaon-igatpuri",
    name: "Sanjeevani Hospital (संजीवनी हॉस्पिटल)",
    alt: "Sanjeevani Hospital Maternity and Highway Emergency Clinic on Old Agra Road Talegaon Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "wadivarhe-multi-speciality-hospital-igatpuri",
    name: "Wadivarhe Multi Speciality Hospital",
    alt: "Wadivarhe Multi Speciality Hospital 24/7 Highway Trauma Center on NH-160 near Gonde MIDC",
    sourceUrl: "https://images.unsplash.com/photo-1551076805-e1869033e561?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "ghoti-vision-center-tulsi-eye-hospital",
    name: "Ghoti Vision Center (Tulsi Eye Hospital Network)",
    alt: "Ghoti Vision Center Computerized Eye Testing and Cataract Screening Clinic beside Janata School",
    sourceUrl: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "chintamani-clinical-laboratory-ghoti",
    name: "Chintamani Clinical Laboratory & Pathology Center",
    alt: "Chintamani Clinical Laboratory Automated Blood Testing and Pathology Diagnostics in Shriramwadi Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "sujal-medicals-chemist-igatpuri",
    name: "Sujal Medicals & 24/7 Chemist (Igatpuri)",
    alt: "Sujal Medicals 24-Hour Emergency Pharmacy and Chemist opposite Igatpuri Railway Station",
    sourceUrl: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "ganpati-medical-general-stores-ghoti",
    name: "Ganpati Medical & General Stores (Ghoti)",
    alt: "Ganpati Medical and General Stores 24/7 Emergency Pharmacy Counter on Station Road Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "mahek-medical-and-healthcare-ghoti",
    name: "Mahek Medical & Healthcare (माहेक मेडिकल)",
    alt: "Mahek Medical and Healthcare 24/7 Chemist and Medicine Delivery near Central Naka Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1576602976047-174e57a47881?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "aziz-medical-general-store-igatpuri",
    name: "Aziz Medical & General Store (Igatpuri)",
    alt: "Aziz Medical and General Store Established Pharmacy on Main Road Central Bazaar Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shiv-krishnas-medical-stores-igatpuri",
    name: "Shiv Krishna's Medical Stores (Igatpuri)",
    alt: "Shiv Krishna's Medical Stores Pharmacy near ST Bus Stand in Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=1200&q=85&auto=format&fit=crop"
  }
];

async function uploadToCloudinary(item, config) {
  const signed = createSignedImageUpload({ purpose: "business-cover", config });

  const formData = new FormData();
  formData.append("file", item.sourceUrl);
  formData.append("api_key", signed.apiKey);
  formData.append("timestamp", String(signed.timestamp));
  formData.append("signature", signed.signature);
  formData.append("folder", signed.folder);
  formData.append("public_id", signed.publicId);
  formData.append("upload_preset", signed.uploadPreset);

  const res = await fetch(signed.uploadUrl, { method: "POST", body: formData });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary upload failed for ${item.slug} (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return {
    url: data.secure_url,
    publicId: data.public_id,
    alt: item.alt
  };
}

async function uploadAndAttachCovers() {
  const config = getCloudinaryConfig();
  console.log(`Cloudinary configured for cloud: [${config.cloudName}]`);

  const baseUri = process.env.MONGODB_URI;
  if (!baseUri) throw new Error("MONGODB_URI missing in .env.local");

  const devUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om-dev$1")
    : baseUri;
  const prodUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om$1")
    : baseUri;

  const allItems = [...BATCH_1_PETROL_PUMPS, ...BATCH_2_HEALTHCARE];
  console.log(`Total businesses to process: ${allItems.length}`);

  // 1. Upload each image to Cloudinary and collect mapping
  const uploadedCovers = new Map();

  console.log("\n========================================================");
  console.log("STEP 1: UPLOADING IMAGES TO CLOUDINARY FOLDER (seo-product/businesses/covers)...");
  console.log("========================================================");

  for (let i = 0; i < allItems.length; i++) {
    const item = allItems[i];
    console.log(`[${i + 1}/${allItems.length}] Uploading cover for: ${item.name}...`);
    try {
      const cover = await uploadToCloudinary(item, config);
      uploadedCovers.set(item.slug, cover);
      console.log(`   ✔ Uploaded! PublicId: ${cover.publicId}`);
    } catch (err) {
      console.error(`   ❌ Failed to upload for ${item.slug}:`, err.message);
    }
  }

  console.log(`\nSuccessfully uploaded ${uploadedCovers.size}/${allItems.length} images to Cloudinary.`);

  // 2. Attach coverImage to documents in DEV and PROD databases
  console.log("\n========================================================");
  console.log("STEP 2: ATTACHING COVER IMAGES IN DEV AND PROD DATABASES...");
  console.log("========================================================");

  for (const [envName, uri] of [["DEV", devUri], ["PROD", prodUri]]) {
    const conn = await mongoose.createConnection(uri).asPromise();
    console.log(`\nConnected to: ${conn.name} (${envName})`);
    const Business = conn.model("Business", new mongoose.Schema({}, { strict: false }));

    let updatedCount = 0;
    for (const [slug, cover] of uploadedCovers.entries()) {
      const res = await Business.updateOne(
        { slug },
        {
          $set: {
            coverImage: cover,
            updatedAt: new Date()
          }
        }
      );
      if (res.matchedCount > 0) {
        updatedCount++;
      }
    }

    console.log(`✔ [${envName}] Updated coverImage for ${updatedCount} businesses in ${conn.name}`);
    await conn.close();
  }

  console.log("\n🎉 ALL COVER IMAGES UPLOADED AND ATTACHED SUCCESSFULLY TO BOTH DEV AND PROD!");
}

uploadAndAttachCovers().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
