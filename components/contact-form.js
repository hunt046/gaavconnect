"use client";

import { useState } from "react";
import { Send, CheckCircle2, Phone, Mail, Copy, Check } from "lucide-react";

function WhatsAppIcon({ className = "w-4 h-4", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

const INQUIRY_TYPES = [
  { id: "listing", label: "Free Business Listing Support", emoji: "🏪" },
  { id: "advertising", label: "Sponsored Ads & Top Ranking", emoji: "🚀" },
  { id: "correction", label: "Editorial Update / Data Correction", emoji: "✏️" },
  { id: "general", label: "General Support & Partnerships", emoji: "🤝" },
];

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    inquiryType: "listing",
    message: "",
  });

  const [copiedField, setCopiedField] = useState(null);
  const [submittedStatus, setSubmittedStatus] = useState(null);

  const founderPhone = "+919373545169";
  const founderPhoneFormatted = "+91 9373545169";
  const founderEmail = "omshinde0412@gmail.com";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopy = (text, fieldName) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const selectedInquiry =
    INQUIRY_TYPES.find((t) => t.id === formData.inquiryType)?.label ||
    "General Support";

  // Build formatted WhatsApp message
  const constructWhatsAppUrl = () => {
    const lines = [
      `*Inquiry via GaavConnect Contact Helpline*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `*Name:* ${formData.name.trim() || "Not specified"}`,
      `*Contact Phone:* ${formData.phone.trim() || "Not specified"}`,
      formData.email.trim() ? `*Email:* ${formData.email.trim()}` : null,
      `*Topic:* ${selectedInquiry}`,
      `*Message:*`,
      formData.message.trim() || "Hi Om, I need assistance with GaavConnect.",
      `━━━━━━━━━━━━━━━━━━━━`,
      `_Sent from gaavconnect.in/contact_`,
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/919373545169?text=${text}`;
  };

  // Build formatted Email mailto
  const constructMailtoUrl = () => {
    const subject = encodeURIComponent(
      `GaavConnect Inquiry: ${selectedInquiry} - ${formData.name.trim() || "Local Business"}`
    );
    const bodyLines = [
      `Hi Om Vilas Shinde / GaavConnect Support,`,
      ``,
      `Here are the details of my inquiry:`,
      `---------------------------------`,
      `Name: ${formData.name.trim() || "Not specified"}`,
      `Phone/WhatsApp: ${formData.phone.trim() || "Not specified"}`,
      `Email: ${formData.email.trim() || "Not specified"}`,
      `Inquiry Topic: ${selectedInquiry}`,
      ``,
      `Message:`,
      formData.message.trim() || "I would like more information regarding GaavConnect services.",
      ``,
      `---------------------------------`,
      `Sent via GaavConnect Helpdesk (gaavconnect.in/contact)`,
    ];
    const body = encodeURIComponent(bodyLines.join("\n"));
    return `mailto:${founderEmail}?subject=${subject}&body=${body}`;
  };

  const handleWhatsAppSend = (e) => {
    if (!formData.name.trim() && !formData.phone.trim() && !formData.message.trim()) {
      // Allow opening direct WhatsApp even if empty
      window.open("https://wa.me/919373545169", "_blank", "noopener,noreferrer");
      return;
    }
    setSubmittedStatus("whatsapp");
    window.open(constructWhatsAppUrl(), "_blank", "noopener,noreferrer");
    setTimeout(() => setSubmittedStatus(null), 4000);
  };

  const handleEmailSend = (e) => {
    setSubmittedStatus("email");
    window.location.href = constructMailtoUrl();
    setTimeout(() => setSubmittedStatus(null), 4000);
  };

  return (
    <div className="contact-composer-card">
      <div className="contact-composer-header">
        <div className="contact-composer-badge">
          <span className="contact-composer-dot" />
          <span>INSTANT HELPDESK COMPOSER</span>
        </div>
        <h3 className="contact-composer-title">Send a Direct Message</h3>
        <p className="contact-composer-subtitle">
          Fill in your details below to instantly open a pre-formatted chat with founder Om Vilas Shinde via WhatsApp or Email.
        </p>
      </div>

      <form
        className="contact-composer-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleWhatsAppSend(e);
        }}
      >
        {/* Topic Selector */}
        <div className="contact-form-group">
          <label className="contact-form-label" htmlFor="inquiryType">
            What can we assist you with? <span className="text-emerald-600">*</span>
          </label>
          <div className="contact-topic-chips" role="radiogroup" aria-label="Inquiry Type">
            {INQUIRY_TYPES.map((type) => {
              const isSelected = formData.inquiryType === type.id;
              return (
                <button
                  type="button"
                  key={type.id}
                  className={`contact-topic-chip ${isSelected ? "active" : ""}`}
                  onClick={() => setFormData((prev) => ({ ...prev, inquiryType: type.id }))}
                  aria-checked={isSelected}
                  role="radio"
                >
                  <span className="contact-chip-emoji">{type.emoji}</span>
                  <span className="contact-chip-text">{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Name and Phone Inputs */}
        <div className="contact-form-row">
          <div className="contact-form-group">
            <label className="contact-form-label" htmlFor="contact-name">
              Your Name / Business Name <span className="text-emerald-600">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              placeholder="e.g. Ramesh Patel / Sai Dhaba"
              value={formData.name}
              onChange={handleChange}
              className="contact-form-input"
              required
            />
          </div>

          <div className="contact-form-group">
            <label className="contact-form-label" htmlFor="contact-phone">
              WhatsApp / Phone Number <span className="text-emerald-600">*</span>
            </label>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              placeholder="e.g. 9876543210"
              value={formData.phone}
              onChange={handleChange}
              className="contact-form-input"
              required
            />
          </div>
        </div>

        {/* Email Input (Optional) */}
        <div className="contact-form-group">
          <label className="contact-form-label" htmlFor="contact-email">
            Email Address <span className="text-slate-400 font-normal">(Optional for email confirmation)</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            placeholder="e.g. yourname@gmail.com"
            value={formData.email}
            onChange={handleChange}
            className="contact-form-input"
          />
        </div>

        {/* Message Textarea */}
        <div className="contact-form-group">
          <label className="contact-form-label" htmlFor="contact-message">
            Your Message or Inquiry Details <span className="text-emerald-600">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            placeholder="Tell us about your business, the listing you wish to add/edit, or how we can help..."
            value={formData.message}
            onChange={handleChange}
            className="contact-form-textarea"
            required
          />
        </div>

        {/* Action Buttons */}
        <div className="contact-composer-actions">
          <button
            type="button"
            onClick={handleWhatsAppSend}
            className="contact-btn-wa-submit group"
            title="Send pre-formatted message via WhatsApp"
          >
            <WhatsAppIcon className="w-4 h-4 text-white shrink-0 group-hover:scale-110 transition-transform" />
            <span>Chat via WhatsApp (+91 9373545169)</span>
          </button>

          <button
            type="button"
            onClick={handleEmailSend}
            className="contact-btn-email-submit"
            title="Open email composer with pre-filled message"
          >
            <Mail className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Send Direct Email</span>
          </button>
        </div>

        {/* Submission Confirmation Indicator */}
        {submittedStatus && (
          <div className="contact-form-feedback animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {submittedStatus === "whatsapp"
                ? "Opening WhatsApp chat with your inquiry..."
                : "Opening your email composer..."}
            </span>
          </div>
        )}
      </form>

      {/* Quick Clipboard Copy Section */}
      <div className="contact-quick-copy-bar">
        <span className="contact-copy-label">Prefer to copy contact details?</span>
        <div className="contact-copy-chips">
          <button
            type="button"
            onClick={() => handleCopy(founderPhoneFormatted, "phone")}
            className="contact-copy-chip"
            title="Copy Phone Number"
          >
            {copiedField === "phone" ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>{founderPhoneFormatted}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy(founderEmail, "email")}
            className="contact-copy-chip"
            title="Copy Email Address"
          >
            {copiedField === "email" ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>{founderEmail}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
