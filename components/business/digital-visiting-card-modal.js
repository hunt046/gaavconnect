"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, MapPin, MessageCircle, Phone, QrCode, Share2, ShieldCheck, Sparkles, X } from "lucide-react";
import { getBusinessWhatsAppUrl, openBusinessWhatsAppShare } from "@/lib/business/whatsapp-share";
import { toDomainImageUrl } from "@/lib/cloudinary/url";

export function DigitalVisitingCardModal({ open, onClose, item, title, profileUrl, isPaidMember, isFeaturedListing }) {
  const [qrSvg, setQrSvg] = useState("");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const canonicalUrl =
    profileUrl ||
    `https://www.gaavconnect.in/businesses/${item?.slug || ""}`;

  useEffect(() => {
    if (!open || !canonicalUrl) return;
    let active = true;
    QRCode.toString(canonicalUrl, {
      type: "svg",
      width: 220,
      margin: 1,
      color: {
        dark: "#132c20",
        light: "#ffffff",
      },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {});

    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      active = false;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, canonicalUrl, onClose]);

  if (!open) return null;

  function handleDownloadQr() {
    if (!qrSvg || typeof document === "undefined") return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item?.slug || "business"}-gaavconnect-qr.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center bg-slate-950/70 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="digital-card-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
              <QrCode className="h-4 w-4" />
            </span>
            <div>
              <h3 id="digital-card-modal-title" className="text-sm font-extrabold text-slate-900">
                Digital Visiting Card &amp; QR
              </h3>
              <p className="text-[11px] text-slate-500">Scan to open website instantly</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close digital card"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Branded Card Surface */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10261b] via-[#1c3d2e] to-[#0d2017] p-5 text-white shadow-xl border border-[#d8ed91]/25">
            <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#d8ed91]/15 blur-2xl" />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  {isPaidMember && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#d8ed91]/20 border border-[#d8ed91]/40 px-2 py-0.5 text-[10px] font-extrabold text-[#d8ed91]">
                      <ShieldCheck className="h-3 w-3" /> Verified Partner
                    </span>
                  )}
                  {isFeaturedListing && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-200">
                      <Sparkles className="h-3 w-3" /> Spotlight
                    </span>
                  )}
                </div>
                <h4 className="text-lg font-black leading-snug text-white">{title}</h4>
                {item?.location?.name && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-emerald-100/85">
                    <MapPin className="h-3.5 w-3.5 text-[#d8ed91] shrink-0" />
                    <span>{item.location.name}, Maharashtra</span>
                  </p>
                )}
              </div>
              {item?.logo?.url && (
                <img
                  src={toDomainImageUrl(item.logo.url)}
                  alt={title}
                  className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1 shadow-md"
                />
              )}
            </div>

            {/* White QR Container */}
            <div className="mt-4 flex flex-col items-center rounded-2xl bg-white p-4 text-slate-900 shadow-inner">
              {qrSvg ? (
                <div
                  className="w-[170px] h-[170px] flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
              ) : (
                <div className="h-[170px] w-[170px] animate-pulse rounded-xl bg-slate-100" />
              )}
              <p className="mt-2 text-[11px] font-bold text-slate-500 text-center break-all">
                {canonicalUrl.replace(/^https?:\/\//, "")}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-100/90">
              {item?.contact?.phone && (
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Phone className="h-3 w-3 text-[#d8ed91]" />
                  {item.contact.phone}
                </span>
              )}
              {item?.contact?.whatsapp && (
                <a
                  href={getBusinessWhatsAppUrl(item.contact.whatsapp, title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#d8ed91] hover:underline"
                >
                  <MessageCircle className="h-3 w-3" /> WhatsApp Direct
                </a>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={!qrSvg}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1c3d2e] hover:bg-[#132c20] px-3.5 py-2.5 text-xs font-extrabold text-white transition cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Save QR SVG</span>
            </button>
            <button
              type="button"
              onClick={() => openBusinessWhatsAppShare(item)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2.5 text-xs font-extrabold text-emerald-900 transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share Card</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (navigator?.clipboard) {
                navigator.clipboard.writeText(canonicalUrl);
                setCopiedUrl(true);
                setTimeout(() => setCopiedUrl(false), 2000);
              }
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition cursor-pointer"
          >
            {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedUrl ? "Website Link Copied!" : "Copy Business Website Link"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
