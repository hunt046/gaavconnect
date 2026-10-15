"use client";

import Link from "next/link";
import {
  MapPin,
  Calendar,
  Compass,
  ArrowRight,
  HelpCircle,
  Sparkles,
  Mountain,
  Car,
  Store,
} from "lucide-react";

const TOWN_GUIDES = {
  ghoti: {
    taluka: "Igatpuri Taluka, Nashik District",
    transit: "NH-160 Highway • Kasara Local Train • Samruddhi Mahamarg",
    bestSeason: "October to March (Winter 14°C–24°C & Morning Mist)",
    specialty: "Ghoti Indrayani Rice Mills, Weekly Tuesday Mandi, 24/7 Dhabas",
    overview:
      "Ghoti (Ghoti Budruk) is the bustling commercial engine of Igatpuri taluka, serving as the essential crossroads where Mumbai-Nashik commuters meet the scenic routes to Bhandardara, Kalsubai Peak, and the Samruddhi expressway. Renowned for its rich fertile soils yielding premium fragrant Indrayani rice, Ghoti offers a lively agricultural marketplace, farm equipment spares, tyre repairs, and authentic countryside Maharashtrian cuisine.",
    landmarks: [
      {
        title: "Bhavali Dam & Winter Lake Camping",
        slug: "bhavali-dam-waterfall",
        tag: "Winter Camping & Lake",
        desc: "Pristine freshwater reservoir 8 km from Ghoti bypass, famous for morning fog, sunset walks, and lakeside tents.",
      },
      {
        title: "Mount Kalsubai (1,646 m)",
        slug: "kalsubai-peak-trek",
        tag: "Everest of Maharashtra",
        desc: "Highest mountain peak in Maharashtra, accessed via Bari village near Ghoti with famous steel ladders and sunrise sea of clouds.",
      },
      {
        title: "Kavnai Fort & Kapildhara Tirth",
        slug: "kavnai-fort-kapildhara",
        tag: "Heritage Fort & Kund",
        desc: "Ancient hill fort and sacred Kapildhara water tirth associated with Sage Kapila, located 10 km from Ghoti market.",
      },
    ],
    faqs: [
      {
        q: "What is Ghoti town famous for?",
        a: "Ghoti is famous across Maharashtra for its fragrant, premium Ghoti Indrayani and Wada Kolam rice mills, its bustling Tuesday weekly vegetable and grain APMC mandi, 24/7 highway dhabas, and as the direct transit gateway to Mount Kalsubai and Bhandardara.",
      },
      {
        q: "How far is Ghoti from Kasara Railway Station?",
        a: "Ghoti is approximately 22 km from Kasara Railway Station. Shared taxis, jeeps, and state transport buses run continuously up the Kasara Ghat between Kasara and Ghoti (approx. 30–40 minutes, ₹50–₹70 per seat).",
      },
      {
        q: "Where can I buy authentic Indrayani rice in Ghoti?",
        a: "You can buy freshly processed, fragrant Indrayani and Kolam rice directly from verified local rice mills (such as Santkrupa Rice Mill and local millers listed on GaavConnect) along the Ghoti-Igatpuri road and Ghoti main bazaar at honest wholesale and retail rates.",
      },
    ],
  },
  igatpuri: {
    taluka: "Igatpuri Taluka, Nashik District",
    transit: "Central Railway Mainline • NH-160 Thal Ghat",
    bestSeason: "July to February (Monsoon Waterfalls & Chilly Winter Fog)",
    specialty: "Dhamma Giri Vipassana, Mountain Resorts, Lakeside Camping",
    overview:
      "Perched high on the Western Ghats at an altitude of 600 meters, Igatpuri is a legendary hill station renowned for its crisp mountain climate, tranquil forests, and cascading waterfalls. It serves as the international headquarters of Vipassana Meditation and a weekend sanctuary for travelers from Mumbai and Pune seeking scenic tranquility, nature photography, and trekking.",
    landmarks: [
      {
        title: "Dhamma Giri Vipassana & Golden Pagoda",
        slug: "dhamma-giri-vipassana",
        tag: "Global Meditation Sanctuary",
        desc: "World headquarters of Vipassana meditation founded by S. N. Goenka, featuring the grand Shwedagon-style Myanmar Golden Pagoda.",
      },
      {
        title: "Tringalwadi Fort & Talegaon Lake",
        slug: "tringalwadi-fort",
        tag: "Family Trek & Ancient Caves",
        desc: "Gentle winter trek 10 km from Igatpuri town with 10th-century carved Buddhist/Jain rock caves and lakeside camping.",
      },
      {
        title: "Camel Valley & Bhatsa Gorge Viewpoint",
        slug: "camel-valley-viewpoint",
        tag: "Panoramic Canyon Lookout",
        desc: "Dramatic deep mountain valley gorge overlooking the Bhatsa River basin and cascading waterfalls.",
      },
      {
        title: "Ghatandevi Temple & Kasara Lookout",
        slug: "ghatandevi-temple-viewpoint",
        tag: "Guardian Goddess of Ghats",
        desc: "Historic shrine dedicated to the protector of Thal Ghat, set against a backdrop of Tringalwadi and Harihar peaks.",
      },
    ],
    faqs: [
      {
        q: "Is Igatpuri worth visiting in winter?",
        a: "Yes! Winter (October to February) is the premier season for Igatpuri. Temperatures drop to a cool 12°C–16°C with dense morning fog, crystal-clear skies for stargazing and camping, and pleasant daytime weather for fort treks.",
      },
      {
        q: "Can non-meditators visit Dhamma Giri Vipassana Pagoda?",
        a: "Yes. General tourists can visit the outer visitor information gallery and view the iconic Golden Pagoda daily between 10:00 AM and 5:00 PM for free, while residential meditation areas require course enrollment.",
      },
      {
        q: "How to reach Igatpuri from Mumbai?",
        a: "Igatpuri is 121 km from Mumbai via the smooth NH-160 highway (approx. 2.5 hours drive). It is also well-connected by express and local trains on the Central Railway line.",
      },
    ],
  },
  trimbakeshwar: {
    taluka: "Trimbakeshwar Taluka, Nashik District",
    transit: "Nashik-Trimbak Highway • Ghoti-Trimbak Link Road",
    bestSeason: "October to March (Pleasant Pilgrimage Climate)",
    specialty: "Three-Faced Jyotirlinga, Kushavarta Kund, Brahmagiri Hill",
    overview:
      "Trimbakeshwar is an ancient, spiritually charged pilgrimage town situated at the foot of the sacred Brahmagiri hills. Revered as one of the twelve sacred Jyotirlingas of Lord Shiva and the holy source of the Godavari River, Trimbakeshwar is a world center for Vedic learning, religious ceremonies, and grand Hemadpanthi basalt architecture.",
    landmarks: [
      {
        title: "Trimbakeshwar Jyotirlinga Temple",
        slug: "trimbakeshwar-jyotirlinga-temple",
        tag: "Sacred Jyotirlinga",
        desc: "Ancient 18th-century black basalt temple housing the unique three-faced Trimurti Shiva Linga.",
      },
      {
        title: "Harihar Fort 80° Rock Stairs",
        slug: "harihar-fort-trek",
        tag: "Iconic Vertical Stairs",
        desc: "Thrilling vertical rock-cut stairs chiseled into a volcanic mountain horn 22 km from Trimbakeshwar town.",
      },
      {
        title: "Anjaneri Hills & Hanuman Birthplace",
        slug: "anjaneri-hills-nashik",
        tag: "Lord Hanuman Birthplace",
        desc: "Sacred mountain plateau with 12th-century Jain rock caves and the revered Anjani Mata temple.",
      },
    ],
    faqs: [
      {
        q: "What are the darshan timings for Trimbakeshwar Temple?",
        a: "The temple is open daily from 5:30 AM to 9:00 PM. General darshan is free. Special VIP passes (₹200) can be booked at the temple counter to reduce queue waiting times.",
      },
      {
        q: "What is Kushavarta Kund?",
        a: "Kushavarta Kund is the sacred stepped water tank located 400 meters from the temple where the holy Godavari river resurfaces. Pilgrims take a ritual holy bath here before temple darshan.",
      },
      {
        q: "Can I combine Trimbakeshwar with Harihar Fort?",
        a: "Yes! Harihar Fort is only 22 km from Trimbakeshwar. Trekkers typically climb Harihar in the cool morning (7 AM - 11 AM) and visit Trimbakeshwar for afternoon darshan.",
      },
    ],
  },
  nashik: {
    taluka: "Nashik Taluka & District Headquarters",
    transit: "NH-160 • NH-60 • Nashik Road Railway Junction • Ozar Airport",
    bestSeason: "October to March (Wine Harvest & Pleasant Sunny Days)",
    specialty: "Wine Capital of India, Panchavati, Sula Vineyards, Misal Pav",
    overview:
      "Nashik is the vibrant cultural, commercial, and agricultural capital of North Maharashtra along the holy Godavari River. Famed for its ancient Ramayana heritage in Panchavati, world-class wineries, major industrial manufacturing corridors, and renowned spicy Misal Pav culture, Nashik is a must-visit destination for spiritual seekers, food lovers, and commercial investors.",
    landmarks: [
      {
        title: "Sula Vineyards & Wine Tasting",
        slug: "sula-vineyards-nashik",
        tag: "Wine Capital Experience",
        desc: "Pioneering Indian winery estate in Gangapur featuring guided barrel room tours, wine tasting masterclasses, and vineyard resorts.",
      },
      {
        title: "Pandavleni Rock-Cut Caves",
        slug: "pandavleni-caves-nashik",
        tag: "2,000-Year-Old Buddhist Caves",
        desc: "Ancient rock-cut caves dating back to the 1st century BC carved into the Trirashmi hills with panoramic city lookouts.",
      },
      {
        title: "Shree Kalaram Mandir & Panchavati",
        slug: "kalaram-mandir-panchavati",
        tag: "Sacred Ramayana Heritage",
        desc: "Historic black stone temple dedicated to Lord Rama in the sacred Panchavati precinct along the Godavari River.",
      },
    ],
    faqs: [
      {
        q: "Why is Nashik called the Wine Capital of India?",
        a: "Nashik produces over 80% of India's wine due to its ideal microclimate, high altitude, and mineral-rich volcanic soil. It is home to premier estates like Sula, York, and Grover Zampa.",
      },
      {
        q: "What famous dishes should I eat in Nashik?",
        a: "Nashik is world-famous for its spicy, flavorful Misal Pav (served with tarri, farsan, and lemon), fresh roasted Indrayani bhakris, and local Godavari river street delicacies.",
      },
      {
        q: "How to reach Nashik from Mumbai?",
        a: "Nashik is 165 km from Mumbai via the four-lane NH-160 highway (approx. 3.5 hours drive). Numerous daily express trains connect Mumbai CSMT to Nashik Road Station.",
      },
    ],
  },
};

export default function LocationAreaGuideCard({ slug, title }) {
  const guide = TOWN_GUIDES[slug];
  if (!guide) return null;

  return (
    <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-9 mb-12 space-y-8">
      {/* Top Header */}
      <div className="border-b border-slate-100 pb-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2.5 border border-emerald-200/60">
          <Compass className="w-3.5 h-3.5 text-emerald-600" />
          Regional Area Guide & Traveler Overview
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Exploring {title}: Local Life, Commerce & Sights
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          {guide.overview}
        </p>
      </div>

      {/* Snapshot Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span>Taluka & District</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.taluka}</p>
        </div>

        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span>Best Season</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.bestSeason}</p>
        </div>

        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <Car className="w-3.5 h-3.5 text-emerald-600" />
            <span>Highway & Rail</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.transit}</p>
        </div>

        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <Store className="w-3.5 h-3.5 text-emerald-600" />
            <span>Trade & Produce</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800">{guide.specialty}</p>
        </div>
      </div>

      {/* Famous Landmarks in this Area */}
      {guide.landmarks?.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mountain className="w-5 h-5 text-emerald-700" />
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Famous Landmarks & Winter Spots near {title}
              </h3>
            </div>
            <Link
              href="/places"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline shrink-0"
            >
              All places ↗
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {guide.landmarks.map((place) => (
              <Link
                key={place.slug}
                href={`/places/${place.slug}`}
                className="group bg-slate-50/70 hover:bg-emerald-50/40 rounded-2xl border border-slate-200/80 hover:border-emerald-300 p-4 transition shadow-sm hover:shadow flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-emerald-800 border border-emerald-200 mb-2">
                    ✦ {place.tag}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition">
                    {place.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {place.desc}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-emerald-700">
                  <span>Explore guide</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Local FAQs */}
      {guide.faqs?.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Frequently Asked Questions About {title}
            </h3>
          </div>

          <div className="space-y-3">
            {guide.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-slate-50/70 rounded-2xl p-4 sm:p-5 border border-slate-200/80"
              >
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-start gap-2">
                  <span className="text-emerald-600 font-extrabold shrink-0">Q:</span>
                  <span>{faq.q}</span>
                </h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 pl-5 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
