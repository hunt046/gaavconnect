"use client";

import { useEffect, useRef } from "react";

export default function AdsterraNativeBanner({ className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    // Only execute on client browser
    if (typeof window === "undefined" || !containerRef.current) return;

    // Check if script already injected in this container
    const existing = containerRef.current.querySelector("script");
    if (existing) return;

    try {
      const script = document.createElement("script");
      script.async = true;
      script.setAttribute("data-cfasync", "false");
      script.src = "https://bauval.org/21/5f259a6c37bc056d00da04f8e7dd5821";
      containerRef.current.appendChild(script);
    } catch (err) {
      console.warn("Adsterra script initialization warning:", err);
    }
  }, []);

  return (
    <aside
      aria-label="Sponsored Advertisement"
      className={`adsterra-native-wrapper my-8 w-full max-w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur-sm ${className}`}
    >
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100/90">
        <span className="text-[10.5px] font-bold text-slate-400 tracking-wider uppercase">
          प्रायोजित जाहिरात · SPONSORED
        </span>
        <span className="text-[10px] text-slate-400">
          Advertisement
        </span>
      </div>

      <div
        ref={containerRef}
        className="adsterra-slot-inner min-h-[90px] w-full flex items-center justify-center overflow-hidden"
      >
        <div
          id="container-5f259a6c37bc056d00da04f8e7dd5821"
          className="w-full max-w-full overflow-hidden"
        />
      </div>
    </aside>
  );
}
