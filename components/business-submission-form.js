"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import OpeningHoursPicker, { formatWeeklySummary } from "@/components/opening-hours-picker";
import ImageCropModal from "@/components/image-crop-modal";
import { BUSINESS_PLANS, getBusinessPlan } from "@/lib/payments/plans";
import { ensureRazorpayCheckoutLoaded } from "@/lib/payments/checkout-client";
import {
  clearSubmissionDraftFromStorage,
  loadSubmissionDraftFromStorage,
  saveSubmissionDraftToStorage,
} from "@/lib/business/submission-draft";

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
  district: "",
  state: "",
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

export default function BusinessSubmissionForm({ resumePayment = null }) {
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
  const [selectedPlanCode, setSelectedPlanCode] = useState(resumePayment?.planCode || "verified_annual");
  const [savedSubmissionId, setSavedSubmissionId] = useState("");
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [checkoutNotice, setCheckoutNotice] = useState("");
  const [draftRestored, setDraftRestored] = useState(false);
  const [resumePaidDone, setResumePaidDone] = useState(resumePayment?.paymentStatus === "paid");
  const [fieldErrors, setFieldErrors] = useState({});
  const draftReadyRef = useRef(false);

  useEffect(() => {
    if (!resumePayment) {
      const restored = loadSubmissionDraftFromStorage(initial);
      if (restored) {
        setForm(restored.form);
        setSelectedPlanCode(restored.selectedPlanCode);
        setSavedSubmissionId(restored.savedSubmissionId);
        setDraftRestored(true);
      }
    }
    draftReadyRef.current = true;
  }, [resumePayment]);

  useEffect(() => {
    if (!draftReadyRef.current || status === "success") return;
    saveSubmissionDraftToStorage({ form, selectedPlanCode, savedSubmissionId });
  }, [form, selectedPlanCode, savedSubmissionId, status]);

  function handleDiscardDraft() {
    clearSubmissionDraftFromStorage();
    setForm(initial);
    setSelectedPlanCode("verified_annual");
    setSavedSubmissionId("");
    setCheckoutNotice("");
    setError("");
    setFieldErrors({});
    setDraftRestored(false);
  }

  const fieldErrorStyle = (key) =>
    fieldErrors[key]
      ? { border: "2px solid #dc2626", backgroundColor: "#fef2f2" }
      : undefined;

  function FieldErrorText({ name }) {
    if (!fieldErrors[name]) return null;
    return (
      <span
        role="alert"
        style={{
          display: "block",
          color: "#dc2626",
          fontSize: "12px",
          fontWeight: 700,
          marginTop: "5px",
          lineHeight: 1.35,
        }}
      >
        ⚠ {fieldErrors[name]}
      </span>
    );
  }

  function normalizeHttpInput(raw) {
    const val = String(raw || "").trim();
    if (!val) return "";
    return /^https?:\/\//i.test(val) ? val : `https://${val}`;
  }

  function validateSubmissionForm() {
    const errs = {};
    const labels = [];

    if ((form.businessName || "").trim().length < 2) {
      errs.businessName = "Enter your business name (at least 2 characters).";
      labels.push("Business Name");
    }
    if (!form.category) {
      errs.category = "Please select a category.";
      labels.push("Category");
    }
    if (!form.location) {
      errs.location = "Please select your town or region.";
      labels.push("Town / Region");
    }
    if ((form.contactName || "").trim().length < 2) {
      errs.contactName = "Enter owner or contact person name (at least 2 characters).";
      labels.push("Owner / Contact Name");
    }

    const emailTrimmed = (form.email || "").trim();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      errs.email = "Enter a valid email address (e.g. contact@business.com).";
      labels.push("Email Address");
    }

    const phoneTrimmed = (form.phone || "").trim();
    const digitsOnly = phoneTrimmed.replace(/\D/g, "");
    if (!phoneTrimmed || digitsOnly.length < 7 || !/^[+()\d .-]+$/.test(phoneTrimmed)) {
      errs.phone = "Enter a valid phone / mobile number (at least 7 digits).";
      labels.push("Phone Number");
    }

    if (form.establishedYear) {
      const yr = Number(form.establishedYear);
      const maxYr = new Date().getFullYear();
      if (!Number.isInteger(yr) || yr < 1800 || yr > maxYr) {
        errs.establishedYear = `Enter a valid year between 1800 and ${maxYr}.`;
        labels.push("Established Year");
      }
    }

    if ((form.website || "").trim()) {
      const normalized = normalizeHttpInput(form.website);
      try {
        const u = new URL(normalized);
        if (!u.hostname || !u.hostname.includes(".")) throw new Error("invalid");
      } catch {
        errs.website = "Enter a valid link (e.g. omshinde.site or https://maps.app.goo.gl/...).";
        labels.push("Website / Maps Link");
      }
    }

    if ((form.coverImageUrl || "").trim()) {
      try {
        const u = new URL(normalizeHttpInput(form.coverImageUrl));
        if (!["http:", "https:"].includes(u.protocol) || !u.hostname) throw new Error("invalid");
      } catch {
        errs.coverImageUrl = "Enter a valid photo URL or upload a photo file.";
        labels.push("Storefront Photo URL");
      }
    }

    if ((form.logoUrl || "").trim()) {
      try {
        const u = new URL(normalizeHttpInput(form.logoUrl));
        if (!["http:", "https:"].includes(u.protocol) || !u.hostname) throw new Error("invalid");
      } catch {
        errs.logoUrl = "Enter a valid logo URL or upload a logo file.";
        labels.push("Business Logo URL");
      }
    }

    if ((form.description || "").trim().length < 5) {
      errs.description = "Please write a short description of your business (minimum 5 characters).";
      labels.push("Business Description");
    }

    return { errs, labels };
  }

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
            next.district = found.address?.district || found.district || "";
          }
          if (!prev.state && (found.address?.state || found.state)) {
            next.state = found.address?.state || found.state || "";
          }
          if (!prev.postalCode && (found.address?.postalCode || found.postalCode)) {
            next.postalCode = found.address?.postalCode || found.postalCode || "";
          }
        }
      }
      return next;
    });
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const copy = { ...prev };
      delete copy[name];
      return copy;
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
    setError("");
    setCheckoutNotice("");

    const { errs, labels } = validateSubmissionForm();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setStatus("error");
      setError(`Please fill or fix the red highlighted fields: ${labels.join(", ")}.`);
      const firstKey = Object.keys(errs)[0];
      if (firstKey && typeof document !== "undefined") {
        const el = document.querySelector(`[name="${firstKey}"]`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => {
            try {
              el.focus({ preventScroll: true });
            } catch {}
          }, 250);
        }
      }
      return;
    }

    setFieldErrors({});
    setStatus("sending");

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
        district: form.district.trim(),
        state: form.state.trim(),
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
      website: form.website.trim() && !/^https?:\/\//i.test(form.website.trim())
        ? `https://${form.website.trim()}`
        : form.website.trim(),
      instagram: form.instagram.trim(),
      facebook: (form.facebook || "").trim(),
      logoUrl: normalizeHttpInput(form.logoUrl),
      coverImageUrl: normalizeHttpInput(form.coverImageUrl),
      establishedYear: form.establishedYear ? Number(form.establishedYear) : null,
      priceRange: form.priceRange,
      openingHours: formatWeeklySummary(form.openingHoursWeekly),
      openingHoursWeekly: form.openingHoursWeekly,
      openingHoursNotes: (form.openingHoursNotes || "").trim(),
      paymentMethods: form.paymentMethods || [],
      languages: form.languages || [],
      description: finalDescription,
      message: form.message.trim() || finalDescription,
      planCode: selectedPlanCode,
    };

    setCheckoutNotice("");
    setPaymentReceipt(null);

    try {
      async function createSubmissionRecord() {
        const response = await fetch("/api/business-submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          const errorDetail =
            Array.isArray(result.details) && result.details.length > 0
              ? result.details.map((d) => d.message || `${d.path?.join(".")}: invalid`).join("; ")
              : "";
          throw new Error(errorDetail || result.message || "We couldn't submit your listing. Please verify your details.");
        }
        return result.id;
      }

      let submissionId = savedSubmissionId;
      if (!submissionId) {
        submissionId = await createSubmissionRecord();
        setSavedSubmissionId(submissionId);
      }

      const plan = getBusinessPlan(selectedPlanCode);
      await startRazorpayCheckoutForSubmission({
        targetSubmissionId: submissionId,
        orderResOverride: null,
        createFallback: async () => {
          setSavedSubmissionId("");
          const recreatedId = await createSubmissionRecord();
          setSavedSubmissionId(recreatedId);
          return recreatedId;
        },
        businessName: form.businessName.trim(),
        prefill: {
          name: form.contactName.trim(),
          email: form.email.trim().toLowerCase(),
          contact: form.phone.trim(),
        },
        plan,
        onVerifiedSuccess: (verifyData) => {
          setPaymentReceipt({
            paymentId: verifyData.payment_id,
            orderId: verifyData.order_id,
            planLabel: plan.label,
            priceInr: plan.priceInr,
          });
          clearSubmissionDraftFromStorage();
          setDraftRestored(false);
          setStatus("success");
          setSavedSubmissionId("");
          setForm(initial);
        },
      });
    } catch (err) {
      setStatus("error");
      setError(err.message || "Please check your details and try again.");
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  }

  async function startRazorpayCheckoutForSubmission({
    targetSubmissionId,
    createFallback,
    businessName,
    prefill,
    plan,
    onVerifiedSuccess,
  }) {
    let activeSubmissionId = targetSubmissionId;
    const requestOrder = (id) =>
      fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: id,
          planCode: plan.code,
          amount: plan.amountPaise,
          currency: "INR",
        }),
      });

    let orderRes = await requestOrder(activeSubmissionId);
    if (orderRes.status === 404 && typeof createFallback === "function") {
      activeSubmissionId = await createFallback();
      orderRes = await requestOrder(activeSubmissionId);
    }

    const orderData = await orderRes.json().catch(() => ({}));
    if (!orderRes.ok || !orderData.success || !orderData.order_id) {
      throw new Error(orderData.message || "Unable to initiate Razorpay payment order.");
    }

    const sdkLoaded = await ensureRazorpayCheckoutLoaded();
    if (!sdkLoaded || !window.Razorpay) {
      throw new Error("Could not load Razorpay Checkout script. Please check your connection and try again.");
    }

    const razorpayKey = orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    if (!razorpayKey) {
      throw new Error("Razorpay public Key ID is missing.");
    }

    setStatus("paying");

    const options = {
      key: razorpayKey,
      amount: orderData.amount,
      currency: orderData.currency || "INR",
      name: "GaavConnect",
      description: plan.label,
      order_id: orderData.order_id,
      prefill,
      notes: {
        submissionId: activeSubmissionId,
        businessName,
        planCode: plan.code,
      },
      theme: {
        color: "#1c3d2e",
      },
      modal: {
        ondismiss: () => {
          setStatus("idle");
          setCheckoutNotice(
            "Payment window was closed before completing checkout. Your business details are safely saved — click Pay whenever you're ready."
          );
          fetch("/api/payment-events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event: "checkout_dismissed",
              submissionId: activeSubmissionId,
              razorpayOrderId: orderData.order_id,
              businessName,
            }),
          }).catch(() => {});
        },
      },
      handler: async (paymentResponse) => {
        try {
          setStatus("verifying");
          const verifyRes = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              submissionId: activeSubmissionId,
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json().catch(() => ({}));
          if (!verifyRes.ok || !verifyData.success || !verifyData.verified) {
            throw new Error(
              verifyData.message || "Payment verification failed. Please contact support with your payment ID."
            );
          }
          onVerifiedSuccess(verifyData);
          window.scrollTo({ top: 120, behavior: "smooth" });
        } catch (verifyErr) {
          setStatus("error");
          setError(verifyErr.message || "Could not verify your payment.");
          window.scrollTo({ top: 120, behavior: "smooth" });
        }
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (failedResp) => {
      const failMsg =
        failedResp?.error?.description ||
        failedResp?.error?.reason ||
        "Payment failed or was declined by your bank/UPI app. Please try again.";
      setStatus("error");
      setError(failMsg);
      fetch("/api/payment-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "payment_failed",
          submissionId: activeSubmissionId,
          razorpayOrderId: failedResp?.error?.metadata?.order_id || orderData.order_id,
          razorpayPaymentId: failedResp?.error?.metadata?.payment_id || "",
          errorCode: failedResp?.error?.code || "",
          errorReason: failedResp?.error?.reason || "",
          errorDescription: failMsg,
          businessName,
        }),
      }).catch(() => {});
      window.scrollTo({ top: 120, behavior: "smooth" });
    });
    rzp.open();
  }

  async function handleExpressResumePay() {
    if (!resumePayment?.id) return;
    setError("");
    setCheckoutNotice("");
    setStatus("sending");
    try {
      const plan = getBusinessPlan(selectedPlanCode);
      await startRazorpayCheckoutForSubmission({
        targetSubmissionId: resumePayment.id,
        createFallback: null,
        businessName: resumePayment.businessName || "GaavConnect Listing",
        prefill: {},
        plan,
        onVerifiedSuccess: (verifyData) => {
          setPaymentReceipt({
            paymentId: verifyData.payment_id,
            orderId: verifyData.order_id,
            planLabel: plan.label,
            priceInr: plan.priceInr,
          });
          clearSubmissionDraftFromStorage();
          setDraftRestored(false);
          setResumePaidDone(true);
          setStatus("success");
        },
      });
    } catch (err) {
      setStatus("error");
      setError(err.message || "Unable to open Razorpay payment.");
    }
  }

  return (
    <main className="directory-page">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <PublicNavbar activePath="/add-business" />

      <section className="submission-layout">
        {/* Top Banner: Brand Story & Trust Signals */}
        <div className="submission-intro">
          <span className="eyebrow">YOUR BUSINESS BELONGS HERE</span>
          <h1>
            Let the right people <em>find you.</em>
          </h1>
          <p>
            Connect directly with travelers, local families, and daily customers across cities, towns,
            highways, and rural hubs all across India.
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
              <strong>Verified Profile &amp; Direct Leads</strong>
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
              Just like GaavConnect lists local businesses, you can showcase and feature your genuine land parcels on our dedicated Real Estate portal to connect with verified buyers across India.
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

        {/* Express 1-Click Payment Resume Card (from WhatsApp / Unpaid Reminder Links ?pay=ID) */}
        {resumePayment && (
          <div className="mb-7 rounded-2xl border-2 border-emerald-800/20 bg-white p-5 sm:p-7 shadow-lg space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                  ⚡ 1-Click Saved Application Checkout
                </span>
                <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
                  {resumePaidDone
                    ? `Payment Confirmed for "${resumePayment.businessName}"`
                    : `Complete Payment for "${resumePayment.businessName}"`}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  {[resumePayment.categoryName, resumePayment.locationName, resumePayment.maskedPhone, resumePayment.maskedEmail]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <Link
                href="/add-business"
                className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950"
              >
                Submit a Different Business
              </Link>
            </div>

            {resumePaidDone ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-1">
                <p className="font-extrabold">🎉 Thank you! Payment for this listing is already confirmed.</p>
                <p className="text-xs text-emerald-800">
                  Your business is in our priority verification review queue and will appear live on GaavConnect shortly.
                </p>
                {paymentReceipt && (
                  <p className="text-xs pt-1">
                    <strong>Payment ID:</strong> <code>{paymentReceipt.paymentId}</code> · <strong>Order ID:</strong>{" "}
                    <code>{paymentReceipt.orderId}</code>
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[BUSINESS_PLANS.verified_annual, BUSINESS_PLANS.featured_annual].map((p) => {
                    const active = selectedPlanCode === p.code;
                    return (
                      <button
                        key={p.code}
                        type="button"
                        onClick={() => setSelectedPlanCode(p.code)}
                        className={`text-left rounded-xl p-4 border-2 transition cursor-pointer ${
                          active
                            ? "border-[#1c3d2e] bg-emerald-50/70 shadow-xs"
                            : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-slate-900">{p.label}</span>
                          <span className="rounded-full bg-[#1c3d2e] text-white px-2.5 py-0.5 text-[10px] font-bold">
                            {p.badge}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-1.5">
                          <span className="text-2xl font-black text-[#1c3d2e]">₹{p.priceInr}</span>
                          <span className="text-xs text-slate-500">per year</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {checkoutNotice && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
                    ⏳ {checkoutNotice}
                  </div>
                )}

                {status === "error" && error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700" role="alert">
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExpressResumePay}
                    disabled={["sending", "paying", "verifying"].includes(status)}
                    className="inline-flex items-center justify-center rounded-xl bg-[#1c3d2e] hover:bg-[#142d21] px-6 py-3.5 text-sm font-black text-white shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    {status === "sending"
                      ? "Preparing Razorpay Order…"
                      : status === "paying"
                      ? "Complete Payment in Razorpay…"
                      : status === "verifying"
                      ? "Verifying Payment…"
                      : `Pay ₹${getBusinessPlan(selectedPlanCode).priceInr} & Publish Now ↗`}
                  </button>
                  <span className="text-xs text-slate-500">
                    No need to re-fill the form — your saved details will publish automatically once paid.
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Premium Value Preview & Marathi Trust Showcase */}
        {!resumePayment && status !== "success" && (
          <div className="mb-7 rounded-2xl border border-emerald-900/15 bg-white p-5 sm:p-6 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
                  ✓ फक्त ₹६९९/वर्ष · ₹२/दिवसापेक्षा कमी · 0% कमिशन
                </span>
                <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  Turn Local Searches Into Direct Calls &amp; WhatsApp Customers
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  तुमचे दुकान, ढाबा, हॉटेल, क्लिनिक किंवा सर्व्हिस <strong>Google व GaavConnect</strong> वर आणा. इतर अ‍ॅप्सप्रमाणे प्रत्येक ऑर्डरवर कमिशन नाही — ग्राहक थेट तुमच्या नंबरवर कॉल करतात.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 pt-1">
                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                    <span className="text-emerald-700 font-black">✓</span>
                    <span><strong>Google SEO Page</strong> + Maps Directions</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                    <span className="text-emerald-700 font-black">✓</span>
                    <span><strong>0% Commission</strong> on Calls &amp; WhatsApp</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                    <span className="text-emerald-700 font-black">✓</span>
                    <span><strong>Live in 24 Hours</strong> · Verified Badge</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                    <span className="text-emerald-700 font-black">✓</span>
                    <span>
                      Protected by{" "}
                      <Link href="/refund-policy" className="underline font-bold text-emerald-800">
                        Refund Policy
                      </Link>
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
                  <a
                    href={`https://wa.me/919373545169?text=${encodeURIComponent(
                      "नमस्कार! मला गाव कनेक्टवर माझा बिझनेस लिस्ट करायचा आहे. कृपया ₹699 प्लॅनबद्दल माहिती द्या."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 font-bold text-emerald-900 transition"
                  >
                    <span>💬 Confused? Chat on WhatsApp First</span>
                  </a>
                  <span className="text-slate-500">Auto-saves as you type so nothing gets lost.</span>
                </div>
              </div>

              {/* Sample Verified Mini-Website Preview */}
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                  <div className="bg-gradient-to-r from-[#132c20] via-[#1c3d2e] to-[#0f241a] px-4 py-3 text-white flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-100/80">
                      Your Business Mini-Website
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#d8ed91]/20 border border-[#d8ed91]/40 px-2 py-0.5 text-[10px] font-extrabold text-[#d8ed91]">
                      ✓ Verified Partner
                    </span>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-black text-slate-950">Your Shop / Business Name</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>Open Now · Your City / Town</span>
                        </p>
                      </div>
                      <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900 shrink-0">
                        ✦ Featured Rank
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-700 truncate">01 · Your Top Service / Package</span>
                      <span className="rounded-lg bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-bold shrink-0">
                        💬 Quote
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600">
                      Website Link: <code className="text-emerald-800 font-bold">gaavconnect.in/businesses/your-shop</code>
                    </p>

                    <div className="grid grid-cols-4 gap-1.5 pt-0.5 text-center text-[10px] font-extrabold">
                      <span className="rounded-lg bg-[#1c3d2e] text-white py-1.5">Call</span>
                      <span className="rounded-lg bg-emerald-600 text-white py-1.5">WhatsApp</span>
                      <span className="rounded-lg bg-slate-900 text-[#d8ed91] py-1.5">QR Card</span>
                      <span className="rounded-lg bg-slate-100 text-slate-700 py-1.5">Maps</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Horizontal Form Container */}
        <form className="submission-form" onSubmit={submit} noValidate>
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
              <strong>🎉 Payment Verified &amp; Listing Application Received!</strong>
              <span>
                Your business details and annual verification payment are confirmed in our priority review queue. Our
                team will verify and publish your live GaavConnect directory profile shortly.
              </span>
              {paymentReceipt && (
                <div style={{ marginTop: "8px", fontSize: "12px", opacity: 0.9 }}>
                  Plan: <strong>{paymentReceipt.planLabel}</strong> · Payment ID:{" "}
                  <code>{paymentReceipt.paymentId}</code> · Order ID: <code>{paymentReceipt.orderId}</code>
                </div>
              )}
            </div>
          )}

          {(draftRestored || savedSubmissionId) && status !== "success" && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "10px",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                color: "#166534",
                padding: "10px 14px",
                borderRadius: "12px",
                fontSize: "12.5px",
                fontWeight: 600,
                marginBottom: "14px",
              }}
            >
              <span>
                💾{" "}
                {savedSubmissionId
                  ? "Your form details & application draft are auto-saved in this browser — even if you switch apps or refresh, you can resume anytime."
                  : "Saved draft restored from your browser so you don't have to re-type anything."}
              </span>
              <button
                type="button"
                onClick={handleDiscardDraft}
                style={{
                  background: "#ffffff",
                  border: "1px solid #86efac",
                  color: "#166534",
                  borderRadius: "8px",
                  padding: "4px 10px",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Discard Draft
              </button>
            </div>
          )}

          {checkoutNotice && status !== "success" && status !== "error" && (
            <div
              role="status"
              style={{
                background: "#fffbeb",
                border: "1px solid #fde68a",
                color: "#92400e",
                padding: "12px 16px",
                borderRadius: "12px",
                fontSize: "13px",
                fontWeight: 600,
                marginBottom: "16px",
              }}
            >
              ⏳ {checkoutNotice}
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
                    style={fieldErrorStyle("businessName")}
                    placeholder="e.g. Hotel Kalinga Family Dhaba, Sai Auto Works, Om Kirana"
                  />
                  <FieldErrorText name="businessName" />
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
                  <select name="category" value={form.category} onChange={update} style={fieldErrorStyle("category")}>
                    <option value="">Select Category...</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.parent ? `— ${c.name}` : c.name}
                      </option>
                    ))}
                  </select>
                  <FieldErrorText name="category" />
                </label>

                <label>
                  Town / Region *
                  <select name="location" value={form.location} onChange={update} required style={fieldErrorStyle("location")}>
                    <option value="">Select Nearest Town...</option>
                    {locations.map((l) => (
                      <option key={l._id} value={l._id}>
                        {l.name} {l.type ? `(${l.type})` : ""}
                      </option>
                    ))}
                  </select>
                  <FieldErrorText name="location" />
                </label>

                <label>
                  Taluka / Tehsil
                  <input
                    name="taluka"
                    value={form.taluka}
                    onChange={update}
                    maxLength="120"
                    placeholder="e.g. Pune, Jaipur, Igatpuri, Surat"
                  />
                </label>

                <label>
                  Area / Locality
                  <input
                    name="area"
                    value={form.area}
                    onChange={update}
                    maxLength="120"
                    placeholder="e.g. MG Road, Station Chowk, Highway Bypass"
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
                    placeholder="e.g. Opposite Railway Station, Near Main Market"
                  />
                </label>

                <label className="form-full">
                  Service / Delivery Areas Covered (Optional)
                  <input
                    name="serviceAreas"
                    value={form.serviceAreas}
                    onChange={update}
                    maxLength="300"
                    placeholder="e.g. Surrounding neighborhoods, nearby towns, highway belt (comma-separated)"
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
                    style={fieldErrorStyle("contactName")}
                    placeholder="Your full name"
                  />
                  <FieldErrorText name="contactName" />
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
                    style={fieldErrorStyle("email")}
                    placeholder="contact@yourbusiness.com"
                  />
                  <FieldErrorText name="email" />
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
                    style={fieldErrorStyle("phone")}
                    placeholder="+91 98220 12345"
                  />
                  <FieldErrorText name="phone" />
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
                    style={fieldErrorStyle("establishedYear")}
                    placeholder="e.g. 2018"
                  />
                  <FieldErrorText name="establishedYear" />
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
                    type="text"
                    inputMode="url"
                    name="website"
                    value={form.website}
                    onChange={update}
                    maxLength="2048"
                    style={fieldErrorStyle("website")}
                    placeholder="https://yourwebsite.com or Google Maps"
                  />
                  <FieldErrorText name="website" />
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
                  Facebook Page Link or Name (Optional)
                  <input
                    type="text"
                    name="facebook"
                    value={form.facebook}
                    onChange={update}
                    maxLength="2048"
                    placeholder="e.g. https://facebook.com/yourpage"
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
                      type="text"
                      inputMode="url"
                      name="coverImageUrl"
                      value={form.coverImageUrl}
                      onChange={update}
                      style={fieldErrorStyle("coverImageUrl")}
                      placeholder="https://images.unsplash.com/... or image URL"
                      className="submission-url-input"
                    />
                  </div>
                  <FieldErrorText name="coverImageUrl" />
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
                      type="text"
                      inputMode="url"
                      name="logoUrl"
                      value={form.logoUrl}
                      onChange={update}
                      style={fieldErrorStyle("logoUrl")}
                      placeholder="https://... logo URL"
                      className="submission-url-input"
                    />
                  </div>
                  <FieldErrorText name="logoUrl" />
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
                      style={fieldErrorStyle("description")}
                      placeholder="Describe your specialties, history, unique offerings, why local customers trust you..."
                    />
                    <FieldErrorText name="description" />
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

          {/* Annual Listing Plan Selector + Razorpay Checkout */}
          <div
            style={{
              marginTop: "24px",
              marginBottom: "20px",
              background: "#f7f9f5",
              border: "1.5px solid #dbe4d4",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <div style={{ marginBottom: "14px" }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "11px",
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#166534",
                  marginBottom: "4px",
                }}
              >
                6. Select Your Annual Business Plan
              </span>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800, color: "#1c3d2e" }}>
                One-Time Annual Verification Fee (Zero Commission on Leads)
              </h3>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "12px",
              }}
            >
              {Object.values(BUSINESS_PLANS).map((plan) => {
                const isSelected = selectedPlanCode === plan.code;
                return (
                  <button
                    key={plan.code}
                    type="button"
                    onClick={() => setSelectedPlanCode(plan.code)}
                    style={{
                      textAlign: "left",
                      padding: "16px",
                      borderRadius: "14px",
                      border: isSelected ? "2px solid #1c3d2e" : "1.5px solid #dbe4d4",
                      background: isSelected ? "#eef7ec" : "#ffffff",
                      cursor: "pointer",
                      boxShadow: isSelected ? "0 4px 14px rgba(28, 61, 46, 0.1)" : "none",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                      <strong style={{ fontSize: "15px", color: "#1c3d2e" }}>{plan.name}</strong>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 800,
                          textTransform: "uppercase",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          background: isSelected ? "#1c3d2e" : "#e2e8df",
                          color: isSelected ? "#d8ed91" : "#3d4740",
                        }}
                      >
                        {plan.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: "22px", fontWeight: 900, color: "#14532d", marginBottom: "8px" }}>
                      ₹{plan.priceInr}{" "}
                      <span style={{ fontSize: "12px", fontWeight: 600, color: "#475249" }}>{plan.periodLabel}</span>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "12px", color: "#3d4740", lineHeight: 1.6 }}>
                      {plan.features.map((feat, idx) => (
                        <li key={idx}>{feat}</li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div className="submission-bottom-bar">
            {status === "error" && (
              <div className="form-feedback error" role="alert" style={{ width: "100%", marginBottom: "8px" }}>
                {error}
              </div>
            )}
            <button
              className="submission-submit"
              disabled={["sending", "paying", "verifying"].includes(status) || uploadingPhoto}
              type="submit"
            >
              {status === "sending"
                ? "Saving Details & Preparing Order…"
                : status === "paying"
                ? "Complete Payment in Razorpay Window…"
                : status === "verifying"
                ? "Verifying Payment Signature…"
                : `Pay ₹${getBusinessPlan(selectedPlanCode).priceInr} & Submit Listing ↗`}
            </button>
            <p className="submission-privacy">
              Secured by Razorpay (UPI, GPay, PhonePe, Cards, NetBanking). Protected by our{" "}
              <Link href="/refund-policy" style={{ textDecoration: "underline", color: "#1c3d2e" }}>
                Refund &amp; Cancellation Policy
              </Link>
              .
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
