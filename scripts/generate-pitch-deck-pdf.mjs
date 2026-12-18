import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

const ROOT_DIR = process.cwd();

async function createPitchDeck() {
  console.log("📄 Creating GaavConnect Business Explainer Pitch Deck PDF...");

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    autoFirstPage: true,
    bufferPages: true,
  });

  const outputPdfPath = path.join(ROOT_DIR, "GaavConnect_Business_Pitch_Deck.pdf");
  const publicPdfPath = path.join(ROOT_DIR, "public/gaavconnect-partner-deck.pdf");

  const writeStream = fs.createWriteStream(outputPdfPath);
  doc.pipe(writeStream);

  const colors = {
    forest: "#174b35",
    emerald: "#059669",
    lime: "#7fa943",
    dark: "#0f172a",
    slate: "#334155",
    lightSlate: "#64748b",
    bgLight: "#f8fafc",
    cardBorder: "#e2e8f0",
    redBg: "#fff1f2",
    redBorder: "#fecdd3",
    redText: "#be123c",
    greenBg: "#f0fdf4",
    greenBorder: "#bbf7d0",
    greenText: "#15803d",
    white: "#ffffff",
  };

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const contentWidth = pageWidth - 72; // 523.28

  function drawHeader(pageTitle, pageCategory = "GAAVCONNECT PARTNER DECK") {
    doc.rect(36, 28, contentWidth, 34).fill(colors.forest);
    doc.fillColor(colors.lime).fontSize(7.5).font("Helvetica-Bold").text(pageCategory, 46, 34);
    doc.fillColor(colors.white).fontSize(13).font("Helvetica-Bold").text(pageTitle, 46, 44);
    doc.fillColor("#a7f3d0").fontSize(8.5).font("Helvetica").text("gaavconnect.in", pageWidth - 120, 40, { align: "right", width: 72 });
  }

  function drawFooter(pageNumber, totalPages = 4) {
    doc.rect(36, pageHeight - 34, contentWidth, 1).fill("#cbd5e1");
    doc.fillColor(colors.lightSlate).fontSize(7.5).font("Helvetica").text(
      "GaavConnect · Nashik District Hyperlocal Directory · Founded by Om Vilas Shinde · omshinde0412@gmail.com",
      36,
      pageHeight - 26,
      { width: 400 }
    );
    doc.text(`Page ${pageNumber} of ${totalPages}`, pageWidth - 100, pageHeight - 26, { width: 64, align: "right" });
  }

  // ==========================================
  // PAGE 1: COVER & THE LOCAL BUSINESS STRUGGLE
  // ==========================================
  // Hero Card
  doc.rect(36, 28, contentWidth, 235).fill(colors.forest);

  doc.roundedRect(48, 44, 130, 22, 11).fill(colors.lime);
  doc.fillColor(colors.forest).fontSize(8.5).font("Helvetica-Bold").text("GAAVCONNECT.IN", 58, 50);

  doc.fillColor(colors.white).fontSize(23).font("Helvetica-Bold").text(
    "Grow Your Local Business Across Nashik District",
    48,
    76,
    { width: 440 }
  );

  doc.fillColor("#bbf7d0").fontSize(11).font("Helvetica").text(
    "The Official Partner Guide for Dhabas, Shops, Farmstays & Service Providers",
    48,
    132,
    { width: 440 }
  );

  doc.fillColor(colors.white).fontSize(9.5).font("Helvetica").text(
    "Stop losing highway travelers, Mumbai-Nashik commuters, and local shoppers.\nLearn how GaavConnect puts your shop name, phone number, and exact location on Google Search.",
    48,
    164,
    { width: 440 }
  );

  doc.roundedRect(48, 218, 427, 26, 4).fill("#0d2e20");
  doc.fillColor("#6ee7b7").fontSize(8).font("Helvetica-Bold").text(
    "📍 COVERAGE: Ghoti · Igatpuri · Nashik City · Trimbakeshwar · Sinnar · NH-160 Mumbai Highway",
    58,
    226
  );

  // Section 1: The Harsh Reality
  let y = 280;
  doc.fillColor(colors.dark).fontSize(14).font("Helvetica-Bold").text("The Reality of Doing Business in Towns & Highways Today", 36, y);
  y += 24;

  const problems = [
    {
      title: "1. Highway Travelers Drive Right Past Your Shop",
      desc: "Thousands of cars cross the Mumbai-Nashik highway every day. If they search on Google for food, stays, or mechanical help and don't see your shop, they spend their money down the road.",
    },
    {
      title: "2. WhatsApp Stories Disappear in 24 Hours",
      desc: "Posting status updates only reaches your existing family and contacts, then vanishes. It brings zero new customers from outside your village.",
    },
    {
      title: "3. Big Aggregators (Justdial, etc.) Sell Your Leads to Competitors",
      desc: "Old corporate directories charge ₹15,000–₹30,000 yearly and send the exact same customer inquiry to 5 other competing shops in town.",
    },
    {
      title: "4. Custom Websites Cost Too Much Money",
      desc: "Building a personal website costs ₹20,000+ with domain, hosting, and developer headaches. Most local family businesses remain completely invisible on Google.",
    },
  ];

  problems.forEach((p) => {
    doc.roundedRect(36, y, contentWidth, 54, 6).fillAndStroke(colors.bgLight, colors.cardBorder);
    doc.fillColor(colors.redText).fontSize(9.5).font("Helvetica-Bold").text(p.title, 46, y + 8);
    doc.fillColor(colors.slate).fontSize(8).font("Helvetica").text(p.desc, 46, y + 22, { width: contentWidth - 20 });
    y += 60;
  });

  drawFooter(1);

  // ==========================================
  // PAGE 2: BEFORE VS AFTER GAAVCONNECT
  // ==========================================
  doc.addPage();
  drawHeader("The Transformation: Before vs. After GaavConnect", "WHY YOUR BUSINESS NEEDS THIS TODAY");

  y = 74;
  doc.fillColor(colors.dark).fontSize(12).font("Helvetica-Bold").text(
    "How Your Daily Business Changes When You Join GaavConnect:",
    36,
    y
  );
  y += 18;

  const comparisons = [
    {
      feature: "1. Customer Discovery",
      before: "Limited to locals walking by. Highway travelers pass by without knowing you exist.",
      after: "Ranked on Google Search. Highway travelers searching 'hotel/shop near me' find your exact spot.",
    },
    {
      feature: "2. Customer Calls & Inquiries",
      before: "Customers call repeatedly asking: 'Kaha pe ho? Khula hai kya?' interrupting your work.",
      after: "1-Click WhatsApp & Call button. Customers see live 'Open Now' status, menu & photos instantly.",
    },
    {
      feature: "3. Online Trust & Reputation",
      before: "No digital identity. New tourists hesitate because they don't know if your shop is verified.",
      after: "Official GaavConnect Verified Badge with verified address, phone, and owner details.",
    },
    {
      feature: "4. Google Search Ranking",
      before: "Invisible. Typing your shop name brings up random unrelated pages or competitors.",
      after: "Google Rich Card with your click-to-call phone number, exact timings, and GPS location pin.",
    },
    {
      feature: "5. Commissions & Middlemen",
      before: "Heavy commissions to aggregator apps or paying expensive ₹25,000 agency web fees.",
      after: "Zero middleman commission. Direct customer-to-owner relationship with 100% profit kept.",
    },
    {
      feature: "6. Instagram & Social Growth",
      before: "Instagram reels only reach friends; no direct bridge between social media and Google.",
      after: "GaavConnect links your Instagram directly into Google's Knowledge Graph, boosting your followers.",
    },
  ];

  const colWidth = (contentWidth - 10) / 2;

  comparisons.forEach((item) => {
    doc.roundedRect(36, y, contentWidth, 16, 3).fill("#f1f5f9");
    doc.fillColor(colors.dark).fontSize(8.5).font("Helvetica-Bold").text(item.feature, 42, y + 4);
    y += 19;

    const rowHeight = 44;

    // BEFORE Box
    doc.roundedRect(36, y, colWidth, rowHeight, 5).fillAndStroke(colors.redBg, colors.redBorder);
    doc.fillColor(colors.redText).fontSize(8).font("Helvetica-Bold").text("❌ BEFORE GAAVCONNECT", 42, y + 5);
    doc.fillColor("#7f1d1d").fontSize(7.5).font("Helvetica").text(item.before, 42, y + 17, { width: colWidth - 12 });

    // AFTER Box
    doc.roundedRect(36 + colWidth + 10, y, colWidth, rowHeight, 5).fillAndStroke(colors.greenBg, colors.greenBorder);
    doc.fillColor(colors.greenText).fontSize(8).font("Helvetica-Bold").text("✔ WITH GAAVCONNECT", 36 + colWidth + 16, y + 5);
    doc.fillColor("#14532d").fontSize(7.5).font("Helvetica").text(item.after, 36 + colWidth + 16, y + 17, { width: colWidth - 12 });

    y += rowHeight + 8;
  });

  drawFooter(2);

  // ==========================================
  // PAGE 3: GOOGLE INTEGRATION & WHO WE SERVE
  // ==========================================
  doc.addPage();
  drawHeader("How GaavConnect Puts Your Shop on Google", "THE TECHNOLOGY ADVANTAGE");

  y = 74;
  doc.fillColor(colors.dark).fontSize(12).font("Helvetica-Bold").text("Engineered With Google Schema.org Technology", 36, y);
  y += 16;
  doc.fillColor(colors.slate).fontSize(8.5).font("Helvetica").text(
    "Most websites are just plain text. GaavConnect is built with Google-certified Structured Data (Schema.org) that feeds your data directly into Google's search algorithms.",
    36,
    y,
    { width: contentWidth }
  );
  y += 28;

  const techCards = [
    {
      title: "📞 1-Tap Google Click-to-Call",
      desc: "Googlebot extracts your phone number into mobile search snippets so commuters call you with one tap from their cars.",
    },
    {
      title: "⏰ Live 'Open Now' Badges",
      desc: "Our automated opening-hours specification tells Google whether your shop is currently open, preventing lost customers after hours.",
    },
    {
      title: "🗺️ Pinpoint GPS Directions",
      desc: "Exact latitude and longitude coordinates ensure travelers navigating Ghoti, Igatpuri, or NH-160 get accurate map routes to your doorstep.",
    },
    {
      title: "📸 Google Images Crawling",
      desc: "Your storefront photos, dining area, and menu items are indexed by Googlebot-Image, appearing whenever people search local spots.",
    },
  ];

  techCards.forEach((c) => {
    doc.roundedRect(36, y, contentWidth, 42, 5).fillAndStroke(colors.bgLight, colors.cardBorder);
    doc.fillColor(colors.forest).fontSize(9).font("Helvetica-Bold").text(c.title, 46, y + 7);
    doc.fillColor(colors.slate).fontSize(7.5).font("Helvetica").text(c.desc, 46, y + 20, { width: contentWidth - 20 });
    y += 48;
  });

  y += 10;
  doc.fillColor(colors.dark).fontSize(12).font("Helvetica-Bold").text("Supported Business Categories Across Nashik District", 36, y);
  y += 18;

  const categories = [
    "🍽️ Highway Dhabas & Family Restaurants (NH-160, Ghoti, Igatpuri)",
    "🏡 Farmstays, Agro-Tourism, Villas & Resorts in Igatpuri",
    "🔧 24x7 Auto Garages, Puncture Services & Breakdown Towing",
    "🛍️ Local Retail Shops, Kirana, Electronics, Hardware & Clothing",
    "🩺 Healthcare Clinics, Medical Stores & Diagnostic Labs",
    "⚡ Daily Services: Electricians, Plumbers, Caterers & Photographers",
  ];

  categories.forEach((cat) => {
    doc.roundedRect(36, y, contentWidth, 22, 4).fillAndStroke("#f8fafc", "#e2e8f0");
    doc.fillColor(colors.forest).fontSize(8).font("Helvetica-Bold").text(cat, 46, y + 6);
    y += 26;
  });

  drawFooter(3);

  // ==========================================
  // PAGE 4: ONBOARDING, FOUNDER GUARANTEE & CTA
  // ==========================================
  doc.addPage();
  drawHeader("Start Growing Your Business Today", "SIMPLE 3-STEP ONBOARDING");

  y = 74;
  doc.fillColor(colors.dark).fontSize(13).font("Helvetica-Bold").text("Getting Your Business Live Takes Less Than 2 Minutes", 36, y);
  y += 20;

  const steps = [
    {
      step: "STEP 1",
      title: "Submit Your Basic Details",
      desc: "Open gaavconnect.in/add-business on your mobile phone or desktop. Enter your shop name, contact number, opening hours, photos, and location.",
    },
    {
      step: "STEP 2",
      title: "GaavConnect Verification",
      desc: "Our local review team checks your address and listing details to award you the official GaavConnect Verified Badge.",
    },
    {
      step: "STEP 3",
      title: "Google Crawls & You Go Live!",
      desc: "Your dedicated listing goes live immediately at gaavconnect.in/businesses/[your-shop]. Googlebot begins indexing your profile for local search results.",
    },
  ];

  steps.forEach((s) => {
    doc.roundedRect(36, y, contentWidth, 50, 6).fillAndStroke(colors.bgLight, colors.cardBorder);
    doc.roundedRect(46, y + 8, 52, 16, 3).fill(colors.forest);
    doc.fillColor(colors.white).fontSize(7.5).font("Helvetica-Bold").text(s.step, 51, y + 12);
    doc.fillColor(colors.dark).fontSize(9.5).font("Helvetica-Bold").text(s.title, 106, y + 11);
    doc.fillColor(colors.slate).fontSize(8).font("Helvetica").text(s.desc, 46, y + 28, { width: contentWidth - 20 });
    y += 58;
  });

  y += 10;
  // Founder Card
  doc.roundedRect(36, y, contentWidth, 115, 6).fill(colors.forest);
  doc.fillColor(colors.lime).fontSize(10).font("Helvetica-Bold").text("MESSAGE FROM THE FOUNDER", 46, y + 12);
  doc.fillColor(colors.white).fontSize(11).font("Helvetica-Bold").text("Om Vilas Shinde · Founder & CEO, GaavConnect", 46, y + 25);
  doc.fillColor("#e2e8f0").fontSize(8).font("Helvetica").text(
    `"I founded GaavConnect with one simple mission: to empower local businesses in Ghoti, Igatpuri, and rural Maharashtra with the same world-class digital tools that big corporate chains use in Mumbai and Pune.\n\nWe do not take commissions on your sales. We do not sell your customer phone numbers. Our goal is to connect you directly with travelers and locals so your family business prospers."`,
    46,
    y + 40,
    { width: contentWidth - 20 }
  );

  y += 128;

  // CTA Box
  doc.roundedRect(36, y, contentWidth, 80, 6).fillAndStroke("#ecfdf5", colors.emerald);
  doc.fillColor(colors.emerald).fontSize(13).font("Helvetica-Bold").text("Ready to List Your Business?", 46, y + 10);
  doc.fillColor(colors.dark).fontSize(8.5).font("Helvetica").text(
    "🌐 Website:  https://www.gaavconnect.in\n" +
    "📝 Business Listing Link:  https://www.gaavconnect.in/add-business\n" +
    "✉️ Official Email:  omshinde0412@gmail.com\n" +
    "📸 Official Instagram:  @gaavconnect.in",
    46,
    y + 26
  );

  drawFooter(4);

  doc.end();

  return new Promise((resolve, reject) => {
    writeStream.on("finish", () => {
      fs.copyFileSync(outputPdfPath, publicPdfPath);
      console.log(`✔ PDF saved to: ${outputPdfPath}`);
      console.log(`✔ Public PDF saved to: ${publicPdfPath}`);
      resolve({ outputPdfPath, publicPdfPath });
    });
    writeStream.on("error", reject);
  });
}

createPitchDeck().catch((err) => {
  console.error("Error generating pitch deck:", err);
  process.exit(1);
});
