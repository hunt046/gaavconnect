import PublicInfoPage from "@/components/public-info-page";
import StructuredData from "@/components/structured-data";
import { getStaticPageMetadata, getStaticPageStructuredData } from "@/lib/seo/static-pages";

export const generateMetadata = () => getStaticPageMetadata("/for-businesses");

export default function ForBusinessesPage() {
  const structuredData = getStaticPageStructuredData("/for-businesses");

  return (
    <>
      <StructuredData data={structuredData} />
      <PublicInfoPage
        eyebrow="FOR LOCAL BUSINESS OWNERS & PARTNERS"
        title="Grow Your Reach Across Maharashtra"
        highlight="on Google & Highway Maps."
        description="Connect your shop, dhaba, farmstay, garage, or service directly with thousands of highway travelers and local customers searching every day across Nashik, Pune, Mumbai, Thane, and Maharashtra."
        breadcrumbs={[{ label: "For businesses" }]}
        sections={[
          {
            title: "Download the Official Business Explainer Deck (PDF)",
            body: "Get the complete 4-page partner guide to share with business partners, shopkeepers, and local associations in both Marathi (मराठी) and English.",
            points: [
              "📥 मराठी माहितीपत्रक (Marathi PDF Deck): /gaavconnect-marathi-deck.pdf",
              "📥 English Partner Deck (PDF): /gaavconnect-partner-deck.pdf",
            ],
            link: { href: "/gaavconnect-marathi-deck.pdf", label: "📥 मराठी माहितीपत्रक डाउनलोड करा (Download Marathi PDF)" },
          },
          {
            title: "Before GaavConnect: The Struggle of Local Family Businesses",
            body: "Most local businesses are invisible to the thousands of travelers passing by on the Mumbai-Nashik NH-160 highway every single day.",
            points: [
              "❌ Highway travelers drive right past your shop without knowing you exist.",
              "❌ WhatsApp stories and status updates disappear in 24 hours.",
              "❌ Traditional aggregators charge ₹15,000–₹30,000 yearly and sell your customer inquiries to 5 competitors.",
              "❌ Building a personal website costs ₹20,000+ with domain, hosting, and developer headaches.",
            ],
          },
          {
            title: "With GaavConnect: The Complete Digital Transformation",
            body: "When you join GaavConnect, your business gets a verified digital storefront backed by Google-certified Structured Data technology.",
            points: [
              "✔ Ranked on Google Search: Travelers searching 'hotel/shop near me' find your exact spot.",
              "✔ 1-Click WhatsApp & Call: Customers call you directly with zero middlemen or commission fees.",
              "✔ Live 'Open Now' Badges: Prevents customer drop-offs and shows exact daily business timings.",
              "✔ Verified Trust Badge: Builds immediate credibility with highway tourists and new visitors.",
              "✔ Google Images & Knowledge Graph: Storefront photos and Instagram handles linked directly to Google.",
            ],
          },
          {
            title: "Supported Business Categories Across Maharashtra",
            body: "GaavConnect is built for authentic local establishments across Nashik, Pune, Mumbai, Thane, Ghoti, and Igatpuri.",
            points: [
              "🍽️ Highway Dhabas & Family Restaurants",
              "🏡 Farmstays, Agro-Tourism, Villas & Resorts",
              "🔧 24x7 Auto Garages, Puncture Services & Breakdown Towing",
              "🛍️ Local Retail Shops, Kirana, Electronics, Hardware & Clothing",
              "🩺 Healthcare Clinics, Medical Stores & Diagnostic Labs",
              "⚡ Professional & Daily Services (Electricians, Plumbers, Caterers)",
            ],
          },
          {
            title: "Transparent Listing & Promotion Plans (INR)",
            body: "Simple, affordable annual visibility plans designed for local shops, hospitals, gyms, dhabas, hotels, and service providers with zero commission on customer calls:",
            points: [
              "✅ Verified Annual Business Listing — ₹699 / year (Under ₹2/day): Google-indexed storefront profile, direct Call/WhatsApp/Map buttons, operating hours & photos.",
              "🚀 Featured Spotlight Annual Plan — ₹1,499 / year: Everything in Verified Listing + top highlighted placement in category and location searches.",
              "🏡 Property & Land Showcase Plans: Custom packages for showcasing verified plots & land parcels on our Real Estate portal.",
              "🔁 Refund Assurance: Protected by our 5–7 business day Refund & Cancellation Policy for duplicate or unactivated payments.",
            ],
            link: { href: "/refund-policy", label: "View Refund & Cancellation Policy" },
          },
          {
            title: "Simple 3-Step Onboarding (Under 2 Minutes)",
            body: "Getting your business published is quick and completely guided by our team.",
            points: [
              "1. Submit your details at gaavconnect.in/add-business (Name, phone, timings, photos, GPS).",
              "2. Fast verification by the GaavConnect local review team within 24 hours.",
              "3. Go live with a permanent public link and automated Googlebot indexing.",
            ],
            link: { href: "/add-business", label: "Submit Your Business" },
          },
        ]}
        cta={{
          eyebrow: "GET DISCOVERED TODAY",
          title: "Put your business on the local map.",
          description: "Join verified local businesses across Maharashtra. Share your details for review in under 2 minutes.",
          href: "/add-business",
          label: "List your business",
        }}
      />
    </>
  );
}
