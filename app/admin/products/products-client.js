"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

const PLACEMENTS = [
    { value: "all_placements", label: "All Placements" },
    { value: "tools", label: "Free Tools" },
    { value: "exam", label: "Exam & Recruitment" },
    { value: "travel", label: "Highway & Travel" },
    { value: "directory", label: "Directory & Places" },
    { value: "home", label: "Homepage" },
    { value: "all", label: "Universal (All Pages)" },
];

const inputClass =
    "min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";
const labelClass = "block text-xs font-bold text-slate-700 mb-1.5";

function emptyForm() {
    return {
        title: "",
        tagline: "",
        description: "",
        price: "",
        originalPrice: "",
        badge: "Verified Pick",
        affiliateUrl: "",
        imageUrl: "",
        placement: "all",
        category: "general",
        priority: 10,
        status: "active",
    };
}

export default function ProductsClient({ user }) {
    const [products, setProducts] = useState([]);
    const [stats, setStats] = useState({ totalActive: 0, totalPaused: 0, totalClicks: 0 });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedPlacement, setSelectedPlacement] = useState("all_placements");
    const [selectedStatus, setSelectedStatus] = useState("all");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [formSubmitting, setFormSubmitting] = useState(false);
    const [formError, setFormError] = useState("");

    // Delete state
    const [deletingId, setDeletingId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Toast state
    const [toast, setToast] = useState(null);

    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (selectedPlacement && selectedPlacement !== "all_placements") params.set("placement", selectedPlacement);
            if (selectedStatus && selectedStatus !== "all") params.set("status", selectedStatus);

            const res = await fetch(`/api/admin/products?${params.toString()}`);
            const data = await res.json();
            if (data.success) {
                const items = data.items || data.data?.items || [];
                const stats = data.stats || data.data?.stats || { totalActive: 0, totalPaused: 0, totalClicks: 0 };
                setProducts(items);
                setStats(stats);
            } else {
                showToast(data.message || "Failed to load products", "error");
            }
        } catch (err) {
            showToast("Network error loading products", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchProducts();
        }, 200);
        return () => clearTimeout(timeout);
    }, [search, selectedPlacement, selectedStatus]);

    const handleOpenAdd = () => {
        setEditingProduct(null);
        setFormData(emptyForm());
        setFormError("");
        setIsModalOpen(true);
    };

    const handleOpenEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            title: product.title || "",
            tagline: product.tagline || "",
            description: product.description || "",
            price: product.price ?? "",
            originalPrice: product.originalPrice ?? "",
            badge: product.badge || "Verified Pick",
            affiliateUrl: product.affiliateUrl || "",
            imageUrl: product.image?.url || "",
            placement: product.placement || "all",
            category: product.category || "general",
            priority: product.priority ?? 10,
            status: product.status || "active",
        });
        setFormError("");
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        if (!formData.title.trim()) {
            setFormError("Product title is required");
            return;
        }
        if (!formData.affiliateUrl.trim()) {
            setFormError("Affiliate URL is required");
            return;
        }
        if (formData.price === "" || isNaN(Number(formData.price))) {
            setFormError("A valid price is required");
            return;
        }

        try {
            setFormSubmitting(true);
            const payload = {
                title: formData.title.trim(),
                tagline: formData.tagline.trim(),
                description: formData.description.trim(),
                price: Number(formData.price),
                originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
                badge: formData.badge.trim() || "Verified Pick",
                affiliateUrl: formData.affiliateUrl.trim(),
                image: {
                    url: formData.imageUrl.trim(),
                    alt: formData.title.trim(),
                },
                placement: formData.placement,
                category: formData.category.trim() || "general",
                priority: Number(formData.priority) || 10,
                status: formData.status,
            };

            const url = editingProduct
                ? `/api/admin/products/${editingProduct._id}`
                : `/api/admin/products`;
            const method = editingProduct ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const rawText = await res.text();
            let data = {};
            try {
                data = rawText ? JSON.parse(rawText) : {};
            } catch {
                data = { message: `Server returned ${res.status}: ${rawText.slice(0, 120)}` };
            }

            if (res.ok && data.success) {
                showToast(editingProduct ? "Product updated successfully!" : "Product created successfully!");
                setIsModalOpen(false);
                fetchProducts();
            } else {
                setFormError(data.message || data.error || `Failed to save product (${res.status})`);
            }
        } catch (err) {
            setFormError(err?.message ? `Network error: ${err.message}` : "Network error saving product");
        } finally {
            setFormSubmitting(false);
        }
    };

    const handleToggleStatus = async (product) => {
        const newStatus = product.status === "active" ? "paused" : "active";
        try {
            const res = await fetch(`/api/admin/products/${product._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            const data = await res.json();
            if (data.success) {
                setProducts((prev) =>
                    prev.map((p) => (p._id === product._id ? { ...p, status: newStatus } : p))
                );
                showToast(`Product set to ${newStatus}`);
                // Refresh stats
                fetchProducts();
            }
        } catch {
            showToast("Failed to toggle status", "error");
        }
    };

    const handleDelete = async () => {
        if (!deletingId) return;
        try {
            setIsDeleting(true);
            const res = await fetch(`/api/admin/products/${deletingId}`, { method: "DELETE" });
            const data = await res.json();
            if (data.success) {
                showToast("Product deleted and storage cleaned up!");
                setDeletingId(null);
                fetchProducts();
            } else {
                showToast(data.message || "Failed to delete product", "error");
            }
        } catch {
            showToast("Network error deleting product", "error");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
            {/* Toast Notification */}
            {toast && (
                <div
                    className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2 animate-bounce ${
                        toast.type === "error"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                >
                    <span>{toast.type === "error" ? "⚠️" : "✓"}</span>
                    <span>{toast.message}</span>
                </div>
            )}

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">🛒</span>
                        <h1 className="text-2xl font-bold text-slate-900">Affiliate & Sponsored Products</h1>
                    </div>
                    <p className="text-sm text-slate-500">
                        Curate and monetize high-intent Amazon affiliate products across tools, highway locations, and directory pages.
                    </p>
                </div>
                <button
                    onClick={handleOpenAdd}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-sm font-bold shadow-sm transition"
                >
                    <span>+ Add Product</span>
                </button>
            </div>

            {/* Quick Stats Ribbon */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Active Products
                    </span>
                    <span className="text-2xl font-extrabold text-emerald-600">{stats.totalActive}</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Paused Products
                    </span>
                    <span className="text-2xl font-extrabold text-amber-600">{stats.totalPaused}</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Total Affiliate Clicks
                    </span>
                    <span className="text-2xl font-extrabold text-slate-800">🖱️ {stats.totalClicks}</span>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                {/* Search */}
                <div className="relative flex-1 min-w-[240px]">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search products by title, tagline..."
                        className={`${inputClass} pl-9`}
                    />
                </div>

                {/* Placement Select */}
                <select
                    value={selectedPlacement}
                    onChange={(e) => setSelectedPlacement(e.target.value)}
                    className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 font-medium outline-none"
                >
                    {PLACEMENTS.map((p) => (
                        <option key={p.value} value={p.value}>
                            {p.label}
                        </option>
                    ))}
                </select>

                {/* Status Select */}
                <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 font-medium outline-none"
                >
                    <option value="all">All Status</option>
                    <option value="active">Active Only</option>
                    <option value="paused">Paused Only</option>
                </select>
            </div>

            {/* Products Table / Grid */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-400">Loading sponsored products...</div>
                ) : products.length === 0 ? (
                    <div className="p-12 text-center space-y-3">
                        <div className="text-4xl">🛒</div>
                        <h3 className="text-base font-bold text-slate-700">No products found</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                            Add your first Amazon affiliate product to start monetizing tools and visitor traffic!
                        </p>
                        <button
                            onClick={handleOpenAdd}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-sm"
                        >
                            + Add First Product
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="py-3 px-4">Product</th>
                                    <th className="py-3 px-4">Price</th>
                                    <th className="py-3 px-4">Placement</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Clicks</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {products.map((p) => {
                                    const discount =
                                        p.originalPrice && p.originalPrice > p.price
                                            ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                                            : null;

                                    return (
                                        <tr key={p._id} className="hover:bg-slate-50/60 transition">
                                            {/* Product Info */}
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200/80 overflow-hidden shrink-0 p-1 flex items-center justify-center">
                                                        {p.image?.url ? (
                                                            <img
                                                                src={p.image.url}
                                                                alt={p.title}
                                                                className="max-h-full max-w-full object-contain"
                                                            />
                                                        ) : (
                                                            <span className="text-lg text-slate-400">📦</span>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 max-w-xs sm:max-w-md">
                                                        <div className="flex items-center gap-1.5 mb-0.5">
                                                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                                                                {p.badge || "Verified"}
                                                            </span>
                                                        </div>
                                                        <h4 className="font-bold text-slate-900 truncate">{p.title}</h4>
                                                        {p.tagline && (
                                                            <p className="text-xs text-slate-400 truncate">{p.tagline}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Price */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <div className="font-extrabold text-slate-900">
                                                    ₹{p.price.toLocaleString("en-IN")}
                                                </div>
                                                {p.originalPrice && (
                                                    <div className="text-[11px] text-slate-400">
                                                        <span className="line-through mr-1">
                                                            ₹{p.originalPrice.toLocaleString("en-IN")}
                                                        </span>
                                                        {discount && (
                                                            <span className="font-bold text-emerald-600">
                                                                ({discount}% OFF)
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Placement */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 capitalize">
                                                    {p.placement === "all" ? "Universal" : p.placement}
                                                </span>
                                            </td>

                                            {/* Status Toggle */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <button
                                                    onClick={() => handleToggleStatus(p)}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition shadow-xs ${
                                                        p.status === "active"
                                                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                                            : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-2 h-2 rounded-full ${
                                                            p.status === "active" ? "bg-emerald-500" : "bg-slate-400"
                                                        }`}
                                                    />
                                                    <span className="capitalize">{p.status}</span>
                                                </button>
                                            </td>

                                            {/* Clicks */}
                                            <td className="py-3 px-4 whitespace-nowrap font-bold text-slate-700">
                                                🖱️ {p.clicks || 0}
                                            </td>

                                            {/* Actions */}
                                            <td className="py-3 px-4 whitespace-nowrap text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <a
                                                        href={p.affiliateUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Test Affiliate Link"
                                                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500 text-xs font-bold"
                                                    >
                                                        ↗
                                                    </a>
                                                    <button
                                                        onClick={() => handleOpenEdit(p)}
                                                        className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingId(p._id)}
                                                        className="px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
                    <div className="relative w-full max-w-xl my-8 bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900">
                                {editingProduct ? "Edit Product" : "Add New Affiliate Product"}
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
                            >
                                ✕
                            </button>
                        </div>

                        {formError && (
                            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Product Title */}
                            <div>
                                <label className={labelClass}>Product Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g. Kodak 4x6 Glossy Photo Paper 180 GSM (100 Sheets)"
                                    className={inputClass}
                                />
                            </div>

                            {/* Tagline */}
                            <div>
                                <label className={labelClass}>Tagline / Recommendation Note</label>
                                <input
                                    type="text"
                                    value={formData.tagline}
                                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                                    placeholder="e.g. Best for printing passport photo sheets on all inkjet printers"
                                    className={inputClass}
                                />
                            </div>

                            {/* Price & Original Price */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClass}>Price (₹) *</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="1"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        placeholder="249"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Original Price (₹) (Optional for % OFF)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={formData.originalPrice}
                                        onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                                        placeholder="499"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {/* Placement & Badge */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClass}>Target Placement *</label>
                                    <select
                                        value={formData.placement}
                                        onChange={(e) => setFormData({ ...formData, placement: e.target.value })}
                                        className={inputClass}
                                    >
                                        <option value="all">Universal (All Pages)</option>
                                        <option value="tools">Free Tools (Passport, ID Card, etc.)</option>
                                        <option value="exam">Exam & Recruitment Tools</option>
                                        <option value="travel">Highway & Travel Pages</option>
                                        <option value="directory">Directory & Places</option>
                                        <option value="home">Homepage</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Badge Label</label>
                                    <input
                                        type="text"
                                        value={formData.badge}
                                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                                        placeholder="e.g. Bestseller, 50% OFF, Top Choice"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {/* Amazon Affiliate URL */}
                            <div>
                                <label className={labelClass}>
                                    Amazon Affiliate URL * <span className="font-normal text-slate-400">(with gaavconnect-21 tag)</span>
                                </label>
                                <input
                                    type="url"
                                    required
                                    value={formData.affiliateUrl}
                                    onChange={(e) => setFormData({ ...formData, affiliateUrl: e.target.value })}
                                    placeholder="https://www.amazon.in/dp/B0XXXXXX/?tag=gaavconnect-21"
                                    className={inputClass}
                                />
                            </div>

                            {/* Product Image URL */}
                            <div>
                                <label className={labelClass}>Product Image URL</label>
                                <input
                                    type="url"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                    placeholder="https://m.media-amazon.com/images/I/...jpg or Cloudinary URL"
                                    className={inputClass}
                                />
                                {formData.imageUrl && (
                                    <div className="mt-2 flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-200">
                                        <img
                                            src={formData.imageUrl}
                                            alt="Preview"
                                            className="w-10 h-10 object-contain rounded"
                                            onError={(e) => (e.target.style.display = "none")}
                                        />
                                        <span className="text-xs text-slate-500 truncate">Image preview active</span>
                                    </div>
                                )}
                            </div>

                            {/* Priority & Status */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClass}>Priority Order (Higher = Top)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className={inputClass}
                                    >
                                        <option value="active">Active (Showing Live)</option>
                                        <option value="paused">Paused (Hidden)</option>
                                    </select>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={formSubmitting}
                                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold shadow-sm transition"
                                >
                                    {formSubmitting ? "Saving..." : editingProduct ? "Update Product" : "Publish Product"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deletingId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
                        <div className="flex items-center gap-3 text-red-600">
                            <span className="text-2xl">🗑️</span>
                            <h3 className="text-lg font-bold text-slate-900">Delete Product?</h3>
                        </div>
                        <p className="text-sm text-slate-600">
                            Are you sure you want to permanently delete this product? This will remove the database record and clean up any uploaded storage.
                        </p>
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                onClick={() => setDeletingId(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-bold shadow-sm transition"
                            >
                                {isDeleting ? "Deleting..." : "Delete Permanently"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

