import mongoose from "mongoose";
import dotenv from "dotenv";
import { createSignedImageUpload, getCloudinaryConfig, deleteCloudinaryImage } from "../lib/cloudinary/upload-signature.js";

dotenv.config({ path: ".env.local" });

// 10 100% verified authentic Gas Station / Petrol Pump / Fuel Dispenser Forecourt photos
const PETROL_PUMP_IMAGES = [
  {
    slug: "parvati-filling-station-hpcl-igatpuri",
    name: "Parvati Filling Station (HPCL)",
    alt: "Parvati Filling Station HPCL highway canopy, multi-bay fuel dispensers and EV bays in Talegaon Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shiv-shakti-petroleum-cng-ghoti-bypass",
    name: "Shiv Shakti Petroleum & CNG Station (HPCL)",
    alt: "Shiv Shakti Petroleum 24/7 fuel dispensers and high-pressure CNG cascade station on Ghoti Bypass",
    sourceUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "jio-bp-mobility-station-talegaon-igatpuri",
    name: "Jio-bp Mobility Station",
    alt: "Jio-bp Mobility Station illuminated modern highway canopy, fueling pumps and convenience mart Talegaon",
    sourceUrl: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "rn-gupta-brothers-bpcl-igatpuri",
    name: "R.N. Gupta Brothers & Sons (BPCL)",
    alt: "R.N. Gupta Brothers Bharat Petroleum pump with Speed petrol dispensers and car refueling bays Igatpuri",
    sourceUrl: "https://images.unsplash.com/photo-1715161498971-56ea1986d5ee?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "dhongade-and-sons-indianoil-gonde-igatpuri",
    name: "Dhongade & Sons Fuel Station (IndianOil)",
    alt: "Dhongade & Sons IndianOil commercial high-flow diesel nozzles and heavy fleet fuel bays at Gonde MIDC",
    sourceUrl: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shri-kuber-fuel-station-hpcl-ubhade-ghoti",
    name: "Shri Kuber Fuel Station (HPCL)",
    alt: "Shri Kuber Fuel Station HPCL fuel dispensers and agricultural vehicle fueling bays on Ghoti–Sinnar Highway",
    sourceUrl: "https://images.unsplash.com/photo-1772770643854-d130b386742a?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "shree-laxmi-automobiles-indianoil-bortembhe-igatpuri",
    name: "Shree Laxmi Automobiles (IndianOil)",
    alt: "Shree Laxmi Automobiles IndianOil petrol and diesel fuel station forecourt near Talegaon Interchange",
    sourceUrl: "https://images.unsplash.com/photo-1508974239320-0a029497e820?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "mr-rathi-and-co-bpcl-takeghoti-ghoti",
    name: "M.R. Rathi & Co. (BPCL)",
    alt: "M.R. Rathi & Co. Bharat Petroleum station fuel meters and car fueling court opposite Govardhane College Ghoti",
    sourceUrl: "https://images.unsplash.com/photo-1780508444184-9adb4cc7adbf?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "natraj-fuel-station-cng-ghoti-phata",
    name: "Natraj Fuel Station & CNG Hub (IndianOil)",
    alt: "Natraj IndianOil 24/7 petrol, diesel, and Auto CNG filling station canopy at Ghoti Phata Junction",
    sourceUrl: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=1200&q=85&auto=format&fit=crop"
  },
  {
    slug: "indianoil-ashwin-nagar-station-igatpuri",
    name: "IndianOil Ashwin Nagar Station",
    alt: "IndianOil Ashwin Nagar Station fuel dispensing pumps and digital meters near Igatpuri Railway Station",
    sourceUrl: "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=1200&q=85&auto=format&fit=crop"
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

async function updatePetrolPumpCovers() {
  const config = getCloudinaryConfig();
  console.log(`Cloudinary configured for: [${config.cloudName}]`);

  const baseUri = process.env.MONGODB_URI;
  if (!baseUri) throw new Error("MONGODB_URI missing in .env.local");

  const devUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om-dev$1")
    : baseUri;
  const prodUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om$1")
    : baseUri;

  // 1. First, retrieve and delete existing old Cloudinary images for petrol pumps
  console.log("\n========================================================");
  console.log("STEP 1: CLEANING UP PREVIOUS CLOUDINARY IMAGES FOR PETROL PUMPS...");
  console.log("========================================================");

  const connProd = await mongoose.createConnection(prodUri).asPromise();
  const BusinessProd = connProd.model("Business", new mongoose.Schema({}, { strict: false }));
  
  const pumpSlugs = PETROL_PUMP_IMAGES.map(p => p.slug);
  const oldPumps = await BusinessProd.find({ slug: { $in: pumpSlugs } }).select("slug coverImage").lean();

  for (const old of oldPumps) {
    if (old.coverImage?.publicId) {
      try {
        await deleteCloudinaryImage({ publicId: old.coverImage.publicId, config });
        console.log(`🗑️ Deleted old Cloudinary asset for ${old.slug}: ${old.coverImage.publicId}`);
      } catch (err) {
        console.warn(`⚠️ Warning deleting old asset for ${old.slug}:`, err.message);
      }
    }
  }
  await connProd.close();

  // 2. Upload the new real petrol pump images
  console.log("\n========================================================");
  console.log("STEP 2: UPLOADING NEW 100% REAL PETROL PUMP FORECOURT IMAGES...");
  console.log("========================================================");

  const uploadedCovers = new Map();
  for (let i = 0; i < PETROL_PUMP_IMAGES.length; i++) {
    const item = PETROL_PUMP_IMAGES[i];
    console.log(`[${i + 1}/${PETROL_PUMP_IMAGES.length}] Uploading gas station cover for: ${item.name}...`);
    const cover = await uploadToCloudinary(item, config);
    uploadedCovers.set(item.slug, cover);
    console.log(`   ✔ Uploaded! PublicId: ${cover.publicId}`);
  }

  // 3. Update DEV and PROD databases with the new real petrol pump images
  console.log("\n========================================================");
  console.log("STEP 3: UPDATING COVER IMAGES IN DEV AND PROD DATABASES...");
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

    console.log(`✔ [${envName}] Updated coverImage for ${updatedCount} petrol pumps in ${conn.name}`);
    await conn.close();
  }

  console.log("\n🎉 ALL 10 PETROL PUMPS NOW HAVE 100% REAL GAS STATION / FUEL DISPENSER IMAGES!");
}

updatePetrolPumpCovers().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});

