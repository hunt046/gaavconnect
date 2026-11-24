"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import OpeningHoursPicker, { formatWeeklySummary } from "@/components/opening-hours-picker";
import ImageCropModal from "@/components/image-crop-modal";

const BUSINESS_TYPES = [
  ["business", "General Local Business"],
  ["restaurant", "Restaurant, Dhaba & Eatery"],
  ["hotel", "Hotel, Resort & Farmstay"],
  ["retail", "Shop, Retail & Kirana"],
  ["healthcare", "Healthcare, Clinic & Medical Store"],
  ["professional_service", "Garage, Repair & Professional Service"],
  ["tourism", "Tourism, Camping & Experiences"],
  ["attraction", "Local Attraction & Place of Interest"],
  ["guide", "Local Guide & Assistance"],
  ["event_venue", "Banquet Hall & Event Venue"],
  ["other", "Other Local Service"],
];

const PRICE_RANGES = [
  ["not_applicable", "Not Applicable / General"],
  ["budget", "Budget friendly (₹)"],
  ["moderate", "Moderate (₹₹)"],
  ["premium", "Premium (₹₹₹)"],
  ["luxury", "Luxury (₹₹₹₹)"],
];

const COMMON_AMENITIES = [
  "Car & Bike Parking",
  "Free Wi-Fi",
  "Air Conditioned (AC)",
  "Family Dining Seating",
  "UPI / Digital Payments (GPay/PhonePe)",
  "Card Payment Accepted",
  "Pure Veg Options",
  "Parcel / Takeaway Available",
  "Restrooms / Washroom",
];

const COMMON_PAYMENTS = [
  "UPI / Digital Payments (GPay/PhonePe)",
  "Cash",
  "Credit / Debit Cards",
  "Net Banking",
];

const COMMON_LANGUAGES = [
  "Marathi",
  "Hindi",
  "English",
  "Gujarati",
];

const initial = {
  businessName: "",
  tagline: "",
  businessType: "restaurant",
  category: "",
  categoryName: "",
  location: "",
  locationName: "",
  line1: "",
  line2: "",
  area: "",
  taluka: "",
  district: "Nashik",
  state: "Maharashtra",
  postalCode: "",
  contactName: "",
  phone: "",
  alternatePhone: "",
  whatsapp: "",
  sameAsPhone: true,
  preferredMethod: "any",
  email: "",
  website: "",
  instagram: "",
  facebook: "",
  establishedYear: "",
  priceRange: "not_applicable",
  openingHours: "",
  openingHoursWeekly: {
    monday: [{ open: "09:00", close: "21:00" }],
    tuesday: [{ open: "09:00", close: "21:00" }],
    wednesday: [{ open: "09:00", close: "21:00" }],
    thursday: [{ open: "09:00", close: "21:00" }],
    friday: [{ open: "09:00", close: "21:00" }],
    saturday: [{ open: "09:00", close: "21:00" }],
    sunday: [],
  },
  openingHoursNotes: "",
  coverImageUrl: "",
  logoUrl: "",
  description: "",
  services: "",
  serviceAreas: "",
  amenities: [],
  paymentMethods: ["UPI / Digital Payments (GPay/PhonePe)", "Cash"],
  languages: ["Marathi", "Hindi"],
  message: "",
};

export default function BusinessSubmissionForm() {
  const [form, setForm] = useState(initial);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [cropTarget, setCropTarget] = useState(null);

  useEffect(() => {
    let active = true;
    async function fetchTaxonomies() {
      try {
        const [catRes, locRes] = await Promise.all([
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/locations", { cache: "no-store" }),
        ]);
        const [catData, locData] = await Promise.all([
          catRes.json().catch(() => ({})),
          locRes.json().catch(() => ({})),
        ]);
        if (active) {
          const cats = catData.items || catData.categories || (Array.isArray(catData) ? catData : []);
          const locs = locData.items || locData.locations || (Array.isArray(locData) ? locData : []);
          setCategories(cats);
          setLocations(locs);
        }
      } catch {
        // Fallback gracefully
      } finally {
        if (active) setLoadingOptions(false);
      }
    }
    fetchTaxonomies();
    return () => {
      active = false;
    };
  }, []);

  function update(e) {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setForm((prev) => {
        const next = { ...prev, [name]: checked };
        if (name === "sameAsPhone" && checked) {
          next.whatsapp = prev.phone;
        }
        return next;
      });
      return;
    }

    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "phone" && prev.sameAsPhone) {
        next.whatsapp = value;
      }
      if (name === "category") {
        const found = categories.find((c) => c._id === value);
        next.categoryName = found ? found.name : "";
      }
      if (name === "location") {
        const found = locations.find((l) => l._id === value);
        next.locationName = found ? found.name : "";
        if (found) {
          if (!prev.taluka && (found.address?.taluka || found.taluka)) {
            next.taluka = found.address?.taluka || found.taluka || "";
          }
          if (!prev.district && (found.address?.district || found.district)) {
            next.district = found.address?.district || found.district || "Nashik";
          }
          if (!prev.postalCode && (found.address?.postalCode || found.postalCode)) {
            next.postalCode = found.address?.postalCode || found.postalCode || "";
          }
        }
      }
      return next;
    });
  }

  function toggleAmenity(amenity) {
    setForm((prev) => {
      const current = prev.amenities || [];
      const next = current.includes(amenity)
        ? current.filter((a) => a !== amenity)
        : [...current, amenity];
      return { ...prev, amenities: next };
    });
  }

  function togglePayment(pm) {
    setForm((prev) => {
      const current = prev.paymentMethods || [];
      const next = current.includes(pm)
        ? current.filter((p) => p !== pm)
        : [...current, pm];
      return { ...prev, paymentMethods: next };
    });
  }

  function toggleLanguage(lang) {
    setForm((prev) => {
      const current = prev.languages || [];
      const next = current.includes(lang)
        ? current.filter((l) => l !== lang)
        : [...current, lang];
      return { ...prev, languages: next };
    });
  }

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      setPhotoError("Choose a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError("Photo must be 10 MB or smaller.");
      return;
    }

    setPhotoError("");
    setCropTarget({
      file,
      purpose: "photo",
      aspect: "16:9",
      title: "Crop Storefront / Banner Photo",
      subtitle: "Drag and zoom to frame your business photo perfectly (16:9 Banner)",
    });
    e.target.value = "";
  }

  function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      setLogoError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setLogoError("Logo file must be 10 MB or smaller.");
      return;
    }

    setLogoError("");
    setCropTarget({
      file,
      purpose: "logo",
      aspect: "1:1",
      title: "Crop Business Logo",
      subtitle: "Position your logo in the square frame (1:1 Square)",
    });
    e.target.value = "";
  }

  async function uploadCroppedFile(croppedFile, purpose) {
    if (purpose === "photo") {
      setUploadingPhoto(true);
      setPhotoError("");
    } else {
      setUploadingLogo(true);
      setLogoError("");
    }

    try {
      const endpointPurpose = purpose === "photo" ? "submission-cover" : "submission-logo";
      const sigRes = await fetch(`/api/business-submissions/upload-signature?purpose=${endpointPurpose}`, {
        method: "POST",
      });
      const sigData = await sigRes.json();
      if (!sigRes.ok || !sigData.success) {
        throw new Error(sigData.message || "Could not prepare image upload.");
      }

      const config = sigData.upload;
      const body = new FormData();
      body.append("file", croppedFile);
      body.append("api_key", config.apiKey);
      body.append("timestamp", String(config.timestamp));
      body.append("signature", config.signature);
      body.append("folder", config.folder);
      body.append("public_id", config.publicId);
      body.append("upload_preset", config.uploadPreset);

      const upRes = await fetch(config.uploadUrl, {
        method: "POST",
        body,
      });
      const upData = await upRes.json();
      if (!upRes.ok || !upData.secure_url) {
        throw new Error(upData.error?.message || "Cloudinary image upload failed.");
      }

      if (purpose === "photo") {
        setForm((prev) => ({ ...prev, coverImageUrl: upData.secure_url }));
      } else {
        setForm((prev) => ({ ...prev, logoUrl: upData.secure_url }));
      }
    } catch (err) {
      if (purpose === "photo") {
        setPhotoError(err.message || "Upload failed. You can also paste an image URL directly.");
      } else {
        setLogoError(err.message || "Upload failed. You can also paste an image URL directly.");
      }
    } finally {
      if (purpose === "photo") {
        setUploadingPhoto(false);
      } else {
        setUploadingLogo(false);
      }
    }
  }

  async function submit(e) {
    e.preventDefault();
    setStatus("sending");
    setError("");

    const servicesList = form.services
      ? form.services
          .split(/[,;\n]+/)
          .map((s) => s.trim().slice(0, 120))
          .filter(Boolean)
          .slice(0, 50)
      : [];

    const finalDescription = (form.description || form.message || "").trim();

    const formattedAddress = [
      form.line1.trim(),
      form.line2.trim(),
      form.area.trim(),
      form.taluka.trim() ? `${form.taluka.trim()} Taluka` : null,
      form.locationName,
      form.district.trim(),
      form.postalCode.trim() ? `PIN ${form.postalCode.trim()}` : null,
    ].filter(Boolean).join(", ");

    const payload = {
      businessName: form.businessName.trim(),
      contactName: form.contactName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      alternatePhone: (form.alternatePhone || "").trim(),
      whatsapp: (form.sameAsPhone ? form.phone : form.whatsapp || "").trim(),
      preferredMethod: form.preferredMethod || "any",
      businessType: form.businessType,
      tagline: form.tagline.trim(),
      category: form.category || null,
      categoryName: form.categoryName || "",
      location: form.location || null,
      locationName: form.locationName || form.area || "",
      address: {
        line1: form.line1.trim(),
        line2: form.line2.trim(),
        area: form.area.trim(),
        city: form.locationName || form.area.trim(),
        taluka: form.taluka.trim(),
        district: form.district.trim() || "Nashik",
        state: form.state.trim() || "Maharashtra",
        country: "India",
        postalCode: form.postalCode.trim(),
        formatted: formattedAddress,
      },
      services: servicesList,
      serviceAreas: form.serviceAreas
        ? form.serviceAreas
            .split(/[,;\n]+/)
            .map((s) => s.trim().slice(0, 120))
            .filter(Boolean)
            .slice(0, 50)
        : [],
      amenities: form.amenities,
      website: form.website.trim(),
      instagram: form.instagram.trim(),
      facebook: (form.facebook || "").trim(),
      logoUrl: form.logoUrl.trim(),
      coverImageUrl: form.coverImageUrl.trim(),
      establishedYear: form.establishedYear ? Number(form.establishedYear) : null,
      priceRange: form.priceRange,
      openingHours: formatWeeklySummary(form.openingHoursWeekly),
      openingHoursWeekly: form.openingHoursWeekly,
      openingHoursNotes: (form.openingHoursNotes || "").trim(),
      paymentMethods: form.paymentMethods || [],
      languages: form.languages || [],
      description: finalDescription,
      message: form.message.trim() || finalDescription,
    };

    try {
      const response = await fetch("/api/business-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        const errorDetail = Array.isArray(result.details) && result.details.length > 0
          ? result.details.map((d) => d.message || `${d.path?.join(".")}: invalid`).join("; ")
          : "";
        throw new Error(errorDetail || result.message || "We couldn't submit your listing. Please verify your details.");
      }
      setStatus("success");
      setForm(initial);
      window.scrollTo({ top: 120, behavior: "smooth" });
    } catch (err) {
      setStatus("error");
      setError(err.message || "Please check your details and try again.");
    }
  }

  return (
    <main className="directory-page">
      <PublicNavbar activePath="/add-business" />

      <section className="submission-layout">
        {/* Top Banner: Brand Story & Trust Signals */}
        <div className="submission-intro">
          <span className="eyebrow">YOUR BUSINESS BELONGS HERE</span>
          <h1>
            Let the right people <em>find you.</em>
          </h1>
          <p>
            Connect directly with travelers, local families, and daily customers across Ghoti, Igatpuri, Nashik City,
            Trimbakeshwar, Sinnar and Maharashtra rural townships.
          </p>

          <div className="submission-benefits-row">
            <div className="submission-benefit-pill">
              <span>✦</span>
              <strong>High Intent Local Discovery</strong>
            </div>
            <div className="submission-benefit-pill">
              <span>⌖</span>
              <strong>Verified Town & Highway Presence</strong>
            </div>
            <div className="submission-benefit-pill">
              <span>✓</span>
              <strong>Zero Listing Fees — 100% Free</strong>
            </div>
          </div>
        </div>

        {/* Real Estate / Land Seller Spotlight Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #1c3d2e 0%, #224b37 100%)",
            borderRadius: "16px",
            padding: "20px 24px",
            marginBottom: "28px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
            color: "#ffffff",
            border: "1.5px solid rgba(216, 237, 145, 0.35)",
            boxShadow: "0 4px 16px rgba(28, 61, 46, 0.12)",
          }}
        >
          <div style={{ flex: "1 1 320px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                background: "rgba(216, 237, 145, 0.15)",
                border: "1px solid rgba(216, 237, 145, 0.3)",
                borderRadius: "999px",
                padding: "2px 10px",
                fontSize: "11px",
                fontWeight: 800,
                color: "#d8ed91",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginBottom: "6px",
              }}
            >
              <span>🏡 LAND &amp; PROPERTY OWNERS</span>
            </div>
            <h3 style={{ fontSize: "17px", fontWeight: 800, margin: "0 0 4px 0", color: "#ffffff", lineHeight: 1.3 }}>
              Have Land, Farmhouse Plots, or Property to Sell?
            </h3>
            <p style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.85)", margin: 0, lineHeight: 1.5 }}>
              Just like GaavConnect lists local businesses, you can showcase and feature your genuine land parcels on our dedicated Real Estate portal to connect with verified buyers from Mumbai, Pune, and Nashik.
            </p>
          </div>
          <Link
            href="/categories/real-estate-property#feature-property"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "#d8ed91",
              color: "#1c3d2e",
              fontWeight: 800,
              fontSize: "13px",
              padding: "10px 18px",
              borderRadius: "10px",
              textDecoration: "none",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
          >
            <span>Display Your Property Here</span>
            <span>→</span>
          </Link>
        </div>

        {/* Horizontal Form Container */}
        <form className="submission-form" onSubmit={submit}>
          <div className="submission-form-head">
            <span className="eyebrow">LIST YOUR BUSINESS</span>
            <h2>Complete Business Details</h2>
            <p>Fill out your setup information below. Fields marked * are required.</p>

            {/* Quick Jump Horizontal Navigation Bar for Desktop */}
            <div className="submission-jump-bar" aria-label="Quick jump to form sections">
              <a href="#section-identity" className="submission-jump-pill">
                <span>🏢</span> 1. Identity & Location
              </a>
              <a href="#section-contact" className="submission-jump-pill">
                <span>📞</span> 2. Contact Details
              </a>
              <a href="#section-hours" className="submission-jump-pill">
                <span>⏰</span> 3. Operating Hours
              </a>
              <a href="#section-facilities" className="submission-jump-pill">
                <span>📸</span> 4. Photos & Features
              </a>
              <a href="#section-story" className="submission-jump-pill">
                <span>📝</span> 5. Offerings & Story
              </a>
            </div>
          </div>

          {status === "success" && (
            <div className="form-feedback success" role="status">
              <strong>🎉 Application Received Successfully!</strong>
              <span>
                Your business details are now in our admin review queue. Our verification team will review your details
                and publish your live directory profile shortly.
              </span>
            </div>
          )}

          {status === "error" && (
            <div className="form-feedback error" role="alert">
              {error}
            </div>
          )}

          {/* Horizontal Desktop Cards Grid */}
          <div className="submission-grid-cards">
            {/* CARD 1: Business Identity & Location */}
            <div id="section-identity" className="submission-card">
              <div className="submission-section-title">
                <span>🏢</span>
                <span>1. Business Identity & Location</span>
              </div>

              <div className="submission-subgrid">
                <label className="form-full">
                  Business Name *
                  <input
                    name="businessName"
                    value={form.businessName}
                    onChange={update}
                    minLength="2"
                    maxLength="160"
                    required
                    placeholder="e.g. Hotel Kalinga Family Dhaba, Sai Auto Works, Om Kirana"
                  />
                </label>

                <label className="form-full">
                  Tagline / Catchphrase (Optional)
                  <input
                    name="tagline"
                    value={form.tagline}
                    onChange={update}
                    maxLength="200"
                    placeholder="e.g. Authentic Chulivarch Jevan, 24x7 Breakdown Service, Pure Yeola Paithani"
                  />
                </label>

                <label>
                  Business Type *
                  <select name="businessType" value={form.businessType} onChange={update} required>
                    {BUSINESS_TYPES.map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Category *
                  <select name="category" value={form.category} onChange={update}>
                    <option value="">Select Category...</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.parent ? `— ${c.name}` : c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Town / Region *
                  <select name="location" value={form.location} onChange={update} required>
                    <option value="">Select Nearest Town...</option>
                    {locations.map((l) => (
                      <option key={l._id} value={l._id}>
                        {l.name} {l.type ? `(${l.type})` : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Taluka / Tehsil
                  <input
                    name="taluka"
                    value={form.taluka}
                    onChange={update}
                    maxLength="120"
                    placeholder="e.g. Igatpuri, Trimbakeshwar, Nashik, Sinnar"
                  />
                </label>

                <label>
                  Area / Locality
                  <input
                    name="area"
                    value={form.area}
                    onChange={update}
                    maxLength="120"
                    placeholder="e.g. Old Agra Road, Ghoti Center, Highway Bypass"
                  />
                </label>

                <label>
                  PIN Code (Postal Code)
                  <input
                    name="postalCode"
                    value={form.postalCode}
                    onChange={update}
                    maxLength="12"
                    placeholder="e.g. 422402"
                  />
                </label>

                <label className="form-full">
                  Shop / Building / Street Address
                  <input
                    name="line1"
                    value={form.line1}
                    onChange={update}
                    maxLength="200"
                    placeholder="e.g. Shop No. 3, Ground Floor, Sai Plaza, Market Yard"
                  />
                </label>

                <label className="form-full">
                  Landmark (Optional)
                  <input
                    name="line2"
                    value={form.line2}
                    onChange={update}
                    maxLength="200"
                    placeholder="e.g. Right opposite Mayabazar, Near Ghoti Taxi Stand"
                  />
                </label>

                <label className="form-full">
                  Service / Delivery Areas Covered (Optional)
                  <input
                    name="serviceAreas"
                    value={form.serviceAreas}
                    onChange={update}
                    maxLength="300"
                    placeholder="e.g. Ghoti, Bhavali, Kavnai, Igatpuri, Vaitarna (comma-separated)"
                  />
                </label>
              </div>
            </div>

            {/* CARD 2: Owner & Contact Information */}
            <div id="section-contact" className="submission-card">
              <div className="submission-section-title">
                <span>📞</span>
                <span>2. Owner & Contact Information</span>
              </div>

              <div className="submission-subgrid">
                <label>
                  Owner / Contact Person *
                  <input
                    name="contactName"
                    value={form.contactName}
                    onChange={update}
                    minLength="2"
                    maxLength="120"
                    required
                    placeholder="Your full name"
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={update}
                    maxLength="254"
                    required
                    placeholder="contact@yourbusiness.com"
                  />
                </label>

                <label>
                  Phone / Mobile Number *
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={update}
                    minLength="7"
                    maxLength="30"
                    pattern="[+()0-9 .-]+"
                    required
                    placeholder="+91 98220 12345"
                  />
                </label>

                <label>
                  WhatsApp Number
                  <input
                    type="tel"
                    name="whatsapp"
                    value={form.whatsapp}
                    onChange={update}
                    disabled={form.sameAsPhone}
                    maxLength="30"
                    placeholder={form.sameAsPhone ? "Same as phone number" : "+91 98220 12345"}
                  />
                  <span className="submission-checkbox-inline">
                    <input
                      type="checkbox"
                      name="sameAsPhone"
                      checked={form.sameAsPhone}
                      onChange={update}
                      id="sameAsPhoneCheck"
                      className="submission-checkbox"
                    />
                    <label htmlFor="sameAsPhoneCheck">
                      WhatsApp same as phone
                    </label>
                  </span>
                </label>

                <label>
                  Alternate Phone (Optional)
                  <input
                    type="tel"
                    name="alternatePhone"
                    value={form.alternatePhone}
                    onChange={update}
                    maxLength="30"
                    placeholder="+91 98220 54321"
                  />
                </label>

                <label>
                  Preferred Contact Method
                  <select name="preferredMethod" value={form.preferredMethod} onChange={update}>
                    <option value="any">Any Method (Calls & WhatsApp)</option>
                    <option value="phone">📞 Phone Calls Preferred</option>
                    <option value="whatsapp">💬 WhatsApp Preferred</option>
                    <option value="email">✉️ Email Preferred</option>
                  </select>
                </label>

                <label>
                  Established Year (Optional)
                  <input
                    type="number"
                    name="establishedYear"
                    value={form.establishedYear}
                    onChange={update}
                    min="1800"
                    max={new Date().getFullYear()}
                    placeholder="e.g. 2018"
                  />
                </label>

                <label>
                  Price Range
                  <select name="priceRange" value={form.priceRange} onChange={update}>
                    {PRICE_RANGES.map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Website or Maps Link (Optional)
                  <input
                    type="url"
                    name="website"
                    value={form.website}
                    onChange={update}
                    maxLength="2048"
                    placeholder="https://yourwebsite.com or Google Maps"
                  />
                </label>

                <label>
                  Instagram Profile / Handle
                  <input
                    name="instagram"
                    value={form.instagram}
                    onChange={update}
                    maxLength="2048"
                    placeholder="e.g. @hotelkalinga or link"
                  />
                </label>

                <label>
                  Facebook Page Link (Optional)
                  <input
                    type="url"
                    name="facebook"
                    value={form.facebook}
                    onChange={update}
                    maxLength="2048"
                    placeholder="https://facebook.com/yourpage"
                  />
                </label>
              </div>
            </div>

            {/* CARD 3: Weekly Operating Hours & Schedule */}
            <div id="section-hours" className="submission-card">
              <div className="submission-section-title">
                <span>⏰</span>
                <span>3. Weekly Operating Hours & Schedule</span>
              </div>

              <OpeningHoursPicker
                value={form.openingHoursWeekly}
                notes={form.openingHoursNotes}
                onChange={(weekly) => setForm((p) => ({ ...p, openingHoursWeekly: weekly }))}
                onNotesChange={(notes) => setForm((p) => ({ ...p, openingHoursNotes: notes }))}
              />
            </div>

            {/* CARD 4: Storefront Photo, Amenities & Languages */}
            <div id="section-facilities" className="submission-card">
              <div className="submission-section-title">
                <span>📸</span>
                <span>4. Storefront Photo & Facilities</span>
              </div>

              <div className="submission-facilities-wrap">
                {/* Photo Upload */}
                <div className="submission-field-block">
                  <span className="submission-field-label">
                    Storefront Photo / Cover Image (Optional)
                  </span>
                  <div className="submission-photo-upload-row">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingPhoto}
                      onChange={handlePhotoUpload}
                      className="submission-file-input"
                    />
                    <span className="submission-or-divider">or paste photo link:</span>
                    <input
                      type="url"
                      name="coverImageUrl"
                      value={form.coverImageUrl}
                      onChange={update}
                      placeholder="https://images.unsplash.com/... or image URL"
                      className="submission-url-input"
                    />
                  </div>
                  {uploadingPhoto && (
                    <span style={{ fontSize: "11px", color: "#2563eb", fontWeight: 500 }}>
                      Uploading your photo to directory storage…
                    </span>
                  )}
                  {photoError && (
                    <span style={{ fontSize: "11px", color: "#e11d48", fontWeight: 500 }}>
                      {photoError}
                    </span>
                  )}
                  {form.coverImageUrl && (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                      <img
                        src={form.coverImageUrl}
                        alt="Uploaded storefront preview"
                        style={{ height: "48px", width: "72px", objectFit: "cover", borderRadius: "4px", border: "1px solid #e2e7dd" }}
                      />
                      <span style={{ fontSize: "11px", color: "#294432", fontWeight: 500 }}>
                        ✓ Photo attached successfully
                      </span>
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, coverImageUrl: "" }))}
                        style={{ background: "none", border: "none", color: "#e11d48", fontSize: "11px", cursor: "pointer", textDecoration: "underline" }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Logo Upload */}
                <div className="submission-field-block">
                  <span className="submission-field-label">
                    Business Logo / Brand Icon (Optional)
                  </span>
                  <div className="submission-photo-upload-row">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingLogo}
                      onChange={handleLogoUpload}
                      className="submission-file-input"
                    />
                    <span className="submission-or-divider">or paste logo link:</span>
                    <input
                      type="url"
                      name="logoUrl"
                      value={form.logoUrl}
                      onChange={update}
                      placeholder="https://... logo URL"
                      className="submission-url-input"
                    />
                  </div>
                  {uploadingLogo && (
                    <span style={{ fontSize: "11px", color: "#2563eb", fontWeight: 500 }}>
                      Uploading your logo to directory storage…
                    </span>
                  )}
                  {logoError && (
                    <span style={{ fontSize: "11px", color: "#e11d48", fontWeight: 500 }}>
                      {logoError}
                    </span>
                  )}
                  {form.logoUrl && (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                      <img
                        src={form.logoUrl}
                        alt="Uploaded logo preview"
                        style={{ height: "48px", width: "48px", objectFit: "cover", borderRadius: "8px", border: "1px solid #e2e7dd" }}
                      />
                      <span style={{ fontSize: "11px", color: "#294432", fontWeight: 500 }}>
                        ✓ Logo attached successfully
                      </span>
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, logoUrl: "" }))}
                        style={{ background: "none", border: "none", color: "#e11d48", fontSize: "11px", cursor: "pointer", textDecoration: "underline" }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Key Amenities */}
                <div className="submission-field-block">
                  <span className="submission-field-label">
                    Key Amenities & Facilities (Select all that apply)
                  </span>
                  <div className="submission-pills-wrap">
                    {COMMON_AMENITIES.map((amenity) => {
                      const isChecked = form.amenities.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => toggleAmenity(amenity)}
                          className={`submission-pill-btn ${isChecked ? "is-active" : ""}`}
                        >
                          {isChecked ? "✓ " : "+ "}
                          {amenity}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="submission-field-block">
                  <span className="submission-field-label">
                    Accepted Payment Methods
                  </span>
                  <div className="submission-pills-wrap">
                    {COMMON_PAYMENTS.map((pm) => {
                      const isChecked = (form.paymentMethods || []).includes(pm);
                      return (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => togglePayment(pm)}
                          className={`submission-pill-btn ${isChecked ? "is-active" : ""}`}
                        >
                          {isChecked ? "✓ " : "+ "}
                          {pm}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Languages Spoken */}
                <div className="submission-field-block">
                  <span className="submission-field-label">
                    Languages Spoken by Staff / Host
                  </span>
                  <div className="submission-pills-wrap">
                    {COMMON_LANGUAGES.map((lang) => {
                      const isChecked = (form.languages || []).includes(lang);
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => toggleLanguage(lang)}
                          className={`submission-pill-btn ${isChecked ? "is-active" : ""}`}
                        >
                          {isChecked ? "✓ " : "+ "}
                          {lang}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 5 (FULL WIDTH ON DESKTOP): Offerings, Specialties & About Your Business */}
            <div id="section-story" className="submission-card form-full-card">
              <div className="submission-section-title">
                <span>📝</span>
                <span>5. Offerings, Specialties & About Your Business</span>
              </div>

              <div className="submission-story-grid">
                <label className="form-full">
                  Key Services, Dishes or Specialties (Comma separated)
                  <input
                    name="services"
                    value={form.services}
                    onChange={update}
                    placeholder="e.g. Authentic Chulivarch Mutton & Chicken Thali, Maharashtrian Bhakri, 24x7 Breakdown Towing"
                  />
                </label>

                <div className="submission-textareas-grid">
                  <label>
                    Business Description & Overview *
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={update}
                      maxLength="5000"
                      rows="3"
                      required
                      placeholder="Describe your specialties, history, unique offerings, why local customers trust you..."
                    />
                  </label>

                  <label>
                    Additional Notes for Editorial Team (Optional)
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={update}
                      maxLength="2000"
                      rows="3"
                      placeholder="Any special notes, preferred verification call time, or landmark directions..."
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div className="submission-bottom-bar">
            <button className="submission-submit" disabled={status === "sending" || uploadingPhoto} type="submit">
              {status === "sending" ? "Submitting Business Details…" : "Send Listing Request ↗"}
            </button>
            <p className="submission-privacy">
              Zero listing fees. Your contact details will only be used to verify and publish your business profile on GaavConnect.
            </p>
          </div>
        </form>

        {cropTarget && (
          <ImageCropModal
            file={cropTarget.file}
            imageUrl={cropTarget.imageUrl}
            aspectRatio={cropTarget.aspect}
            title={cropTarget.title}
            subtitle={cropTarget.subtitle}
            onCropComplete={async (croppedFile) => {
              const p = cropTarget.purpose;
              setCropTarget(null);
              await uploadCroppedFile(croppedFile, p);
            }}
            onClose={() => setCropTarget(null)}
          />
        )}
      </section>

      <PublicFooter />
    </main>
  );
}
