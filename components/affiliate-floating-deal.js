"use client";

import { useState, useEffect } from "react";
import { X, ExternalLink, Sparkles } from "lucide-react";

const DISMISS_KEY = "gc_aff_toast_dismissed_v1";

export default function AffiliateFloatingDeal() {
  const [product, setProduct] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname.startsWith("/admin")) return;
    if (sessionStorage.getItem(DISMISS_KEY) === "1") return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/sponsored-products?placement=universal&limit=5");
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data.items) ? data.items : Array.isArray(data.products) ? data.products : [];
        if (!cancelled && items.length > 0) {
          const pick = items[Math.floor(Math.random() * items.length)];
          setProduct(pick);
          requestAnimationFrame(() => setVisible(true));
        }
      } catch {
        // Non-blocking
      }
    }, 3500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  if (!product) return null;

  const handleDismiss = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setTimeout(() => setProduct(null), 300);
  };

  const handleClick = () => {
    if (product._id) {
      fetch(`/api/sponsored-products/${product._id}/click`, { method: "POST" }).catch(() => {});
    }
  };

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <aside
      aria-label="Sponsored Deal"
      className={`fixed top-20 right-3 sm:right-5 z-40 w-[calc(100vw-1.5rem)] max-w-[320px] transition-all duration-500 ease-out ${
        visible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0 pointer-events-none"
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-emerald-900/15 bg-white/95 p-3 shadow-2xl backdrop-blur-md">
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close deal"
          className="absolute right-2 top-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={handleClick}
          className="flex items-center gap-3 pr-5 group"
          style={{ textDecoration: "none" }}
        >
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 object-contain bg-white p-1"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-900">
                <Sparkles className="h-2.5 w-2.5" />
                {discountPct > 0 ? `${discountPct}% OFF` : product.badge || "Deal"}
              </span>
              <span className="text-[9px] font-bold uppercase text-slate-400">Ad</span>
            </div>
            <p className="mt-1 truncate text-xs font-extrabold text-slate-900 group-hover:text-emerald-800">
              {product.title}
            </p>
            <div className="mt-0.5 flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs font-black text-emerald-800">₹{product.price}</span>
                {product.originalPrice > product.price && (
                  <span className="text-[10px] text-slate-400 line-through">₹{product.originalPrice}</span>
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 group-hover:underline">
                View <ExternalLink className="h-3 w-3" />
              </span>
            </div>
          </div>
        </a>
      </div>
    </aside>
  );
}
