"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { X, ExternalLink, Sparkles } from "lucide-react";

export default function AffiliateFloatingDeal() {
  const [products, setProducts] = useState([]);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const reopenTimerRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname.startsWith("/admin")) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/sponsored-products?placement=universal&limit=10");
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data.items)
          ? data.items
          : Array.isArray(data.products)
          ? data.products
          : [];
        if (!cancelled && items.length > 0) {
          setProducts(items);
          setIndex(Math.floor(Math.random() * items.length));
          requestAnimationFrame(() => setVisible(true));
        }
      } catch {
        // Non-blocking
      }
    }, 3500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (reopenTimerRef.current) clearTimeout(reopenTimerRef.current);
    };
  }, []);

  const product = products[index] || null;
  if (!product) return null;

  const handleDismiss = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setVisible(false);
    if (reopenTimerRef.current) clearTimeout(reopenTimerRef.current);
    reopenTimerRef.current = setTimeout(() => {
      setImgFailed(false);
      setIndex((prev) => (prev + 1) % products.length);
      requestAnimationFrame(() => setVisible(true));
    }, 6000);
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

  const imageSrc =
    product.image?.url ||
    product.imageUrl ||
    (typeof product.image === "string" ? product.image : "");

  return (
    <aside
      aria-label="Sponsored Deal"
      className={`fixed top-20 right-3 sm:right-5 z-40 w-[calc(100vw-1.5rem)] max-w-[340px] transition-all duration-500 ease-out ${
        visible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0 pointer-events-none"
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-emerald-200/90 bg-white p-3.5 shadow-[0_20px_45px_-12px_rgba(16,38,27,0.28)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#10261b] via-emerald-600 to-[#d8ed91]" />
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close deal"
          className="absolute right-2 top-2.5 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={handleClick}
          className="flex items-center gap-3 pr-4 group"
          style={{ textDecoration: "none" }}
        >
          {imageSrc && !imgFailed ? (
            <img
              src={imageSrc}
              alt={product.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-16 w-16 shrink-0 rounded-xl border border-slate-200/80 object-contain bg-white p-1 shadow-2xs"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700">
              <Sparkles className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-900">
                <Sparkles className="h-2.5 w-2.5" />
                {discountPct > 0 ? `${discountPct}% OFF` : product.badge || "Deal"}
              </span>
              <span className="text-[9px] font-bold uppercase text-slate-400">Sponsored</span>
              <Link
                href="/deals"
                className="text-[9px] font-bold text-emerald-700 hover:underline ml-auto"
                style={{ textDecoration: "none" }}
              >
                All Deals →
              </Link>
            </div>
            <p className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug text-slate-950 group-hover:text-emerald-800">
              {product.title}
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-black text-emerald-900">₹{product.price}</span>
                {product.originalPrice > product.price && (
                  <span className="text-[10px] text-slate-400 line-through">₹{product.originalPrice}</span>
                )}
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#10261b] px-2.5 py-1 text-[10px] font-black text-[#d8ed91] shadow-xs group-hover:bg-[#193b2a]">
                Grab Deal <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>
        </a>
      </div>
    </aside>
  );
}
