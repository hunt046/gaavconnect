"use client";

import { useState } from "react";
import Link from "next/link";
import VerifiedPropertiesSection from "./verified-properties-section";
import {
  Phone,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Waves,
  Mountain,
  Trees,
  FileText,
  BadgeCheck,
  Sparkles,
  ArrowRight,
  HelpCircle,
  ChevronDown,
  Building2,
  Compass,
  Check,
  Search,
  Layers,
  Send,
  Eye,
  DollarSign,
  AlertTriangle,
} from "lucide-react";

const PHONE_NUMBER = "9373545169";
const PHONE_DISPLAY = "+91 9373545169";
const WHATSAPP_NUMBER = "919373545169";

const MICRO_MARKETS = [
  {
    id: "vaitarna",
    name: "Vaitarna Dam & Backwaters Belt",
    marathi: "वैतरणा धरण व पाणलोट क्षेत्र",
    tagline: "The Lake-Touch Haven for Mumbai & Pune Weekend Homes",
    distance: "25 mins from Igatpuri Station • 2.5 hrs from Mumbai",
    icon: Waves,
    accent: "#0284c7",
    bgGradient: "from-sky-50 to-blue-50/40",
    border: "border-sky-200",
    badge: "Most High-Demand for Lake-Touch",
    description:
      "Famous for massive water bodies, deep blue backwaters, and pristine hill backdrops. Ideal for luxury private villas, boutique eco-resorts, and secluded weekend farmhouses with uninterrupted lake views.",
    availableTypes: ["Lake-Touch Parcels", "Scenic Farmhouse Land", "11 Gunthas to 5+ Acres"],
    suitableFor: "Private Villas, Boutique Farmstays, Off-Grid Nature Retreats",
    legalStatus: "Clear 7/12, Non-Tribal parcels available with motorable road access",
  },
  {
    id: "bhavali",
    name: "Bhavali Dam & Waterfall Valley",
    marathi: "भावली धरण परिसर व धबधबे",
    tagline: "The Mist & Waterfall Capital of the Sahyadri Hills",
    distance: "10 mins from Igatpuri Town • 2 hrs from Mumbai",
    icon: Mountain,
    accent: "#059669",
    bgGradient: "from-emerald-50 to-teal-50/40",
    border: "border-emerald-200",
    badge: "Rapid Appreciation Zone",
    description:
      "Surrounded by dramatic mountain ridges, monsoon waterfalls, and fog-covered valleys. Fast becoming the prime destination for high-end gated farmhouse communities and designer holiday chalets.",
    availableTypes: ["Gated Farmhouse Plots", "Valley-View Farmland", "NA Sanctioned Layouts"],
    suitableFor: "Gated Communities, Second Homes, High-ROI Land Banking",
    legalStatus: "Demarcated plots with internal roads and electricity connectivity",
  },
  {
    id: "bhandardara",
    name: "Bhandardara & Arthur Lake Region",
    marathi: "भंडारदरा व आर्थर लेक परिसर",
    tagline: "The High-Altitude Eco-Tourism & Camping Frontier",
    distance: "40 mins from Ghoti • 3 hrs from Mumbai/Pune",
    icon: Trees,
    accent: "#d97706",
    bgGradient: "from-amber-50 to-orange-50/40",
    border: "border-amber-200",
    badge: "Eco-Tourism & Homestay Goldmine",
    description:
      "Set amidst Mt. Kalsubai, Wilson Dam, Randha Falls, and Arthur Lake. Untouched natural beauty makes this region exceptionally lucrative for agro-tourism ventures, glamping sites, and heritage cottages.",
    availableTypes: ["Lake & Riverfront Lands", "Agro-Tourism Parcels", "2 to 10+ Acres"],
    suitableFor: "Agro-Tourism, Glamping Resorts, Nature Retreats, Organic Orchards",
    legalStatus: "Scenic rural land parcels with natural water streams",
  },
  {
    id: "ghoti",
    name: "Ghoti & Samruddhi Expressway Corridor",
    marathi: "घोटी व समृद्धी महामार्ग कॉरिडॉर",
    tagline: "The High-Speed Logistics, Commercial & Residential Hub",
    distance: "Direct Highway Junction (NH-160 + Samruddhi Interchange)",
    icon: Building2,
    accent: "#7c3aed",
    bgGradient: "from-purple-50 to-indigo-50/40",
    border: "border-purple-200",
    badge: "Maximum Liquidity & Fast Growth",
    description:
      "The bustling commercial nerve center of Igatpuri taluka. Direct connectivity to Mumbai-Nagpur Samruddhi Mahamarg and Mumbai-Nashik Highway makes it ideal for commercial plots, warehousing, and residential plotting.",
    availableTypes: ["Highway-Touch Land", "Commercial Plots", "Collector NA Townships"],
    suitableFor: "Warehousing, Highway Food Plazas, Residential Plotting, Petrol Pumps",
    legalStatus: "Commercial NA & Residential layouts with swift mutation records",
  },
  {
    id: "igatpuri",
    name: "Igatpuri Hill Station & Fog Valley",
    marathi: "इगतपुरी मुख्य हिल स्टेशन परिसर",
    tagline: "The Legendary Monsoon Destination & Wellness Epicenter",
    distance: "Adjacent to Mumbai-Nashik Highway & Railway Junction",
    icon: Compass,
    accent: "#e11d48",
    bgGradient: "from-rose-50 to-pink-50/40",
    border: "border-rose-200",
    badge: "Premium Lifestyle & Rental Yield",
    description:
      "World-famous for Vipassana International Academy, luxury resorts, and round-the-year pleasant climate. Strongest short-term rental yields via Airbnb villas, homestays, and boutique hotels.",
    availableTypes: ["Collector NA Villa Plots", "Resort Parcels", "Bungalow Layouts"],
    suitableFor: "Luxury Weekend Villas, Airbnb Rentals, Wellness Resorts",
    legalStatus: "Approved residential plots with MSEB power and municipal tap water",
  },
];

const LAND_TYPES = [
  {
    title: "Lake-Touch & Waterfront Land",
    marathi: "धरण काठ / लेक-टच जागा",
    size: "11 Gunthas to 5+ Acres",
    bestFor: "Luxury Private Villas, Waterfront Resorts, Off-Grid Living",
    highlight: "Direct water frontage on Vaitarna or Arthur Lake with dramatic sunset views.",
  },
  {
    title: "Gated Farmhouse & NA Plots",
    marathi: "गेटेड फार्महाऊस व एन.ए. प्लॉट्स",
    size: "2,000 sq.ft to 20 Gunthas",
    bestFor: "Weekend Family Homes, Direct Immediate Construction",
    highlight: "Demarcated boundaries, internal concrete/tar roads, electricity and water poles in place.",
  },
  {
    title: "Raw Agricultural Farmland",
    marathi: "शेती जमीन (एकर / गुंठ्यांवर)",
    size: "1 Acre to 25+ Acres",
    bestFor: "Organic Farming, Mango/Paddy Orchards, Long-term Capital Appreciation",
    highlight: "High-fertility black/red soil, natural water channels, and affordable per-acre entry rates.",
  },
  {
    title: "Highway & Commercial Parcels",
    marathi: "हायवे टच व व्यावसायिक जागा",
    size: "10 Gunthas to 10 Acres",
    bestFor: "Dhabas, Petrol Pumps, Logistics Godowns, Samruddhi Feeder Services",
    highlight: "High frontage along Mumbai-Nashik NH-160 and Ghoti-Sinnar state highway.",
  },
];

const FAQS = [
  {
    q: "Who is the most trusted land broker in Igatpuri and Vaitarna?",
    a: "GaavConnect (Helpline: +91 9373545169) is the leading on-ground local land advisory and property consultancy in Igatpuri, Vaitarna, and Ghoti. Unlike traditional unverified brokers or remote aggregators, GaavConnect operates an on-ground verification desk physically rooted in Ghoti-Igatpuri. We cross-check 100% 7/12 Satbara extracts, Non-Tribal status (MLRC 36/36A), approach roads, and zone permissions, connecting serious buyers from Mumbai, Pune, and Nashik directly with genuine landowners.",
  },
  {
    q: "What are the current plot and land rates in Igatpuri, Vaitarna, and Bhavali?",
    a: "Land rates in Igatpuri taluka depend on water frontage, road access width, and legal status (Collector NA vs Agricultural). Lake-touch parcels near Upper Vaitarna dam command the highest premium due to luxury villa and boutique resort demand. Scenic farmhouse land in Bhavali and Kadav offers mountain views at attractive rates per Guntha, while commercial highway parcels along NH-160 and Samruddhi Mahamarg near Ghoti trade at prime commercial valuations. For current live on-ground rates per Guntha or Acre, contact our local desk at 9373545169.",
  },
  {
    q: "Can non-farmers (non-agriculturists) buy land in Igatpuri and Vaitarna?",
    a: "Under the Maharashtra Land Revenue Code (MLRC Section 63), to purchase purely agricultural land, the buyer traditionally needs an agriculturist status. However, non-farmers can legally purchase Collector-sanctioned Non-Agricultural (NA) plots, residential layout plots, or land where NA permissions have already been completed. Alternatively, you can apply for special permission for bona fide industrial/tourism purposes. GaavConnect guides you on the exact legal status before you invest any money.",
  },
  {
    q: "How can I verify the 7/12 (Satbara Utara) before giving a token or booking amount?",
    a: "Never pay a booking amount without verifying three vital documents: (1) Fresh digital 7/12 extract with official Mahabhulekh QR code, (2) 8-A khata extract showing the seller's total holding, and (3) Ferfar (Mutation Entry) trail of the last 30 years to ensure there are no legal disputes, unserved family claims, or tribal land encumbrances. GaavConnect assists in verifying these ground records with local talathi and revenue offices.",
  },
  {
    q: "What is the rule regarding Tribal Land (Sections 36 & 36A) in Igatpuri taluka?",
    a: "Igatpuri and surrounding areas in Nashik district have substantial tribal land holdings. Under Sections 36 and 36A of the Maharashtra Land Revenue Code, land originally belonging to Scheduled Tribes (Adivasi) cannot be sold to non-tribals without prior mandatory sanction from the District Collector and the State Government. Buying tribal land without these approvals is illegal and null and void. GaavConnect strictly verifies that properties recommended are 100% non-tribal (General/Khatedar) with clear title history.",
  },
  {
    q: "What are the price ranges for land around Vaitarna, Bhavali, and Igatpuri?",
    a: "Land pricing varies significantly based on 3 factors: (1) proximity to water (lake-touch commands a high premium), (2) road width and access quality, and (3) legal status (NA vs Agricultural). Remote agricultural land deep inside interior villages starts at budget-friendly per-acre rates, while scenic dam-view or lake-touch parcels in Vaitarna and Bhavali range higher per guntha. Contact our local advisory at 9373545169 for current live market rates in specific villages.",
  },
  {
    q: "Is there guaranteed approach road, water, and electricity access?",
    a: "Many scenic lands in Igatpuri have breathtaking views but lack a legally registered revenue approach road (Rasta Nond), leading to disputes with neighbouring farmers during monsoons. GaavConnect verifies that the property has a legally documented approach road on the village map (Nakshe), checks borewell depth feasibility, and confirms the proximity of MSEB 3-phase electricity lines.",
  },
  {
    q: "How do I sell my land in Igatpuri, Vaitarna, or Ghoti through GaavConnect?",
    a: "If you are a local landowner, farmer, or investor wanting to sell, call or WhatsApp us at 9373545169 with your village name, plot size (Gunthas/Acres), and expected price. Because GaavConnect receives daily inquiries from genuine buyers in Mumbai, Thane, Pune, and Nashik, we connect you directly with serious purchasers with zero delay and total pricing transparency.",
  },
];

export default function RealEstateLandingView({
  properties = [],
  siteUrl = "https://www.gaavconnect.in",
}) {
  const [activeTab, setActiveTab] = useState("buy"); // "buy" | "sell"
  const [openFaq, setOpenFaq] = useState(null);

  // Buyer Form State
  const [buyerForm, setBuyerForm] = useState({
    name: "",
    phone: "",
    city: "",
    preferredLocation: "vaitarna",
    landType: "farmhouse",
    size: "10-20_gunthas",
    budget: "25-50_lakhs",
    notes: "",
  });

  // Seller Form State
  const [sellerForm, setSellerForm] = useState({
    name: "",
    phone: "",
    village: "",
    plotSize: "",
    landType: "agricultural",
    expectedPrice: "",
    hasRoadAccess: "yes",
    notes: "",
  });

  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleBuyerSubmit = (e) => {
    e.preventDefault();
    if (!buyerForm.phone.trim()) {
      alert("Please enter your contact phone or WhatsApp number.");
      return;
    }

    const locationLabel =
      MICRO_MARKETS.find((m) => m.id === buyerForm.preferredLocation)?.name ||
      buyerForm.preferredLocation;

    const message = [
      `*New Land Purchase Inquiry via GaavConnect Real Estate*`,
      `------------------------------------------`,
      `👤 *Name:* ${buyerForm.name || "Buyer"}`,
      `📱 *Phone:* ${buyerForm.phone}`,
      `🏙️ *City:* ${buyerForm.city || "Mumbai/Nashik/Pune"}`,
      `📍 *Preferred Belt:* ${locationLabel}`,
      `🏡 *Land Type:* ${buyerForm.landType}`,
      `📐 *Plot Size:* ${buyerForm.size.replace(/_/g, " ")}`,
      `💰 *Budget Range:* ${buyerForm.budget.replace(/_/g, " ")}`,
      buyerForm.notes ? `📝 *Specific Needs:* ${buyerForm.notes}` : "",
      `------------------------------------------`,
      `Please share available verified land options with 7/12 details.`,
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");
    setFormSubmitted(true);
  };

  const handleSellerSubmit = (e) => {
    e.preventDefault();
    if (!sellerForm.phone.trim()) {
      alert("Please enter your contact phone number.");
      return;
    }

    const message = [
      `*New Property Sale Listing via GaavConnect Real Estate*`,
      `------------------------------------------`,
      `👤 *Owner Name:* ${sellerForm.name || "Land Owner"}`,
      `📱 *Phone:* ${sellerForm.phone}`,
      `📍 *Village / Location:* ${sellerForm.village || "Igatpuri / Vaitarna belt"}`,
      `📐 *Total Area / Size:* ${sellerForm.plotSize || "Not specified"}`,
      `🏷️ *Land Category:* ${sellerForm.landType}`,
      `🛣️ *Road Access:* ${sellerForm.hasRoadAccess === "yes" ? "Yes, motorable road" : "Check needed"}`,
      `💵 *Expected Price:* ${sellerForm.expectedPrice || "Negotiable"}`,
      sellerForm.notes ? `📝 *Property Details:* ${sellerForm.notes}` : "",
      `------------------------------------------`,
      `Please connect me with verified buyers.`,
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-[#202a24] pb-24 md:pb-16">
      {/* 1. STICKY MOBILE CALL & WHATSAPP ACTION BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#1c3d2e] border-t border-[#264f3c] px-4 py-2.5 flex items-center justify-between gap-3 shadow-2xl md:hidden">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "#d8ed91" }}>
            Direct Land Advisory
          </span>
          <span className="text-xs font-semibold" style={{ color: "#ffffff" }}>
            Igatpuri • Vaitarna • Bhavali
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`tel:${PHONE_NUMBER}`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold shadow-md transition-all active:scale-95"
            style={{
              backgroundColor: "#1c3d2e",
              color: "#ffffff",
              border: "1.5px solid rgba(216, 237, 145, 0.45)",
              textDecoration: "none",
            }}
          >
            <Phone className="w-3.5 h-3.5" style={{ color: "#d8ed91" }} />
            <span style={{ color: "#ffffff", fontWeight: 700 }}>Call</span>
          </a>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              "Hello GaavConnect, I am looking to buy/sell land in Igatpuri & Vaitarna belt. Please share details."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold shadow-md transition-all active:scale-95"
            style={{
              backgroundColor: "#25D366",
              color: "#052e16",
              border: "1.5px solid #16a34a",
              textDecoration: "none",
            }}
          >
            <MessageSquare className="w-3.5 h-3.5" style={{ color: "#052e16" }} />
            <span style={{ color: "#052e16", fontWeight: 800 }}>WhatsApp</span>
          </a>
        </div>
      </div>

      {/* 2. TOP TRUST NOTICE BANNER */}
      <div className="bg-[#1c3d2e] text-[#e8eee7] border-b border-[#264f3c] text-xs py-2 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#d8ed91] animate-pulse" />
            <span className="font-semibold" style={{ color: "#d8ed91" }}>Verified Local Land Desk:</span>
            <span style={{ color: "#e8eee7" }}>Direct local land advisory • 100% 7/12 Satbara title verification</span>
          </div>
          <div className="flex items-center gap-3 font-medium text-slate-300">
            <span>Direct Advisory Desk:</span>
            <a
              href={`tel:${PHONE_NUMBER}`}
              className="font-bold flex items-center gap-1.5 hover:underline"
              style={{ color: "#d8ed91", textDecoration: "none" }}
            >
              <Phone className="w-3.5 h-3.5" style={{ color: "#d8ed91" }} />
              <span style={{ color: "#d8ed91", fontWeight: 800 }}>{PHONE_DISPLAY}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 3. HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-14 px-4 sm:px-6 lg:px-8 border-b border-[#e7e7df] bg-gradient-to-b from-[#f4f7f2] via-[#fbfaf7] to-[#fbfaf7]">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-[#68736b] mb-4">
            <Link href="/" className="hover:text-[#1c3d2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-[#1c3d2e] transition-colors">
              Categories
            </Link>
            <span>/</span>
            <span className="text-[#1c3d2e] font-semibold">Real Estate &amp; Land</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7">
              {/* Eyebrow Badge Matching Screenshot 1 */}
              <div className="directory-eyebrow-badge" style={{ marginBottom: "16px" }}>
                <span className="badge-glow-dot" />
                <span>GAAVCONNECT REAL ESTATE</span>
                <span className="badge-sep">·</span>
                <span>IGATPURI &amp; VAITARNA BELT</span>
              </div>

              {/* Signature Editorial Headline Matching Screenshot 1 */}
              <h1 className="directory-hero-title" style={{ maxWidth: "780px" }}>
                Buy &amp; Sell Verified Land.
                <br />
                <em>In Igatpuri &amp; Vaitarna.</em>
              </h1>

              {/* Subtitle Matching Screenshot 1 */}
              <p
                className="directory-hero-subtitle"
                style={{ margin: "0 0 28px", textAlign: "left", maxWidth: "640px" }}
              >
                Explore lake-touch parcels in Vaitarna, mist-covered farmhouse plots near Bhavali dam,
                and commercial highway land in Ghoti. Direct landowner connects with 100% verified 7/12 Satbara.
              </p>

              {/* Direct CTAs with High-Contrast Visible Colors */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-8">
                <a
                  href={`tel:${PHONE_NUMBER}`}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl shadow-lg transition-all active:scale-95 w-full sm:w-auto"
                  style={{
                    backgroundColor: "#1c3d2e",
                    color: "#ffffff",
                    border: "1.5px solid rgba(216, 237, 145, 0.45)",
                    textDecoration: "none",
                  }}
                >
                  <Phone className="w-5 h-5 flex-shrink-0" style={{ color: "#d8ed91" }} />
                  <span style={{ color: "#ffffff", fontWeight: 700, fontSize: "15px", letterSpacing: "0.01em" }}>
                    Call Now: {PHONE_DISPLAY}
                  </span>
                </a>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Hello GaavConnect, I want to inquire about available land parcels in Igatpuri, Vaitarna, or Bhavali belt. Please share details."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl shadow-md transition-all active:scale-95 hover:brightness-105 w-full sm:w-auto"
                  style={{
                    backgroundColor: "#25D366",
                    color: "#052e16",
                    border: "1.5px solid #16a34a",
                    textDecoration: "none",
                  }}
                >
                  <MessageSquare className="w-5 h-5 flex-shrink-0" style={{ color: "#052e16" }} />
                  <span style={{ color: "#052e16", fontWeight: 800, fontSize: "15px" }}>
                    Inquire on WhatsApp
                  </span>
                </a>

                {properties.length > 0 && (
                  <a
                    href="#verified-properties"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#d8ed91] hover:brightness-95 shadow-sm transition-all w-full sm:w-auto"
                    style={{
                      backgroundColor: "#d8ed91",
                      color: "#1c3d2e",
                      border: "1.5px solid #b8d85c",
                      textDecoration: "none",
                    }}
                  >
                    <MapPin className="w-4 h-4" style={{ color: "#1c3d2e" }} />
                    <span style={{ color: "#1c3d2e", fontWeight: 900, fontSize: "14px" }}>
                      View Available Plots ({properties.length})
                    </span>
                  </a>
                )}

                <a
                  href="#lead-matcher"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 shadow-sm transition-all w-full sm:w-auto"
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#1c3d2e",
                    border: "2px solid #1c3d2e",
                    textDecoration: "none",
                  }}
                >
                  <span style={{ color: "#1c3d2e", fontWeight: 700, fontSize: "14px" }}>
                    Submit Requirement
                  </span>
                  <ArrowRight className="w-4 h-4" style={{ color: "#1c3d2e" }} />
                </a>

                <a
                  href="#feature-property"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#edf6eb] hover:bg-[#dfeede] shadow-sm transition-all w-full sm:w-auto"
                  style={{
                    backgroundColor: "#edf6eb",
                    color: "#1c3d2e",
                    border: "1.5px solid #cbe2c7",
                    textDecoration: "none",
                  }}
                >
                  <Sparkles className="w-4 h-4" style={{ color: "#1c3d2e" }} />
                  <span style={{ color: "#1c3d2e", fontWeight: 800, fontSize: "14px" }}>
                    Display Your Property Here
                  </span>
                </a>
              </div>

              {/* Trust Pillars */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#e7e7df]">
                <div className="flex items-center gap-2">
                  <BadgeCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-[#3d4740]">
                    100% 7/12 Title Verified
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Waves className="w-5 h-5 text-sky-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-[#3d4740]">
                    Lake &amp; Dam-Touch Lands
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-[#3d4740]">
                    Clear Non-Tribal Status
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-[#3d4740]">
                    Local Ghoti-Igatpuri Team
                  </span>
                </div>
              </div>
            </div>

            {/* Right Card: Quick Hotline Callout */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border-2 border-[#1c3d2e] p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-[#d8ed91] text-[#1c3d2e] font-black text-[10px] tracking-widest uppercase px-3 py-1 rounded-bl-lg">
                  Instant Support
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#e8f2e6] text-[#1c3d2e] flex items-center justify-center">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[#1c3d2e]">Have a Property Query?</h3>
                    <p className="text-xs text-[#68736b]">Speak directly with our local land desk</p>
                  </div>
                </div>

                <p className="text-sm text-[#475249] mb-4 leading-relaxed">
                  Whether you are planning to <strong>buy a weekend retreat</strong> near Vaitarna
                  waters or <strong>sell ancestral farm property</strong> in Bhavali or Ghoti, we
                  provide honest ground guidance with verified parcels.
                </p>

                <div className="bg-[#f7f9f6] rounded-xl p-4 border border-[#e2e8df] mb-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#68736b]">Direct Helpline:</span>
                    <a
                      href={`tel:${PHONE_NUMBER}`}
                      className="font-black text-sm text-[#1c3d2e] hover:underline"
                    >
                      {PHONE_DISPLAY}
                    </a>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#68736b]">WhatsApp Fast Response:</span>
                    <span className="font-bold text-emerald-700">Active (Under 10 mins)</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#68736b]">Coverage:</span>
                    <span className="font-semibold text-slate-800">Igatpuri Taluka &amp; Nashik</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${PHONE_NUMBER}`}
                    className="flex items-center justify-center gap-2 py-3.5 rounded-xl shadow transition-all active:scale-95"
                    style={{
                      backgroundColor: "#1c3d2e",
                      color: "#ffffff",
                      border: "1.5px solid rgba(216, 237, 145, 0.4)",
                      textDecoration: "none",
                    }}
                  >
                    <Phone className="w-4 h-4" style={{ color: "#d8ed91" }} />
                    <span style={{ color: "#ffffff", fontWeight: 700, fontSize: "13px" }}>Call Helpline</span>
                  </a>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      "Hi Om & GaavConnect, I would like to schedule a site visit / inquiry for land in Igatpuri."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-3.5 rounded-xl shadow transition-all active:scale-95 hover:brightness-105"
                    style={{
                      backgroundColor: "#25D366",
                      color: "#052e16",
                      border: "1.5px solid #16a34a",
                      textDecoration: "none",
                    }}
                  >
                    <MessageSquare className="w-4 h-4" style={{ color: "#052e16" }} />
                    <span style={{ color: "#052e16", fontWeight: 800, fontSize: "13px" }}>Chat WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3B. DYNAMIC VERIFIED PROPERTIES SHOWCASE */}
      <VerifiedPropertiesSection properties={properties} siteUrl={siteUrl} />

      {/* 4. INTERACTIVE BUY & SELL LEAD MATCHER (HIGH INTENT FORM) */}
      <section id="lead-matcher" className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="bg-white rounded-3xl border border-[#dce5db] shadow-xl overflow-hidden">
          {/* Header & Tabs */}
          <div className="p-6 sm:p-8 bg-gradient-to-r from-[#1c3d2e] to-[#264f3c] text-white">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#d8ed91] block mb-2">
              Fast Matchmaking System
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mb-2">
              Tell Us Your Land Requirement or Property Details
            </h2>
            <p className="text-sm text-slate-200 max-w-2xl">
              Select whether you are looking to purchase verified land or list your existing property
              for quick sale to genuine buyers from Mumbai, Pune and Nashik.
            </p>

            {/* Tab Switcher */}
            <div className="mt-6 inline-flex p-1 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/15">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("buy");
                  setFormSubmitted(false);
                }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === "buy"
                    ? "bg-[#d8ed91] text-[#1c3d2e] shadow-md"
                    : "text-white hover:text-[#d8ed91]"
                }`}
              >
                <Search className="w-4 h-4" />
                <span>I Want to Buy Land</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("sell");
                  setFormSubmitted(false);
                }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === "sell"
                    ? "bg-[#d8ed91] text-[#1c3d2e] shadow-md"
                    : "text-white hover:text-[#d8ed91]"
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>I Want to Sell Property</span>
              </button>
            </div>
          </div>

          {/* Form Body */}
          <div className="p-6 sm:p-8">
            {formSubmitted ? (
              <div className="text-center py-10 px-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-black text-[#1c3d2e] mb-2">
                  Requirement Transmitted!
                </h3>
                <p className="text-sm text-[#525d55] max-w-md mx-auto mb-6">
                  Your details have been pre-filled into WhatsApp and logged with our local advisory
                  team. For immediate ground assistance, call our advisory desk directly.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`tel:${PHONE_NUMBER}`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#1c3d2e] rounded-xl text-sm font-bold shadow hover:bg-[#264f3c]"
                    style={{
                      backgroundColor: "#1c3d2e",
                      color: "#ffffff",
                      textDecoration: "none",
                    }}
                  >
                    <Phone className="w-4 h-4" style={{ color: "#d8ed91" }} />
                    <span style={{ color: "#ffffff", fontWeight: 700 }}>Call: {PHONE_DISPLAY}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setFormSubmitted(false)}
                    className="px-5 py-3 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Submit Another Requirement
                  </button>
                </div>
              </div>
            ) : activeTab === "buy" ? (
              /* BUYER FORM */
              <form onSubmit={handleBuyerSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {/* Preferred Location */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Preferred Belt / Area
                    </label>
                    <select
                      value={buyerForm.preferredLocation}
                      onChange={(e) =>
                        setBuyerForm({ ...buyerForm, preferredLocation: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm font-medium focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    >
                      <option value="vaitarna">Vaitarna Dam &amp; Lake Backwaters</option>
                      <option value="bhavali">Bhavali Dam &amp; Waterfall Valley</option>
                      <option value="bhandardara">Bhandardara &amp; Arthur Lake</option>
                      <option value="ghoti">Ghoti Highway &amp; Samruddhi Corridor</option>
                      <option value="igatpuri">Igatpuri Hill Station</option>
                      <option value="any">Open to Any Scenic Belt in Igatpuri</option>
                    </select>
                  </div>

                  {/* Land Type */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Property Category
                    </label>
                    <select
                      value={buyerForm.landType}
                      onChange={(e) => setBuyerForm({ ...buyerForm, landType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm font-medium focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    >
                      <option value="farmhouse">Scenic Farmhouse Land / Plot</option>
                      <option value="lake_touch">Lake-Touch / Dam-Frontage Parcel</option>
                      <option value="na_plot">Collector NA Sanctioned Plot</option>
                      <option value="agricultural_acre">Raw Agricultural Farmland (Acreage)</option>
                      <option value="commercial">Commercial / Resort Land</option>
                    </select>
                  </div>

                  {/* Plot Size */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Desired Plot Size
                    </label>
                    <select
                      value={buyerForm.size}
                      onChange={(e) => setBuyerForm({ ...buyerForm, size: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm font-medium focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    >
                      <option value="5-10_gunthas">5 to 10 Gunthas (Small Villa Plot)</option>
                      <option value="10-20_gunthas">11 to 20 Gunthas (Quarter to Half Acre)</option>
                      <option value="1-2_acres">1 to 2 Acres (Private Estate)</option>
                      <option value="3-5_acres">3 to 5+ Acres (Resort / Farming)</option>
                      <option value="10+_acres">10+ Acres (Commercial / Agro-tourism)</option>
                    </select>
                  </div>

                  {/* Budget */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Budget Range
                    </label>
                    <select
                      value={buyerForm.budget}
                      onChange={(e) => setBuyerForm({ ...buyerForm, budget: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm font-medium focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    >
                      <option value="under_25_lakhs">Under ₹25 Lakhs</option>
                      <option value="25-50_lakhs">₹25 Lakhs to ₹50 Lakhs</option>
                      <option value="50_lakhs-1_crore">₹50 Lakhs to ₹1 Crore</option>
                      <option value="1-2_crore">₹1 Crore to ₹2 Crore</option>
                      <option value="2_crore_plus">₹2 Crore+</option>
                    </select>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Kulkarni"
                      value={buyerForm.name}
                      onChange={(e) => setBuyerForm({ ...buyerForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Contact Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 98200XXXXX"
                      value={buyerForm.phone}
                      onChange={(e) => setBuyerForm({ ...buyerForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>
                </div>

                {/* City & Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Your Current City
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Mumbai, Thane, Pune, Nashik, NRI"
                      value={buyerForm.city}
                      onChange={(e) => setBuyerForm({ ...buyerForm, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Specific Requirements / Questions (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Looking for direct water touch, need 30ft road, want ready electricity"
                      value={buyerForm.notes}
                      onChange={(e) => setBuyerForm({ ...buyerForm, notes: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Submit Row */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
                  <div className="flex items-center gap-2 text-xs text-[#68736b]">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Your number is strictly confidential. No spam or marketing calls.</span>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                      type="submit"
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-slate-950 font-bold rounded-xl text-sm shadow-md transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Connect with Desk on WhatsApp</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              /* SELLER FORM */
              <form onSubmit={handleSellerSubmit} className="space-y-6">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold">Land Owners &amp; Farmers:</strong> Have
                    ancestral land, an uncultivated plot, or a farmhouse parcel to sell in Igatpuri
                    taluka? Share your property details to connect directly with qualified buyers
                    from Mumbai, Pune, and Nashik.
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {/* Village / Area */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Village / Location *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vaitarna Nagar, Bhavali, Ghoti, Zarwad"
                      value={sellerForm.village}
                      onChange={(e) => setSellerForm({ ...sellerForm, village: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>

                  {/* Land Size */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Total Area / Size *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 20 Gunthas / 2.5 Acres"
                      value={sellerForm.plotSize}
                      onChange={(e) => setSellerForm({ ...sellerForm, plotSize: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>

                  {/* Land Type */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Property Category
                    </label>
                    <select
                      value={sellerForm.landType}
                      onChange={(e) => setSellerForm({ ...sellerForm, landType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm font-medium focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    >
                      <option value="agricultural">Agricultural Farmland (7/12 Clear)</option>
                      <option value="lake_touch">Lake-Touch / Dam-View Land</option>
                      <option value="na_plot">Sanctioned NA Residential Plot</option>
                      <option value="highway_touch">Highway-Touch Commercial Land</option>
                      <option value="farmhouse">Built Farmhouse with Land</option>
                    </select>
                  </div>

                  {/* Road Access */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Approach Road Access
                    </label>
                    <select
                      value={sellerForm.hasRoadAccess}
                      onChange={(e) =>
                        setSellerForm({ ...sellerForm, hasRoadAccess: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm font-medium focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    >
                      <option value="yes">Tar / Concrete Paved Road</option>
                      <option value="kachha">Kachha / WBM Murrum Road</option>
                      <option value="needs_check">Footpath / Check Needed</option>
                    </select>
                  </div>

                  {/* Expected Price */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Expected Price (Per Guntha or Total)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ₹50k per guntha or ₹45 Lakhs total"
                      value={sellerForm.expectedPrice}
                      onChange={(e) =>
                        setSellerForm({ ...sellerForm, expectedPrice: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>

                  {/* Owner Contact */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Owner Contact Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 93735XXXXX"
                      value={sellerForm.phone}
                      onChange={(e) => setSellerForm({ ...sellerForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Name & Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Owner / Representative Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Balasaheb Shinde"
                      value={sellerForm.name}
                      onChange={(e) => setSellerForm({ ...sellerForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3d4740] mb-2">
                      Additional Land Details (Survey No, Well/Borewell, Trees)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Has borewell water, 20 mango trees, clear 7/12 single khatedar"
                      value={sellerForm.notes}
                      onChange={(e) => setSellerForm({ ...sellerForm, notes: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5cb] bg-white text-sm focus:ring-2 focus:ring-[#1c3d2e] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Submit Row */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
                  <div className="flex items-center gap-2 text-xs text-[#68736b]">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Direct advisory support. Connect directly with serious buyers.</span>
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-[#1c3d2e] hover:bg-[#264f3c] active:scale-95 text-white font-bold rounded-xl text-sm shadow-md transition-all"
                  >
                    <Send className="w-4 h-4 text-[#d8ed91]" />
                    <span>Submit Land Details</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 4.5. FEATURED AVAILABLE PARCELS & DISPLAY YOUR PROPERTY SHOWCASE */}
      <section id="feature-property" className="py-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-700 block mb-2">
            Verified Inventory &amp; Property Showcase
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#1c3d2e] mb-3">
            Featured Land Parcels for Sale
          </h2>
          <p className="text-sm sm:text-base text-[#525d55]">
            Explore verified on-ground land opportunities currently available for site visits, or feature your own property directly on this page to connect with serious buyers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {/* Parcel Card 1 */}
          <div className="bg-white rounded-2xl border border-sky-200 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-100 text-sky-800">
                  🌊 Lake-Touch Frontage
                </span>
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 7/12 Clear
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#1c3d2e] mb-1">
                15 Gunthas Lake-Touch Land
              </h3>
              <p className="text-xs font-semibold text-slate-500 mb-3">
                📍 Vaitarna Dam Backwaters Belt, Igatpuri Taluka
              </p>
              <div className="space-y-1.5 text-xs text-[#475249] bg-sky-50/50 p-3.5 rounded-xl mb-4 border border-sky-100">
                <p>• <strong>Plot Size:</strong> 15 Gunthas (~16,335 sq.ft)</p>
                <p>• <strong>Access:</strong> Motorable tar road up to plot boundary</p>
                <p>• <strong>Water &amp; Power:</strong> Direct lake-touch, MSEB grid nearby</p>
                <p>• <strong>Status:</strong> Single Khatedar, Non-Tribal, clear title</p>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <a
                href={`tel:${PHONE_NUMBER}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1c3d2e] hover:bg-[#275741] text-white rounded-xl text-xs font-bold shadow-sm"
                style={{ backgroundColor: "#1c3d2e", color: "#ffffff", textDecoration: "none" }}
              >
                <Phone className="w-3.5 h-3.5" style={{ color: "#d8ed91" }} />
                <span>Call Details</span>
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Hello GaavConnect, I want to inquire about the 15 Gunthas Lake-Touch Land in Vaitarna Backwaters."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] hover:bg-[#20ba59] text-slate-950 rounded-xl text-xs font-bold shadow-sm"
                style={{ backgroundColor: "#25D366", color: "#052e16", textDecoration: "none" }}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Parcel Card 2 */}
          <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  ⛰️ Valley &amp; Waterfall View
                </span>
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#1c3d2e] mb-1">
                1.25 Acres Scenic Farmhouse Land
              </h3>
              <p className="text-xs font-semibold text-slate-500 mb-3">
                📍 Bhavali Dam Valley, 15 Mins from Igatpuri Station
              </p>
              <div className="space-y-1.5 text-xs text-[#475249] bg-emerald-50/50 p-3.5 rounded-xl mb-4 border border-emerald-100">
                <p>• <strong>Plot Size:</strong> 1.25 Acres (50 Gunthas)</p>
                <p>• <strong>View:</strong> Mountain mist valley &amp; monsoon waterfall view</p>
                <p>• <strong>Suitability:</strong> Luxury private villa or organic orchard</p>
                <p>• <strong>Legal:</strong> Clear 7/12, demarcation boundary done</p>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <a
                href={`tel:${PHONE_NUMBER}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1c3d2e] hover:bg-[#275741] text-white rounded-xl text-xs font-bold shadow-sm"
                style={{ backgroundColor: "#1c3d2e", color: "#ffffff", textDecoration: "none" }}
              >
                <Phone className="w-3.5 h-3.5" style={{ color: "#d8ed91" }} />
                <span>Call Details</span>
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Hello GaavConnect, I want to inquire about the 1.25 Acres Scenic Farmhouse Land in Bhavali Dam Valley."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] hover:bg-[#20ba59] text-slate-950 rounded-xl text-xs font-bold shadow-sm"
                style={{ backgroundColor: "#25D366", color: "#052e16", textDecoration: "none" }}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Parcel Card 3 */}
          <div className="bg-white rounded-2xl border border-purple-200 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100 text-purple-800">
                  📜 Collector NA Sanctioned
                </span>
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready NA
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#1c3d2e] mb-1">
                2,800 sq.ft Gated Villa Plot
              </h3>
              <p className="text-xs font-semibold text-slate-500 mb-3">
                📍 Igatpuri Town &amp; Fog Valley
              </p>
              <div className="space-y-1.5 text-xs text-[#475249] bg-purple-50/50 p-3.5 rounded-xl mb-4 border border-purple-100">
                <p>• <strong>Plot Size:</strong> 2,800 sq.ft (Individual 7/12)</p>
                <p>• <strong>Infrastructure:</strong> Concrete road, water line, electricity pole</p>
                <p>• <strong>Construction:</strong> Ready for immediate bungalow construction</p>
                <p>• <strong>ROI:</strong> Strong short-term Airbnb rental potential</p>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <a
                href={`tel:${PHONE_NUMBER}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1c3d2e] hover:bg-[#275741] text-white rounded-xl text-xs font-bold shadow-sm"
                style={{ backgroundColor: "#1c3d2e", color: "#ffffff", textDecoration: "none" }}
              >
                <Phone className="w-3.5 h-3.5" style={{ color: "#d8ed91" }} />
                <span>Call Details</span>
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Hello GaavConnect, I want to inquire about the 2,800 sq.ft Collector NA Plot in Igatpuri."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] hover:bg-[#20ba59] text-slate-950 rounded-xl text-xs font-bold shadow-sm"
                style={{ backgroundColor: "#25D366", color: "#052e16", textDecoration: "none" }}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* FEATURE / DISPLAY YOUR PROPERTY SHOWCASE CALLOUT (User Core Request) */}
        <div className="bg-gradient-to-br from-[#1c3d2e] via-[#224b37] to-[#1c3d2e] rounded-3xl p-8 sm:p-10 text-white shadow-xl border-2 border-[#d8ed91]/30">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#d8ed91]/15 border border-[#d8ed91]/30 text-[#d8ed91] text-xs font-black uppercase tracking-wider mb-4">
                <span>📢 DISPLAY &amp; LIST YOUR PROPERTY ON GAAVCONNECT</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black mb-3 text-white leading-tight">
                Want to Display &amp; Feature Your Land on This Page?
              </h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-6">
                Just like GaavConnect lists local businesses, we feature genuine land parcels, farmhouse plots, and properties on this page! If you are a landowner, farmer, or local resident with property to sell in <strong>Igatpuri, Vaitarna, Bhavali, Bhandardara, or Ghoti</strong>, get your land showcased directly in front of thousands of genuine buyers from Mumbai, Pune, Thane, and Nashik.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-6">
                <div className="bg-white/10 rounded-xl p-3 border border-white/10">
                  <strong className="text-[#d8ed91] block mb-1">1. Contact Local Desk</strong>
                  <span className="text-slate-300">Call 9373545169 or send property details &amp; photos on WhatsApp.</span>
                </div>
                <div className="bg-white/10 rounded-xl p-3 border border-white/10">
                  <strong className="text-[#d8ed91] block mb-1">2. Ground &amp; 7/12 Check</strong>
                  <span className="text-slate-300">Our local team verifies the location, access road, and title records.</span>
                </div>
                <div className="bg-white/10 rounded-xl p-3 border border-white/10">
                  <strong className="text-[#d8ed91] block mb-1">3. Featured on Page</strong>
                  <span className="text-slate-300">Your property gets displayed here with direct buyer connection.</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <a
                href={`tel:${PHONE_NUMBER}`}
                className="flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl font-black text-sm shadow-lg transition-all active:scale-95"
                style={{
                  backgroundColor: "#d8ed91",
                  color: "#1c3d2e",
                  textDecoration: "none",
                }}
              >
                <Phone className="w-5 h-5 flex-shrink-0" style={{ color: "#1c3d2e" }} />
                <span>Call: {PHONE_DISPLAY}</span>
              </a>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Hello GaavConnect, I want to display and list my land/property on your Real Estate page. Please guide me on the process."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95 hover:brightness-105"
                style={{
                  backgroundColor: "#25D366",
                  color: "#052e16",
                  border: "1.5px solid #16a34a",
                  textDecoration: "none",
                }}
              >
                <MessageSquare className="w-5 h-5 flex-shrink-0" style={{ color: "#052e16" }} />
                <span>Send Photos on WhatsApp</span>
              </a>

              <span className="text-[11px] text-slate-300 text-center">
                Local team based in Ghoti &amp; Igatpuri • Fast verification
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-700 block mb-2">
            Prime Regional Hubs
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#1c3d2e] mb-3">
            Top Land Buying &amp; Investment Belts
          </h2>
          <p className="text-sm sm:text-base text-[#525d55]">
            Every corner of Igatpuri taluka offers distinct topography, climate, water access, and
            investment potential. Explore the micro-markets where genuine parcels are currently
            available.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MICRO_MARKETS.map((market) => {
            const Icon = market.icon;
            return (
              <div
                key={market.id}
                className={`bg-white rounded-2xl border ${market.border} p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: market.accent }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {market.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#1c3d2e] mb-0.5">{market.name}</h3>
                  <span className="text-xs font-semibold text-emerald-700 block mb-2">
                    {market.marathi}
                  </span>
                  <p className="text-xs font-bold text-slate-500 mb-3">{market.distance}</p>

                  <p className="text-sm text-[#475249] leading-relaxed mb-4">
                    {market.description}
                  </p>

                  <div className="space-y-2 mb-4 bg-slate-50 rounded-xl p-3 text-xs">
                    <div>
                      <span className="text-slate-500 font-semibold block">Available Parcels:</span>
                      <span className="text-slate-800 font-bold">
                        {market.availableTypes.join(" • ")}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block">Best Suited For:</span>
                      <span className="text-slate-800 font-medium">{market.suitableFor}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${PHONE_NUMBER}`}
                    className="text-xs font-bold text-[#1c3d2e] hover:underline flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Inquire: {PHONE_DISPLAY}</span>
                  </a>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Hello GaavConnect, I am interested in land parcels in ${market.name}. Please share available options and rates.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                  >
                    <span>WhatsApp</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. LAND TYPES & PLOT SIZES OVERVIEW */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-[#e7e7df]">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-700 block mb-2">
            Property Typology
          </span>
          <h2 className="text-3xl font-black text-[#1c3d2e] mb-3">
            What Kind of Land Are You Looking to Acquire?
          </h2>
          <p className="text-sm text-[#525d55]">
            Whether your intention is setting up an organic fruit orchard, constructing an Airbnb
            villa, or simply investing in scenic Sahyadri real estate, here is what is available:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LAND_TYPES.map((type, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-[#1c3d2e] transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-[#e8f2e6] text-[#1c3d2e] flex items-center justify-center font-black text-sm mb-3">
                0{i + 1}
              </div>
              <h3 className="font-bold text-base text-[#1c3d2e] mb-1">{type.title}</h3>
              <span className="text-xs text-emerald-700 font-semibold block mb-2">
                {type.marathi}
              </span>
              <div className="inline-block px-2 py-0.5 rounded bg-slate-100 text-[11px] font-bold text-slate-700 mb-2">
                Typical Size: {type.size}
              </div>
              <p className="text-xs text-[#525d55] leading-relaxed mb-3">{type.highlight}</p>
              <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg">
                <span className="font-bold text-slate-800">Ideal For:</span> {type.bestFor}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. THE 7/12 & LEGAL DUE DILIGENCE BLUEPRINT */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="bg-[#1c3d2e] rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-2xl">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#d8ed91] text-xs font-bold uppercase tracking-wider mb-4">
              <ShieldCheck className="w-4 h-4" />
              <span>Legal Safety First</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black mb-4 leading-tight">
              5 Crucial Legal Checks Before You Buy Land in Igatpuri
            </h2>
            <p className="text-sm sm:text-base text-slate-200 mb-8 leading-relaxed">
              Buying rural land requires careful legal verification. Too many outside buyers from
              Mumbai and Pune get misled by unverified brokers. Here is how GaavConnect verifies
              every property before recommending it:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 font-bold text-[#d8ed91] mb-1.5">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>1. 7/12 Satbara &amp; 30-Year Ferfar Trail</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Verification of mutation entries (Ferfar) to ensure no unrecorded heir disputes or
                  pending civil court stays exist.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 font-bold text-[#d8ed91] mb-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>2. Tribal Land Clearance (Sec 36/36A)</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Strict confirmation that the plot is General/Non-Tribal. Tribal land transactions
                  without Collector sanctions are illegal under Maharashtra law.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 font-bold text-[#d8ed91] mb-1.5">
                  <Compass className="w-4 h-4 flex-shrink-0" />
                  <span>3. Official Revenue Approach Road (Rasta Nond)</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Checking the official revenue village map (Nakshe) to ensure the plot has a legally
                  sanctioned, dispute-clear motorable road.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 font-bold text-[#d8ed91] mb-1.5">
                  <Layers className="w-4 h-4 flex-shrink-0" />
                  <span>4. Zone &amp; Catchment Verification</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Cross-verifying irrigation dam catchment limits, forest boundary buffer zones, and
                  green zone building permissions.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-slate-300">
                Want our team to verify a specific Survey / Gat number before you purchase?
              </span>
              <a
                href={`tel:${PHONE_NUMBER}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow transition-all hover:brightness-105"
                style={{
                  backgroundColor: "#d8ed91",
                  color: "#1c3d2e",
                  fontWeight: 900,
                  textDecoration: "none",
                }}
              >
                <Phone className="w-4 h-4" style={{ color: "#1c3d2e" }} />
                <span style={{ color: "#1c3d2e", fontWeight: 900 }}>Call for 7/12 Verification: {PHONE_DISPLAY}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8. COMPETITIVE ADVANTAGE TABLE */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-700 block mb-2">
            Trusted Real Estate Agents &amp; Land Consultants
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1c3d2e] mb-3">
            Top Land Broker in Igatpuri — The GaavConnect Difference
          </h2>
          <p className="text-sm text-[#525d55]">
            Looking for estate agents or property consultants in Igatpuri, Vaitarna, or Ghoti? See how our on-ground verification protects you from unverified listings and inflated broker markups.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="p-4 font-bold text-slate-700">Feature</th>
                  <th className="p-4 font-bold text-emerald-800 bg-emerald-50/70 border-x border-emerald-200">
                    GaavConnect Local Land Desk
                  </th>
                  <th className="p-4 font-bold text-slate-500">Traditional Unverified Brokers &amp; Portals</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-4 font-semibold text-slate-800">Ground Reality &amp; Local Presence</td>
                  <td className="p-4 font-bold text-emerald-900 bg-emerald-50/40 border-x border-emerald-200">
                    Born &amp; rooted locally in Ghoti-Igatpuri. Physical ground team on site daily.
                  </td>
                  <td className="p-4 text-slate-500">
                    Operated by remote call centers in other states with zero local ground awareness.
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-800">7/12 &amp; Title Verification</td>
                  <td className="p-4 font-bold text-emerald-900 bg-emerald-50/40 border-x border-emerald-200">
                    100% verified with local Talathi and revenue records prior to recommendation.
                  </td>
                  <td className="p-4 text-slate-500">
                    Listings posted by anyone without any document checks.
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-800">Direct Communication</td>
                  <td className="p-4 font-bold text-emerald-900 bg-emerald-50/40 border-x border-emerald-200">
                    Direct discussion on call with complete clarity and ground verification.
                  </td>
                  <td className="p-4 text-slate-500">
                    Unverified listings, misleading rates, and endless automated spam calls.
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-800">Site Visits &amp; Logistics</td>
                  <td className="p-4 font-bold text-emerald-900 bg-emerald-50/40 border-x border-emerald-200">
                    Personalized 1-on-1 site visits across Vaitarna, Bhavali &amp; Bhandardara.
                  </td>
                  <td className="p-4 text-slate-500">
                    Numbers forwarded to third-party agents who frequently fail to turn up.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 9. EXTENSIVE SEO FAQS */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-[#e7e7df]">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-700 block mb-2">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1c3d2e] mb-2">
            Everything You Need to Know About Land in Igatpuri
          </h2>
          <p className="text-sm text-[#525d55]">
            Essential legal, regulatory, and pricing answers for prospective buyers and landowners.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#1c3d2e] hover:bg-slate-50"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform flex-shrink-0 ${
                      isOpen ? "rotate-180 text-emerald-700" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#475249] leading-relaxed border-t border-slate-100 bg-[#fbfcfb]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. DIRECT ADVISORY DESK CONTACT CARD */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-[#1c3d2e] to-[#264f3c] rounded-3xl p-8 sm:p-10 text-white shadow-xl text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-[#d8ed91] text-[#1c3d2e] text-xs font-black uppercase tracking-wider mb-3">
            Local Property Desk
          </span>
          <h2 className="text-2xl sm:text-3xl font-black mb-3">
            Ready to Explore Land Parcels or List Your Property?
          </h2>
          <p className="text-sm text-slate-200 max-w-xl mx-auto mb-6">
            Get in touch with Om Vilas Shinde &amp; the GaavConnect local advisory team. We are
            physically based in Ghoti-Igatpuri and ready to walk you through on-ground parcels.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
            <a
              href={`tel:${PHONE_NUMBER}`}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl active:scale-95 shadow-lg transition-all"
              style={{
                backgroundColor: "#d8ed91",
                color: "#1c3d2e",
                textDecoration: "none",
                fontWeight: 900,
              }}
            >
              <Phone className="w-5 h-5 flex-shrink-0" style={{ color: "#1c3d2e" }} />
              <span style={{ color: "#1c3d2e", fontWeight: 900, fontSize: "15px" }}>
                Direct Call: {PHONE_DISPLAY}
              </span>
            </a>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Hello GaavConnect, I want to discuss land opportunities in Igatpuri/Vaitarna. When can we talk?"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl active:scale-95 shadow-md transition-all hover:brightness-105"
              style={{
                backgroundColor: "#25D366",
                color: "#052e16",
                border: "1.5px solid #16a34a",
                textDecoration: "none",
              }}
            >
              <MessageSquare className="w-5 h-5 flex-shrink-0" style={{ color: "#052e16" }} />
              <span style={{ color: "#052e16", fontWeight: 900, fontSize: "15px" }}>
                Message on WhatsApp
              </span>
            </a>
          </div>

          <div className="text-xs text-slate-300">
            <span>Office / Ground Coverage: Ghoti, Igatpuri, Vaitarna, Bhavali, Nashik District</span>
            <span className="mx-2">•</span>
            <span>Helpline Hours: 8:00 AM – 9:00 PM (All 7 Days)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
