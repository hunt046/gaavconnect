"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export function SponsoredProductCard({ product, variant = "standard" }) {
    if (!product || !product.affiliateUrl) return null;

    const [imgError, setImgError] = useState(false);

    const discountPercent = product.originalPrice && product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : null;

    const handleClick = () => {
        try {
            if (product._id) {
                if (typeof navigator !== "undefined" && navigator.sendBeacon) {
                    navigator.sendBeacon(`/api/sponsored-products/${product._id}/click`);
                } else {
                    fetch(`/api/sponsored-products/${product._id}/click`, { method: "POST", keepalive: true }).catch(() => {});
                }
            }
        } catch {
            // Silently ignore tracking errors
        }
    };

    if (variant === "compact") {
        return (
            <div className="relative group flex items-center gap-3.5 p-3 rounded-xl bg-white border border-emerald-100 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all duration-200">
                {product.image?.url && !imgError ? (
                    <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-50 border border-slate-100">
                        <img
                            src={product.image.url}
                            alt={product.image.alt || product.title}
                            className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-200"
                            loading="lazy"
                            onError={() => setImgError(true)}
                        />
                    </div>
                ) : (
                    <div className="w-16 h-16 shrink-0 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-xl">
                        🛒
                    </div>
                )}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60 uppercase tracking-wide">
                            {product.badge || "Sponsored"}
                        </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 truncate group-hover:text-emerald-700 transition-colors">
                        {product.title}
                    </h4>
                    {product.tagline && (
                        <p className="text-[11px] text-slate-500 truncate">{product.tagline}</p>
                    )}
                    <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-xs font-extrabold text-slate-900">₹{product.price.toLocaleString("en-IN")}</span>
                        {product.originalPrice && (
                            <span className="text-[10px] text-slate-400 line-through">₹{product.originalPrice.toLocaleString("en-IN")}</span>
                        )}
                        {discountPercent && (
                            <span className="text-[10px] font-bold text-emerald-600">({discountPercent}% OFF)</span>
                        )}
                    </div>
                </div>
                <a
                    href={product.affiliateUrl}
                    target="_blank"
                    rel="sponsored nofollow noopener"
                    onClick={handleClick}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs hover:shadow transition-all"
                >
                    <span>Amazon</span>
                    <span aria-hidden="true">↗</span>
                </a>
            </div>
        );
    }

    return (
        <div className="relative group flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 shadow-xs hover:shadow-lg transition-all duration-200 overflow-hidden">
            {/* Top Badge */}
            <div className="p-2.5 sm:p-4 pb-2">
                <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/70 px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap">
                        <span>✦</span> {product.badge || "Verified Pick"}
                    </span>
                    <span className="text-[8.5px] sm:text-[10px] font-semibold text-slate-400 tracking-wider uppercase whitespace-nowrap">
                        Ad
                    </span>
                </div>

                {/* Product Image */}
                {product.image?.url && !imgError ? (
                    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center p-3 mb-3">
                        <img
                            src={product.image.url}
                            alt={product.image.alt || product.title}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                            onError={() => setImgError(true)}
                        />
                    </div>
                ) : (
                    <div className="w-full aspect-[4/3] rounded-xl bg-gradient-to-br from-emerald-50 to-slate-100 border border-slate-100 flex items-center justify-center text-emerald-600/40 text-4xl mb-3">
                        🛒
                    </div>
                )}

                {/* Title & Tagline */}
                <h3 className="text-sm font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
                    {product.title}
                </h3>
                {product.tagline && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{product.tagline}</p>
                )}
            </div>

            {/* Price & Action Footer */}
            <div className="p-2.5 sm:p-4 pt-2 border-t border-slate-100 bg-slate-50/50">
                <div className="mb-2.5 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900 whitespace-nowrap">
                            ₹{product.price.toLocaleString("en-IN")}
                        </span>
                        {discountPercent && (
                            <span className="text-[10px] sm:text-xs font-bold text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded whitespace-nowrap">
                                {discountPercent}% OFF
                            </span>
                        )}
                    </div>
                    {product.originalPrice && (
                        <div className="text-[11px] text-slate-400 line-through whitespace-nowrap">
                            M.R.P.: ₹{product.originalPrice.toLocaleString("en-IN")}
                        </div>
                    )}
                </div>

                <a
                    href={product.affiliateUrl}
                    target="_blank"
                    rel="sponsored nofollow noopener"
                    onClick={handleClick}
                    className="w-full inline-flex items-center justify-center gap-1 py-2 sm:py-2.5 px-2.5 sm:px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white text-[11px] sm:text-xs font-bold shadow-sm hover:shadow-md transition-all active:scale-[0.98] whitespace-nowrap"
                >
                    <span className="sm:hidden">View Deal</span>
                    <span className="hidden sm:inline">View on Amazon.in</span>
                    <span aria-hidden="true" className="text-xs sm:text-sm">↗</span>
                </a>
            </div>
        </div>
    );
}

/**
 * Self-fetching shelf component for embedding anywhere on the site.
 */
export function SponsoredProductsShelf({
    placement = "all",
    limit = 3,
    title = "Recommended Utilities & Essentials",
    subtitle = "Handpicked gear and essentials for Maharashtra travelers and businesses.",
    className = "",
    variant = "standard"
}) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        async function fetchProducts() {
            try {
                const res = await fetch(`/api/sponsored-products?placement=${encodeURIComponent(placement)}&limit=${limit}`);
                const data = await res.json();
                const productList = data.products || data.data?.products || (Array.isArray(data) ? data : []);
                if (isMounted && data.success && Array.isArray(productList)) {
                    setProducts(productList);
                }
            } catch (err) {
                console.error("[SPONSORED SHELF FETCH ERROR]", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }
        fetchProducts();
        return () => { isMounted = false; };
    }, [placement, limit]);

    if (loading || products.length === 0) return null;

    return (
        <section className={`w-full my-8 ${className}`}>
            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/40 via-white to-amber-50/30 p-5 sm:p-6 shadow-xs">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-5">
                    <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Sponsored Recommendations</span>
                        </div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-800">{title}</h2>
                        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium sm:self-start mt-1 sm:mt-0">
                        Via Amazon Associate
                    </span>
                </div>

                {/* Grid */}
                <div className={`grid gap-4 ${
                    variant === "compact"
                        ? "grid-cols-1 md:grid-cols-2"
                        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                }`}>
                    {products.map((p) => (
                        <SponsoredProductCard key={p._id} product={p} variant={variant} />
                    ))}
                </div>
            </div>
        </section>
    );
}

