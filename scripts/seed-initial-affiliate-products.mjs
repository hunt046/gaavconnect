import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const INITIAL_PRODUCTS = [
  {
    title: "PD 20W Wozoyo Fast Car Charger (Type-C & USB-A)",
    tagline: "Dual Port Fast Charging (20W + 18W) for Highway Travel",
    description: "Essential road-trip car charger for Maharashtra highways & expressways. Features Power Delivery 20W Type-C + QC 3.0 USB-A with multi-layer surge protection.",
    price: 569,
    originalPrice: 1499,
    badge: "Amazon's Choice",
    affiliateUrl: "https://www.amazon.in/dp/B0GTVRDSHT?tag=gaavconnect-21",
    image: {
      url: "https://m.media-amazon.com/images/I/61Nl5mK86gL._SX679_.jpg",
      alt: "Wozoyo 20W Fast Car Charger Dual Port",
      publicId: ""
    },
    placement: "travel",
    category: "Travel & Automotive",
    status: "active",
    priority: 10
  },
  {
    title: "Portronics Car Power View 36W Dual Fast Car Charger",
    tagline: "18W USB-A & 36W Type-C Fast Charging with PPS Tech",
    description: "Transparent premium design car charger with safe power delivery for multiple devices on long highway journeys.",
    price: 499,
    originalPrice: 999,
    badge: "Top Rated",
    affiliateUrl: "https://www.amazon.in/dp/B0CKTBGZ4H?tag=gaavconnect-21",
    image: {
      url: "https://m.media-amazon.com/images/I/61m718j8QpL._SX679_.jpg",
      alt: "Portronics 36W Car Power View Fast Charger",
      publicId: ""
    },
    placement: "travel",
    category: "Travel & Automotive",
    status: "active",
    priority: 9
  },
  {
    title: "Kodak 4×6 Glossy Photo Paper (100 Sheets, 210 GSM)",
    tagline: "Crisp studio-grade prints for passport & visa photo sheets",
    description: "Heavyweight 210 GSM high-gloss photo paper for crystal clear face portraits, PAN card photos, and identity documents.",
    price: 299,
    originalPrice: 550,
    badge: "Best Seller",
    affiliateUrl: "https://www.amazon.in/dp/B07YDJFHR8?tag=gaavconnect-21",
    image: {
      url: "https://m.media-amazon.com/images/I/71ZpTf14Z-L._SX679_.jpg",
      alt: "Kodak 4x6 Glossy Photo Paper 100 Sheets",
      publicId: ""
    },
    placement: "tools",
    category: "Office & Printing",
    status: "active",
    priority: 10
  },
  {
    title: "Oddy A4 Thermal Lamination Pouches (100 Microns, 100 Pack)",
    tagline: "Waterproof crystal-clear protection for Aadhaar, PAN & ID cards",
    description: "High-grade 100 micron lamination sheets providing tear-proof, moisture-proof preservation for all identity cards and certificates.",
    price: 389,
    originalPrice: 650,
    badge: "Amazon's Choice",
    affiliateUrl: "https://www.amazon.in/dp/B00M7FCBT?tag=gaavconnect-21",
    image: {
      url: "https://m.media-amazon.com/images/I/81xU2e8n01L._SX679_.jpg",
      alt: "Oddy A4 Thermal Lamination Pouches",
      publicId: ""
    },
    placement: "tools",
    category: "Office & Printing",
    status: "active",
    priority: 9
  },
  {
    title: "Polycrom Korean A4 Lamination Pouches (50 Sheets, 80 Microns)",
    tagline: "Crystal-clear waterproof thermal lamination for Aadhaar & ID cards",
    description: "High-grade 80 micron Korean raw material lamination film (225mm x 310mm). Tear-proof, bubble-free, and waterproof protection for certificates, ID cards, and official documents.",
    price: 475,
    originalPrice: 799,
    badge: "Amazon's Choice",
    affiliateUrl: "https://www.amazon.in/dp/B08CVSW1YL?tag=gaavconnect-21",
    image: {
      url: "https://m.media-amazon.com/images/I/81RpHOFI5tL._SL1500_.jpg",
      alt: "Polycrom Korean A4 Size Lamination Pouch 50 Sheets",
      publicId: ""
    },
    placement: "tools",
    category: "Office & Printing",
    status: "active",
    priority: 10
  }
];

async function seedProducts() {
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
    console.log(`SEEDING AFFILIATE PRODUCTS INTO [${envName}] DB...`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    console.log(`Connected to: ${conn.name}`);

    const AffiliateProduct = conn.model(
      "AffiliateProduct",
      new mongoose.Schema({}, { strict: false })
    );

    for (const prod of INITIAL_PRODUCTS) {
      const res = await AffiliateProduct.updateOne(
        { affiliateUrl: prod.affiliateUrl },
        {
          $set: {
            ...prod,
            updatedAt: new Date()
          },
          $setOnInsert: {
            clicks: 0,
            views: 0,
            createdAt: new Date()
          }
        },
        { upsert: true }
      );

      console.log(
        `✔ [${envName}] ${prod.title} -> ${
          res.upsertedCount > 0 ? "INSERTED" : "UPDATED"
        }`
      );
    }

    const count = await AffiliateProduct.countDocuments();
    console.log(`[${envName}] Total Affiliate Products in database: ${count}`);

    await conn.close();
  }

  console.log("\n🎉 ALL INITIAL AFFILIATE PRODUCTS SEEDED SUCCESSFULLY!");
}

seedProducts().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

