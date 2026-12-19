"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ImageCropModal from "@/components/image-crop-modal";
import {
  buildGoogleMapsEmbedUrl,
  buildPropertyShareText,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_WHATSAPP_NUMBER,
  detectVideoSourceType,
  extractCoordinatesFromInput,
  getYouTubeEmbedUrl,
  MICRO_MARKET_LABELS,
  NEGOTIATION_LABELS,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  slugifyPropertyTitle,
} from "@/lib/properties/helpers";

const inputClass =
  "min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10";
const labelClass = "block text-xs font-bold text-slate-700 mb-1.5";

function emptyForm() {
  return {
    title: "",
    slug: "",
    tagline: "",
    description: "",
    microMarket: "vaitarna",
    propertyType: "lake_touch",
    locationText: "",
    village: "",
    taluka: "Igatpuri",
    district: "Nashik District",
    totalLand: "",
    landForSale: "",
    expectedPrice: "",
    priceNumericLakhs: "",
    negotiationStatus: "open",
    negotiationLabel: "Open to Negotiation",
    specialFeature: "",
    connectivity: "",
    legalStatus: "7/12 Satbara Title Verification Support",
    roadAccess: "",
    waterElectricity: "",
    highlightsText: "",
    googleMapsUrl: "",
    latitude: "",
    longitude: "",
    coverImage: null,
    images: [],
    videos: [],
    contactPhone: DEFAULT_CONTACT_PHONE,
    contactWhatsapp: DEFAULT_WHATSAPP_NUMBER,
    status: "published",
    isFeatured: true,
    priority: 10,
    seoTitle: "",
    seoDescription: "",
  };
}

function propertyToForm(prop) {
  return {
    title: prop.title || "",
    slug: prop.slug || "",
    tagline: prop.tagline || "",
    description: prop.description || "",
    microMarket: prop.microMarket || "vaitarna",
    propertyType: prop.propertyType || "lake_touch",
    locationText: prop.locationText || "",
    village: prop.village || "",
    taluka: prop.taluka || "Igatpuri",
    district: prop.district || "Nashik District",
    totalLand: prop.totalLand || "",
    landForSale: prop.landForSale || "",
    expectedPrice: prop.expectedPrice || "",
    priceNumericLakhs: prop.priceNumericLakhs ?? "",
    negotiationStatus: prop.negotiationStatus || "open",
    negotiationLabel: prop.negotiationLabel || "Open to Negotiation",
    specialFeature: prop.specialFeature || "",
    connectivity: prop.connectivity || "",
    legalStatus: prop.legalStatus || "7/12 Satbara Title Verification Support",
    roadAccess: prop.roadAccess || "",
    waterElectricity: prop.waterElectricity || "",
    highlightsText: Array.isArray(prop.highlights) ? prop.highlights.join("\n") : "",
    googleMapsUrl: prop.googleMapsUrl || "",
    latitude: prop.coordinates?.latitude ?? "",
    longitude: prop.coordinates?.longitude ?? "",
    coverImage: prop.coverImage || null,
    images: Array.isArray(prop.images) ? prop.images : [],
    videos: Array.isArray(prop.videos) ? prop.videos : [],
    contactPhone: prop.contactPhone || DEFAULT_CONTACT_PHONE,
    contactWhatsapp: prop.contactWhatsapp || DEFAULT_WHATSAPP_NUMBER,
    status: prop.status || "published",
    isFeatured: prop.isFeatured ?? true,
    priority: prop.priority ?? 10,
    seoTitle: prop.seo?.title || "",
    seoDescription: prop.seo?.description || "",
  };
}

async function uploadToCloudinary(file, purpose) {
  const sigRes = await fetch("/api/admin/uploads/signature", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purpose }),
  });
  const sigData = await sigRes.json();
  if (!sigRes.ok || !sigData.success) {
    throw new Error(sigData.message || "Could not prepare upload signature.");
  }

  const config = sigData.upload;
  const maxBytes = config.maxFileSizeBytes;
  if (maxBytes && file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`File is too large. Maximum allowed size is ${mb} MB.`);
  }

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", config.apiKey);
  body.append("timestamp", String(config.timestamp));
  body.append("signature", config.signature);
  body.append("folder", config.folder);
  body.append("public_id", config.publicId);
  body.append("upload_preset", config.uploadPreset);

  const uploadRes = await fetch(config.uploadUrl, { method: "POST", body });
  const uploadData = await uploadRes.json();
  if (!uploadRes.ok || !uploadData.secure_url) {
    throw new Error(uploadData?.error?.message || "Upload to Cloudinary failed.");
  }

  return {
    url: uploadData.secure_url,
    publicId: uploadData.public_id,
  };
}

export default function PropertiesClient() {
  const [properties, setProperties] = useState([]);
  const [stats, setStats] = useState({
    totalPublished: 0,
    totalDrafts: 0,
    totalClosed: 0,
    totalViews: 0,
    totalWhatsappClicks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterMarket, setFilterMarket] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [slugLocked, setSlugLocked] = useState(false);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Media Upload & Video Input State
  const [uploading, setUploading] = useState(""); // "", "cover", "gallery", "video"
  const [cropTarget, setCropTarget] = useState(null);
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [newVideoTitle, setNewVideoTitle] = useState("");

  // Delete & Toast
  const [deletingProperty, setDeletingProperty] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filterMarket !== "all") params.set("microMarket", filterMarket);
      if (filterStatus !== "all") params.set("status", filterStatus);

      const res = await fetch(`/api/admin/properties?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setProperties(data.items || []);
        setStats(
          data.stats || {
            totalPublished: 0,
            totalDrafts: 0,
            totalClosed: 0,
            totalViews: 0,
            totalWhatsappClicks: 0,
          }
        );
      } else {
        showToast(data.message || "Failed to load properties", "error");
      }
    } catch {
      showToast("Network error loading properties", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProperties();
    }, 180);
    return () => clearTimeout(timer);
  }, [search, filterMarket, filterStatus]);

  const handleOpenAdd = () => {
    setEditingProperty(null);
    setForm(emptyForm());
    setSlugLocked(false);
    setFormError("");
    setNewVideoUrl("");
    setNewVideoTitle("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prop) => {
    setEditingProperty(prop);
    setForm(propertyToForm(prop));
    setSlugLocked(true);
    setFormError("");
    setNewVideoUrl("");
    setNewVideoTitle("");
    setIsModalOpen(true);
  };

  const handleExtractCoordsFromMaps = () => {
    const coords = extractCoordinatesFromInput(form.googleMapsUrl);
    if (!coords) {
      showToast(
        "Could not detect coordinates in that URL. Open the pin in Google Maps on desktop and copy the full URL containing @lat,lng, or enter Lat/Lng manually.",
        "error"
      );
      return;
    }
    setForm((prev) => ({
      ...prev,
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
    }));
    showToast(`Coordinates detected: ${coords.latitude}, ${coords.longitude}`);
  };

  const handleAddExternalVideo = () => {
    const url = newVideoUrl.trim();
    if (!url) return;
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        showToast("Enter a valid HTTP/HTTPS YouTube or video URL.", "error");
        return;
      }
    } catch {
      showToast("Invalid URL format.", "error");
      return;
    }
    if (form.videos.length >= 10) {
      showToast("Maximum 10 videos per property allowed.", "error");
      return;
    }

    const sourceType = detectVideoSourceType(url);
    setForm((prev) => ({
      ...prev,
      videos: [
        ...prev.videos,
        {
          url,
          publicId: "",
          title: newVideoTitle.trim() || `Property Site Video #${prev.videos.length + 1}`,
          sourceType,
        },
      ],
    }));
    setNewVideoUrl("");
    setNewVideoTitle("");
  };

  const handleUploadVideoFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (form.videos.length >= 10) {
      showToast("Maximum 10 videos per property allowed.", "error");
      return;
    }

    try {
      setUploading("video");
      const uploaded = await uploadToCloudinary(file, "property-video");
      setForm((prev) => ({
        ...prev,
        videos: [
          ...prev.videos,
          {
            url: uploaded.url,
            publicId: uploaded.publicId,
            title: file.name.replace(/\.[^.]+$/, "").slice(0, 120) || "Site Walkthrough Video",
            sourceType: "cloudinary",
          },
        ],
      }));
      showToast("Video uploaded successfully!");
    } catch (err) {
      showToast(err.message || "Video upload failed", "error");
    } finally {
      setUploading("");
    }
  };

  const handleUploadCoverOrGallery = async (file, targetPurpose, galleryIndex = null) => {
    try {
      setUploading(targetPurpose.includes("cover") ? "cover" : "gallery");
      const cloudinaryPurpose = targetPurpose.includes("cover")
        ? "property-cover"
        : "property-gallery";
      const uploaded = await uploadToCloudinary(file, cloudinaryPurpose);
      const imageObj = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        alt: form.title ? `${form.title} - ${form.locationText || "GaavConnect"}` : "Property Photo",
      };

      if (cloudinaryPurpose === "property-cover") {
        setField("coverImage", imageObj);
        showToast("Cover photo uploaded!");
      } else if (typeof galleryIndex === "number") {
        setForm((prev) => ({
          ...prev,
          images: prev.images.map((item, idx) => (idx === galleryIndex ? imageObj : item)),
        }));
        showToast("Gallery photo updated!");
      } else {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, imageObj],
          coverImage: prev.coverImage || imageObj,
        }));
        showToast("Photo added to gallery!");
      }
    } catch (err) {
      showToast(err.message || "Image upload failed", "error");
    } finally {
      setUploading("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.title.trim()) return setFormError("Property title is required.");
    if (!form.locationText.trim()) return setFormError("Location is required.");
    if (!form.landForSale.trim()) return setFormError("Land available for sale is required.");
    if (!form.expectedPrice.trim()) return setFormError("Expected price is required.");

    const latRaw = String(form.latitude ?? "").trim();
    const lngRaw = String(form.longitude ?? "").trim();
    if ((latRaw && !lngRaw) || (!latRaw && lngRaw)) {
      return setFormError("Enter both Latitude and Longitude together, or leave both blank.");
    }

    const latitude = latRaw ? Number(latRaw) : null;
    const longitude = lngRaw ? Number(lngRaw) : null;
    if (
      (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
      (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))
    ) {
      return setFormError("Coordinates are out of range (Lat: -90..90, Lng: -180..180).");
    }

    const highlights = form.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 20);

    const payload = {
      title: form.title.trim(),
      slug: (form.slug.trim() || slugifyPropertyTitle(form.title)).slice(0, 200),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      microMarket: form.microMarket,
      propertyType: form.propertyType,
      locationText: form.locationText.trim(),
      village: form.village.trim(),
      taluka: form.taluka.trim() || "Igatpuri",
      district: form.district.trim() || "Nashik District",
      totalLand: form.totalLand.trim(),
      landForSale: form.landForSale.trim(),
      expectedPrice: form.expectedPrice.trim(),
      priceNumericLakhs:
        form.priceNumericLakhs !== "" && form.priceNumericLakhs !== null
          ? Number(form.priceNumericLakhs)
          : null,
      negotiationStatus: form.negotiationStatus,
      negotiationLabel:
        form.negotiationLabel.trim() || NEGOTIATION_LABELS[form.negotiationStatus],
      specialFeature: form.specialFeature.trim(),
      connectivity: form.connectivity.trim(),
      legalStatus: form.legalStatus.trim(),
      roadAccess: form.roadAccess.trim(),
      waterElectricity: form.waterElectricity.trim(),
      highlights,
      googleMapsUrl: form.googleMapsUrl.trim(),
      coordinates: { latitude, longitude },
      coverImage: form.coverImage
        ? {
            url: form.coverImage.url || "",
            publicId: form.coverImage.publicId || "",
            alt: form.coverImage.alt || "",
          }
        : null,
      images: (Array.isArray(form.images) ? form.images : []).map((img) => ({
        url: img?.url || "",
        publicId: img?.publicId || "",
        alt: img?.alt || "",
      })),
      videos: (Array.isArray(form.videos) ? form.videos : []).map((vid) => ({
        url: vid?.url || "",
        publicId: vid?.publicId || "",
        title: vid?.title || "",
        ...(vid?.sourceType ? { sourceType: vid.sourceType } : {}),
      })),
      contactPhone: form.contactPhone.trim() || DEFAULT_CONTACT_PHONE,
      contactWhatsapp: form.contactWhatsapp.trim() || DEFAULT_WHATSAPP_NUMBER,
      status: form.status,
      isFeatured: Boolean(form.isFeatured),
      priority: Number(form.priority) || 0,
      seo: {
        title: form.seoTitle.trim(),
        description: form.seoDescription.trim(),
        noIndex: false,
      },
    };

    try {
      setFormSaving(true);
      const url = editingProperty
        ? `/api/admin/properties/${editingProperty._id}`
        : "/api/admin/properties";
      const method = editingProperty ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        showToast(editingProperty ? "Property updated!" : "Property published!");
        setIsModalOpen(false);
        fetchProperties();
      } else {
        setFormError(data.message || "Failed to save property.");
      }
    } catch {
      setFormError("Network error while saving property.");
    } finally {
      setFormSaving(false);
    }
  };

  const handleQuickStatusChange = async (prop, nextStatus) => {
    try {
      const res = await fetch(`/api/admin/properties/${prop._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Status updated to ${PROPERTY_STATUS_LABELS[nextStatus]}`);
        fetchProperties();
      } else {
        showToast(data.message || "Failed to update status", "error");
      }
    } catch {
      showToast("Network error updating status", "error");
    }
  };

  const handleCopyShareMessage = async (prop) => {
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "https://www.gaavconnect.in";
      const text = buildPropertyShareText(prop, origin);
      await navigator.clipboard.writeText(text);
      showToast("WhatsApp share brochure copied to clipboard!");
    } catch {
      showToast("Could not copy automatically.", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProperty) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/admin/properties/${deletingProperty._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        showToast("Property and its Cloudinary media removed.");
        setDeletingProperty(null);
        fetchProperties();
      } else {
        showToast(data.message || "Delete failed", "error");
      }
    } catch {
      showToast("Network error deleting property", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const modalMapPreviewUrl = buildGoogleMapsEmbedUrl({
    googleMapsUrl: form.googleMapsUrl,
    coordinates: {
      latitude: form.latitude !== "" ? Number(form.latitude) : null,
      longitude: form.longitude !== "" ? Number(form.longitude) : null,
    },
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] max-w-md px-4 py-3 rounded-xl shadow-xl border text-sm font-semibold flex items-center gap-2 ${
            toast.type === "error"
              ? "bg-red-50 text-red-700 border-red-200"
              : "bg-emerald-50 text-emerald-800 border-emerald-200"
          }`}
        >
          <span>{toast.type === "error" ? "⚠️" : "✓"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">🏞️</span>
            <h1 className="text-2xl font-bold text-slate-900">Real Estate &amp; Land Listings</h1>
          </div>
          <p className="text-sm text-slate-500">
            Manage verified plots, farmhouse lands &amp; dam-front parcels shown on{" "}
            <Link
              href="/categories/real-estate-property"
              target="_blank"
              className="text-emerald-700 font-semibold hover:underline"
            >
              /categories/real-estate-property ↗
            </Link>
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white text-sm font-bold shadow-sm transition"
        >
          <span>+ Add Land / Property</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
            Available Live
          </span>
          <span className="text-2xl font-extrabold text-emerald-700">{stats.totalPublished}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
            Drafts
          </span>
          <span className="text-2xl font-extrabold text-amber-600">{stats.totalDrafts}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
            Offer / Sold
          </span>
          <span className="text-2xl font-extrabold text-slate-700">{stats.totalClosed}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
            Property Views
          </span>
          <span className="text-2xl font-extrabold text-slate-900">{stats.totalViews}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
            WhatsApp Leads
          </span>
          <span className="text-2xl font-extrabold text-emerald-600">
            {stats.totalWhatsappClicks}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, village, Vaitarna, price..."
          className={`${inputClass} flex-1`}
        />
        <select
          value={filterMarket}
          onChange={(e) => setFilterMarket(e.target.value)}
          className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 font-medium outline-none"
        >
          <option value="all">All Micro-Markets</option>
          {Object.entries(MICRO_MARKET_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 font-medium outline-none"
        >
          <option value="all">All Statuses</option>
          {Object.entries(PROPERTY_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* Property List */}
      {loading ? (
        <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-sm">
          Loading real estate listings...
        </div>
      ) : properties.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <p className="text-lg font-bold text-slate-800">No properties found yet</p>
          <p className="text-sm text-slate-500">
            Add your first land parcel with photos, videos, price, and Google Maps link.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800"
          >
            + Add First Property
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {properties.map((prop) => (
            <div
              key={prop._id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row gap-5 items-start"
            >
              {/* Thumbnail */}
              <div className="w-full lg:w-56 aspect-[16/10] rounded-xl overflow-hidden bg-[#eef3eb] flex-shrink-0 relative border border-slate-200">
                {prop.coverImage?.url ? (
                  <>
                    <div
                      aria-hidden="true"
                      className="absolute -inset-4 bg-cover bg-center blur-xl scale-115 opacity-70 saturate-125 pointer-events-none"
                      style={{ backgroundImage: `url("${prop.coverImage.url}")` }}
                    />
                    <img
                      src={prop.coverImage.url}
                      alt={prop.coverImage.alt || prop.title}
                      className="relative z-10 w-full h-full object-contain object-center"
                      style={{ width: "100%", height: "100%" }}
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-emerald-100 px-3 text-center bg-gradient-to-br from-[#1c3d2e] to-[#2e5a44]">
                    <span className="text-2xl mb-1">🏞️</span>
                    <span className="text-xs font-bold">{prop.landForSale}</span>
                    <span className="text-[11px] text-emerald-200/80">No photo uploaded yet</span>
                  </div>
                )}
                {prop.isFeatured && (
                  <span className="absolute top-2 left-2 z-20 bg-[#d8ed91] text-[#1c3d2e] text-[10px] font-black uppercase px-2 py-0.5 rounded-md">
                    Featured
                  </span>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0 space-y-2 w-full">
                <div className="flex flex-wrap items-center gap-2 justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {MICRO_MARKET_LABELS[prop.microMarket] || prop.microMarket}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {PROPERTY_TYPE_LABELS[prop.propertyType] || prop.propertyType}
                    </span>
                  </div>

                  <select
                    value={prop.status}
                    onChange={(e) => handleQuickStatusChange(prop, e.target.value)}
                    className={`text-xs font-bold px-3 py-1 rounded-full border outline-none ${
                      prop.status === "published"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : prop.status === "draft"
                        ? "bg-amber-50 text-amber-800 border-amber-300"
                        : "bg-rose-50 text-rose-800 border-rose-300"
                    }`}
                  >
                    {Object.entries(PROPERTY_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <h2 className="text-lg font-extrabold text-slate-900">{prop.title}</h2>
                <p className="text-xs text-slate-600">
                  📍 <strong>{prop.locationText}</strong>
                  {prop.connectivity ? ` • 🛣️ ${prop.connectivity}` : ""}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Available / Total</span>
                    <span className="font-bold text-slate-900">
                      {prop.landForSale} {prop.totalLand ? `/ ${prop.totalLand}` : ""}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Expected Price</span>
                    <span className="font-bold text-emerald-700">{prop.expectedPrice}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Media</span>
                    <span className="font-bold text-slate-800">
                      📸 {(prop.images?.length || 0) + (prop.coverImage?.url ? 1 : 0)} • 🎥{" "}
                      {prop.videos?.length || 0}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Engagement</span>
                    <span className="font-bold text-slate-800">
                      👁️ {prop.views || 0} • 💬 {prop.whatsappClicks || 0}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(prop)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                  >
                    Edit / Add Photos &amp; Videos
                  </button>
                  <Link
                    href={`/properties/${prop.slug}`}
                    target="_blank"
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50"
                  >
                    View Live Page ↗
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleCopyShareMessage(prop)}
                    className="px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-bold hover:bg-emerald-100"
                  >
                    Copy WhatsApp Brochure
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingProperty(prop)}
                    className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 ml-auto"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden my-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {editingProperty ? "Edit Real Estate Listing" : "Add New Land / Property"}
                </h2>
                <p className="text-xs text-slate-500">
                  Complete details, upload photos/videos, and attach Google Maps pin or coordinates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
                  ⚠️ {formError}
                </div>
              )}

              {/* Section 1: Basic Info & Pricing */}
              <div className="space-y-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                  1. Basic Land Info &amp; Pricing
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Property Title *</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          title,
                          slug: slugLocked ? prev.slug : slugifyPropertyTitle(title),
                        }));
                      }}
                      placeholder="e.g. Land for Sale – Vaitarna (4 Acres Dam-Front View)"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>URL Slug *</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => {
                          setSlugLocked(true);
                          setField("slug", e.target.value);
                        }}
                        placeholder="land-for-sale-vaitarna"
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setSlugLocked(false);
                          setField("slug", slugifyPropertyTitle(form.title));
                        }}
                        className="px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                      >
                        Auto
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Special Feature / Tagline</label>
                    <input
                      type="text"
                      value={form.specialFeature}
                      onChange={(e) => setField("specialFeature", e.target.value)}
                      placeholder="e.g. Beautiful Dam-Front View"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Micro-Market Belt *</label>
                    <select
                      value={form.microMarket}
                      onChange={(e) => setField("microMarket", e.target.value)}
                      className={inputClass}
                    >
                      {Object.entries(MICRO_MARKET_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Property Category *</label>
                    <select
                      value={form.propertyType}
                      onChange={(e) => setField("propertyType", e.target.value)}
                      className={inputClass}
                    >
                      {Object.entries(PROPERTY_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Location Display *</label>
                    <input
                      type="text"
                      required
                      value={form.locationText}
                      onChange={(e) => setField("locationText", e.target.value)}
                      placeholder="e.g. Vaitarna, Nashik District"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Connectivity</label>
                    <input
                      type="text"
                      value={form.connectivity}
                      onChange={(e) => setField("connectivity", e.target.value)}
                      placeholder="e.g. Approximately 17 km from Ghoti Highway"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Total Land Holding</label>
                    <input
                      type="text"
                      value={form.totalLand}
                      onChange={(e) => setField("totalLand", e.target.value)}
                      placeholder="e.g. 12 Acres"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Land Available for Sale *</label>
                    <input
                      type="text"
                      required
                      value={form.landForSale}
                      onChange={(e) => setField("landForSale", e.target.value)}
                      placeholder="e.g. 4 Acres"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Expected Price *</label>
                    <input
                      type="text"
                      required
                      value={form.expectedPrice}
                      onChange={(e) => setField("expectedPrice", e.target.value)}
                      placeholder="e.g. ₹45 Lakh per Acre"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Negotiation Status</label>
                    <select
                      value={form.negotiationStatus}
                      onChange={(e) => {
                        const mode = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          negotiationStatus: mode,
                          negotiationLabel: NEGOTIATION_LABELS[mode] || prev.negotiationLabel,
                        }));
                      }}
                      className={inputClass}
                    >
                      {Object.entries(NEGOTIATION_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Description & Verification */}
              <div className="space-y-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                  2. Full Description &amp; 7/12 Verification Notes
                </h3>

                <div>
                  <label className={labelClass}>Detailed Property Description</label>
                  <textarea
                    rows={5}
                    value={form.description}
                    onChange={(e) => setField("description", e.target.value)}
                    placeholder="Write detailed description about the view, slope/flatness, soil, resort potential, neighborhood, 7/12 title clarity..."
                    className={`${inputClass} py-3`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Key Highlights (One per line)</label>
                    <textarea
                      rows={4}
                      value={form.highlightsText}
                      onChange={(e) => setField("highlightsText", e.target.value)}
                      placeholder={"Beautiful Dam-Front View\n4 Acres available out of 12 Acres\n17 km from Ghoti Highway"}
                      className={`${inputClass} py-3`}
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className={labelClass}>Legal / 7/12 Status</label>
                      <input
                        type="text"
                        value={form.legalStatus}
                        onChange={(e) => setField("legalStatus", e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Road Access</label>
                      <input
                        type="text"
                        value={form.roadAccess}
                        onChange={(e) => setField("roadAccess", e.target.value)}
                        placeholder="e.g. Motorable road access up to plot"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Water &amp; Electricity</label>
                      <input
                        type="text"
                        value={form.waterElectricity}
                        onChange={(e) => setField("waterElectricity", e.target.value)}
                        placeholder="e.g. Dam water proximity & MSEB pole nearby"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Google Maps & Coordinates */}
              <div className="space-y-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                  3. Google Maps Location &amp; GPS Coordinates
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-8">
                    <label className={labelClass}>
                      Google Maps Link (Paste maps.app.goo.gl or full google.com/maps URL)
                    </label>
                    <input
                      type="url"
                      value={form.googleMapsUrl}
                      onChange={(e) => setField("googleMapsUrl", e.target.value)}
                      placeholder="https://www.google.com/maps/@19.7123,73.5123,15z"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <button
                      type="button"
                      onClick={handleExtractCoordsFromMaps}
                      className="min-h-10 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      Auto-Extract Coordinates
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Latitude (e.g. 19.72145)</label>
                    <input
                      type="text"
                      value={form.latitude}
                      onChange={(e) => setField("latitude", e.target.value)}
                      placeholder="e.g. 19.72145"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Longitude (e.g. 73.51420)</label>
                    <input
                      type="text"
                      value={form.longitude}
                      onChange={(e) => setField("longitude", e.target.value)}
                      placeholder="e.g. 73.51420"
                      className={inputClass}
                    />
                  </div>
                </div>

                {modalMapPreviewUrl && (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 h-48 bg-slate-100">
                    <iframe
                      title="Property Google Map Preview"
                      src={modalMapPreviewUrl}
                      className="w-full h-full border-0"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>

              {/* Section 4: Photos Gallery */}
              <div className="space-y-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                  4. Property Photos (Cover &amp; Gallery)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Cover Photo */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                    <label className={labelClass}>Main Cover Photo (Original Aspect Ratio — No Auto Crop)</label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      disabled={Boolean(uploading)}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        await handleUploadCoverOrGallery(file, "property-cover");
                      }}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-700 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
                    />
                    {form.coverImage?.url && (
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 aspect-[16/10] bg-[#eef3eb]">
                        <div
                          aria-hidden="true"
                          className="absolute -inset-4 bg-cover bg-center blur-xl scale-115 opacity-70 saturate-125 pointer-events-none"
                          style={{ backgroundImage: `url("${form.coverImage.url}")` }}
                        />
                        <img
                          src={form.coverImage.url}
                          alt={form.coverImage.alt || "Cover"}
                          className="relative z-10 w-full h-full object-contain object-center"
                          style={{ width: "100%", height: "100%" }}
                        />
                        <div className="absolute top-2 right-2 z-20 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCropTarget({
                                imageUrl: form.coverImage.url,
                                purpose: "property-cover",
                                aspect: "16:9",
                                title: "Crop Property Cover Photo",
                                subtitle: "Optional: zoom/frame this cover photo",
                              })
                            }
                            className="bg-slate-900/90 text-white px-2 py-0.5 rounded-lg text-xs font-bold shadow"
                          >
                            ✂ Crop
                          </button>
                          <button
                            type="button"
                            onClick={() => setField("coverImage", null)}
                            className="bg-white/95 text-rose-700 px-2 py-0.5 rounded-lg text-xs font-bold shadow"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Gallery Photo Upload */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                    <label className={labelClass}>
                      Gallery Photos ({form.images.length}/20 — Multi-Select Supported)
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      disabled={Boolean(uploading) || form.images.length >= 20}
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        e.target.value = "";
                        if (!files.length) return;
                        const remaining = 20 - form.images.length;
                        for (const file of files.slice(0, remaining)) {
                          await handleUploadCoverOrGallery(file, "property-gallery");
                        }
                      }}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
                    />
                    <p className="text-[11px] text-slate-500">
                      {uploading === "cover" || uploading === "gallery"
                        ? "Uploading photo to Cloudinary..."
                        : "Uploads full original photo cleanly (JPG, PNG, WebP up to 5 MB each)."}
                    </p>
                  </div>
                </div>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {form.images.map((img, idx) => (
                      <div
                        key={img.publicId || `${img.url}-${idx}`}
                        className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-xs"
                      >
                        <div className="relative h-28 bg-[#eef3eb] overflow-hidden">
                          <div
                            aria-hidden="true"
                            className="absolute -inset-3 bg-cover bg-center blur-lg scale-115 opacity-70 saturate-125 pointer-events-none"
                            style={{ backgroundImage: `url("${img.url}")` }}
                          />
                          <img
                            src={img.url}
                            alt={img.alt || ""}
                            className="relative z-10 w-full h-full object-contain object-center"
                            style={{ width: "100%", height: "100%" }}
                          />
                          <div className="absolute top-1.5 right-1.5 z-20 flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setCropTarget({
                                  imageUrl: img.url,
                                  purpose: "property-gallery-recrop",
                                  galleryIndex: idx,
                                  aspect: "16:9",
                                  title: "Crop Gallery Photo",
                                  subtitle: "Optional: zoom/frame this gallery photo",
                                })
                              }
                              className="bg-slate-900/90 text-white px-1.5 py-0.5 rounded text-[10px] font-bold shadow"
                            >
                              ✂
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setField(
                                  "images",
                                  form.images.filter((_, i) => i !== idx)
                                )
                              }
                              className="bg-white/95 text-rose-700 px-1.5 py-0.5 rounded text-[11px] font-bold shadow"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                        <div className="p-2 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => setField("coverImage", img)}
                            className="text-[11px] font-bold text-emerald-700 hover:underline"
                          >
                            Set as Cover
                          </button>
                          <span className="text-[10px] text-slate-400">#{idx + 1}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 5: Videos */}
              <div className="space-y-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                  5. Property Videos (Upload MP4/MOV or Paste YouTube Link)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Option A: Direct Upload */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                    <label className={labelClass}>Option A: Upload Video File (MP4/MOV/WebM)</label>
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm"
                      disabled={Boolean(uploading) || form.videos.length >= 10}
                      onChange={handleUploadVideoFile}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-700 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
                    />
                    <p className="text-[11px] text-slate-500">
                      {uploading === "video"
                        ? "Uploading video to Cloudinary... please wait."
                        : "Direct site walkthrough / drone video upload (max 80 MB)."}
                    </p>
                  </div>

                  {/* Option B: YouTube / External Link */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                    <label className={labelClass}>
                      Option B: Paste YouTube / Shorts Video Link
                    </label>
                    <input
                      type="text"
                      value={newVideoTitle}
                      onChange={(e) => setNewVideoTitle(e.target.value)}
                      placeholder="Video title (e.g. Vaitarna Dam-Front Drone View)"
                      className={inputClass}
                    />
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newVideoUrl}
                        onChange={(e) => setNewVideoUrl(e.target.value)}
                        placeholder="https://youtu.be/... or https://youtube.com/shorts/..."
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={handleAddExternalVideo}
                        className="px-4 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 whitespace-nowrap"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>

                {form.videos.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {form.videos.map((vid, idx) => {
                      const ytEmbed = getYouTubeEmbedUrl(vid.url);
                      return (
                        <div
                          key={`${vid.url}-${idx}`}
                          className="rounded-xl border border-slate-200 overflow-hidden bg-white p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800 truncate">
                              🎥 {vid.title || `Video #${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setField(
                                  "videos",
                                  form.videos.filter((_, i) => i !== idx)
                                )
                              }
                              className="text-xs font-bold text-rose-700 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                          {ytEmbed ? (
                            <iframe
                              src={ytEmbed}
                              title={vid.title || "Property Video"}
                              className="w-full h-40 rounded-lg border-0"
                              allowFullScreen
                            />
                          ) : (
                            <video
                              src={vid.url}
                              controls
                              preload="metadata"
                              className="w-full h-40 rounded-lg bg-black object-cover"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Section 6: Contact, Featured & Status */}
              <div className="space-y-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                  6. Contact Details &amp; Publishing Status
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className={labelClass}>Call Phone</label>
                    <input
                      type="text"
                      value={form.contactPhone}
                      onChange={(e) => setField("contactPhone", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>WhatsApp Number (91...)</label>
                    <input
                      type="text"
                      value={form.contactWhatsapp}
                      onChange={(e) => setField("contactWhatsapp", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Listing Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setField("status", e.target.value)}
                      className={inputClass}
                    >
                      {Object.entries(PROPERTY_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Sort Priority</label>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={form.priority}
                      onChange={(e) => setField("priority", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isFeatured)}
                    onChange={(e) => setField("isFeatured", e.target.checked)}
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span>Feature at the top of Real Estate &amp; Land Showcase</span>
                </label>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={formSaving || Boolean(uploading)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSaving || Boolean(uploading)}
                  className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-sm disabled:opacity-50"
                >
                  {formSaving
                    ? "Saving..."
                    : editingProperty
                    ? "Save Changes"
                    : "Publish Property"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Optional Crop Modal */}
      {cropTarget && (
        <ImageCropModal
          file={cropTarget.file}
          imageUrl={cropTarget.imageUrl}
          aspectRatio={cropTarget.aspect}
          title={cropTarget.title}
          subtitle={cropTarget.subtitle}
          onCropComplete={async (croppedFile) => {
            const purpose = cropTarget.purpose;
            const galleryIndex = cropTarget.galleryIndex ?? null;
            setCropTarget(null);
            await handleUploadCoverOrGallery(croppedFile, purpose, galleryIndex);
          }}
          onClose={() => setCropTarget(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingProperty && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Delete Property Listing?</h3>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete <strong>{deletingProperty.title}</strong>? Uploaded
              photos and videos for this listing will also be cleaned up from Cloudinary.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProperty(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
