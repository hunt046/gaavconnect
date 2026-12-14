import Link from "next/link";

export default function MerchantListingPromo() {
  return (
    <section
      className="rounded-2xl border border-emerald-900/15 bg-gradient-to-br from-[#132c20] via-[#1c3d2e] to-[#0f241a] p-5 sm:p-7 text-white shadow-md"
      aria-label="Promote Your Local Business on GaavConnect"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d8ed91]/15 border border-[#d8ed91]/35 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#d8ed91]">
            🏪 सायबर कॅफे, स्टुडिओ व स्थानिक व्यवसायांसाठी (FOR BUSINESSES)
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
            Own a CSC Center, Photo Studio, Shop, or Local Service?
          </h3>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            तुमचा व्यवसाय <strong className="text-white">Google व GaavConnect</strong> वर आणा आणि तुमच्या शहरातील थेट ग्राहक मिळवा — फक्त <strong className="text-[#d8ed91]">₹699/वर्ष</strong> (₹2/दिवसापेक्षा कमी · 0% कमिशन).
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold text-emerald-100">
            <span className="rounded-full bg-white/10 px-2.5 py-1">✓ Verified Green Badge</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1">✓ Direct Call &amp; WhatsApp</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1">✓ Zero Commission</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
          <Link
            href="/add-business?source=tools"
            className="inline-flex items-center justify-center rounded-xl bg-[#d8ed91] hover:bg-[#cae372] px-5 py-3 text-xs sm:text-sm font-black text-[#132c20] shadow-sm transition whitespace-nowrap"
          >
            List Your Business (₹699/yr) →
          </Link>
          <Link
            href="/for-businesses"
            className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 px-4 py-2 text-[11px] font-bold text-white transition whitespace-nowrap"
          >
            See Plans &amp; Benefits
          </Link>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-emerald-100/90">
          Want your business website to load under 1 second? Custom Next.js websites &amp; SEO from <strong className="text-[#d8ed91]">₹14,999</strong>
        </span>
        <Link
          href="/web-development"
          className="font-black text-[#d8ed91] hover:underline whitespace-nowrap"
        >
          Explore Web &amp; App Studio →
        </Link>
      </div>
    </section>
  );
}
