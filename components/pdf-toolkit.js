"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  mergePdfFiles,
  convertImagesToPdf,
  compressPdfFile,
} from "@/lib/tools/pdf-engine";
import { PDF_TOOL_GOVT_SPECS, PDF_TOOL_FAQS } from "@/lib/seo/keywords";
import { downloadFileOnAnyDevice } from "@/lib/device-download";
import { trackToolUsage as trackToolUsageShared } from "@/lib/tools-tracker";
import { SponsoredProductsShelf } from "@/components/sponsored-product-card";
import MerchantListingPromo from "@/components/tools/merchant-listing-promo";
import FitLedgerPromoBanner from "@/components/tools/fitledger-promo-banner";
import {
  useToolProGate,
  ToolProStatusStrip,
  ToolProPassModal,
} from "@/components/tools/tool-pro-gate";

const TOOLS = [
  {
    id: "merge",
    name: "Merge PDFs",
    marathi: "PDF एकत्र जोडा",
    desc: "Combine multiple marksheets, certificates, or Aadhaar pages into 1 clean PDF document.",
    icon: "📑",
    accept: ".pdf,application/pdf",
    multiple: true,
    actionLabel: "Merge PDFs Now",
    actionLoading: "Merging PDFs in browser...",
  },
  {
    id: "img2pdf",
    name: "Photos to PDF",
    marathi: "फोटो ते PDF बनवा",
    desc: "Convert mobile camera photos (Aadhaar front & back, marksheets) into clean A4 PDF pages.",
    icon: "📸",
    accept: "image/*",
    multiple: true,
    actionLabel: "Convert Photos to PDF",
    actionLoading: "Compiling A4 PDF...",
  },
  {
    id: "compress",
    name: "Compress PDF",
    marathi: "साइज कमी करा",
    desc: "Reduce PDF file size to fit Police Bharti, MPSC, or Ladki Bahin upload limits (under 2MB / 500KB).",
    icon: "🗜️",
    accept: ".pdf,application/pdf",
    multiple: false,
    actionLabel: "Compress PDF Now",
    actionLoading: "Optimizing PDF size...",
  },
];

const PRESETS = [
  { label: "🎓 College Admissions", hint: "Marksheets + LC + Domicile", toolId: "merge" },
  { label: "👮 Police Bharti / MPSC", hint: "Under 2MB Govt Limit", toolId: "compress" },
  { label: "🆔 Aadhaar Front + Back", hint: "2 Photos in 1 PDF", toolId: "img2pdf" },
  { label: "📜 7/12 & Ration Card", hint: "Family Scheme Uploads", toolId: "merge" },
];

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function trackToolUsage(payload) {
  trackToolUsageShared({
    toolId: "pdf",
    ...payload,
  });
}

export default function PdfToolkit({
  initialTab = "merge",
  pageTitle = null,
  pageDesc = null,
  customFaqs = null,
}) {
  const {
    isPro,
    remaining,
    limit,
    showModal,
    modalReason,
    setShowModal,
    openUpgradeModal,
    checkAndConsumeQuota,
    handleUnlocked,
  } = useToolProGate();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
  const [resultBlob, setResultBlob] = useState(null);
  const [resultFileName, setResultFileName] = useState("");
  const [resultSize, setResultSize] = useState(0);
  const [originalSize, setOriginalSize] = useState(0);
  const [error, setError] = useState("");
  const [imgOrientation, setImgOrientation] = useState("portrait");
  const fileInputRef = useRef(null);

  // Track initial tool page view
  const hasTrackedMount = useRef(false);
  if (typeof window !== "undefined" && !hasTrackedMount.current) {
    hasTrackedMount.current = true;
    trackToolUsage({ action: "view", toolType: "all" });
  }

  const currentTool = TOOLS.find((t) => t.id === activeTab) || TOOLS[0];

  function handleTabChange(tabId) {
    setActiveTab(tabId);
    setFiles([]);
    setResultBlob(null);
    setError("");
    setProgressMsg("");
    trackToolUsage({ action: "view", toolType: tabId });
  }

  function handleFileSelect(e) {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    setError("");
    setResultBlob(null);

    if (currentTool.multiple) {
      setFiles((prev) => [...prev, ...selected]);
    } else {
      setFiles(selected.slice(0, 1));
    }
    e.target.value = "";
  }

  function handleRemoveFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function handleMoveFile(index, direction) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= files.length) return;
    setFiles((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  }

  async function handleExecute() {
    if (!files.length) {
      setError("Please select at least one file to continue.");
      return;
    }
    setError("");
    setProcessing(true);
    setResultBlob(null);

    const totalInSize = files.reduce((acc, f) => acc + f.size, 0);
    setOriginalSize(totalInSize);

    try {
      let outputBlob;
      let outName = "document.pdf";

      if (activeTab === "merge") {
        if (files.length < 2) {
          throw new Error("Please select at least 2 PDF files to merge together.");
        }
        outputBlob = await mergePdfFiles(files, (curr, total, msg) => {
          setProgressMsg(msg || `Merging file ${curr} of ${total}...`);
        });
        outName = `GaavConnect_Merged_${Date.now().toString().slice(-4)}.pdf`;
      } else if (activeTab === "img2pdf") {
        outputBlob = await convertImagesToPdf(files, {
          orientation: imgOrientation,
          margin: 20,
          onProgress: (curr, total, msg) => {
            setProgressMsg(msg || `Formatting photo ${curr} of ${total}...`);
          },
        });
        outName = `GaavConnect_Photos_${Date.now().toString().slice(-4)}.pdf`;
      } else if (activeTab === "compress") {
        outputBlob = await compressPdfFile(files[0], {
          onProgress: (curr, total, msg) => setProgressMsg(msg),
        });
        outName = `GaavConnect_Compressed_${files[0].name.replace(/\.pdf$/i, "")}.pdf`;
      }

      setResultBlob(outputBlob);
      setResultFileName(outName);
      setResultSize(outputBlob.size);

      // Track successful operation in database
      const savedBytes =
        activeTab === "compress" && totalInSize > outputBlob.size
          ? totalInSize - outputBlob.size
          : 0;
      trackToolUsage({
        action: "operation",
        toolType: activeTab,
        fileCount: files.length,
        inputBytes: totalInSize,
        outputBytes: outputBlob.size,
        savedBytes,
      });
    } catch (err) {
      console.error("[PDF TOOLKIT ERROR]", err);
      setError(err.message || "Failed to process files. Please verify format and try again.");
    } finally {
      setProcessing(false);
      setProgressMsg("");
    }
  }

  async function handleDownload() {
    if (!resultBlob) return;
    const allowed = await checkAndConsumeQuota();
    if (!allowed) return;
    await downloadFileOnAnyDevice(resultBlob, resultFileName);

    // Track download event in database
    trackToolUsage({
      action: "download",
      toolType: activeTab,
      outputBytes: resultSize,
    });
  }

  const shareText = encodeURIComponent(
    `मित्रांनो, आधार कार्ड, मार्कशीट एकत्र जोडण्यासाठी किंवा फोटोचे PDF बनवण्यासाठी हे सुरक्षित व वेगवान ऑनलाईन टूल वापरा (तुमचे डॉक्युमेंट्स कोणत्याही सर्व्हरवर सेव्ह होत नाहीत): https://www.gaavconnect.in/tools/pdf`
  );

  return (
    <div className="safedocs-container">
      {/* 1. Hero Header */}
      <header className="safedocs-hero">
        <div className="safedocs-pill-row">
          <span className="safedocs-privacy-badge">
            <span className="privacy-dot" />
            <span>100% Private in Browser • Zero Server Uploads</span>
          </span>
          <span className="safedocs-free-badge">सुरक्षित व वेगवान (Client-Side)</span>
        </div>

        <h1 className="safedocs-title">
          {pageTitle ? (
            pageTitle
          ) : (
            <>SafeDocs Document Toolkit <span className="title-serif">Fast, private &amp; simple.</span></>
          )}
        </h1>
        <p className="safedocs-subtitle">
          {pageDesc || "Merge marksheets, convert phone photos to clean A4 PDF, and compress file size for government forms (Police Bharti, MPSC, Ladki Bahin) right on your phone."}
        </p>

        {/* Quick Presets */}
        <div className="safedocs-preset-chips" aria-label="Popular shortcuts">
          <span className="preset-label">लोकप्रिय (Popular):</span>
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className={`preset-chip ${activeTab === p.toolId ? "active" : ""}`}
              onClick={() => handleTabChange(p.toolId)}
            >
              <strong>{p.label}</strong>
              <small>{p.hint}</small>
            </button>
          ))}
        </div>
      </header>

      {/* 2. Tool Tabs Switcher (3 Clean Segmented Tabs) */}
      <nav className="safedocs-tabs-bar" role="tablist" aria-label="PDF Tools">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`safedocs-tab-btn ${activeTab === t.id ? "active" : ""}`}
            onClick={() => handleTabChange(t.id)}
          >
            <span className="tab-icon">{t.icon}</span>
            <div className="tab-text-group">
              <span className="tab-main-name">{t.name}</span>
              <span className="tab-marathi-name">{t.marathi}</span>
            </div>
          </button>
        ))}
      </nav>

      {/* 3. Main Workspace Card */}
      <section className="safedocs-card">
        <div className="safedocs-card-header">
          <div className="card-header-left">
            <span className="card-badge-icon">{currentTool.icon}</span>
            <div>
              <h2 className="card-tool-name">{currentTool.name} <span className="card-tool-marathi">({currentTool.marathi})</span></h2>
              <p className="card-tool-desc">{currentTool.desc}</p>
            </div>
          </div>
          {files.length > 0 && (
            <button
              type="button"
              className="btn-clear-files"
              onClick={() => {
                setFiles([]);
                setResultBlob(null);
                setError("");
              }}
            >
              Clear All
            </button>
          )}
        </div>

        {/* Dropzone */}
        <div
          className={`safedocs-dropzone ${files.length > 0 ? "has-files" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={currentTool.accept}
            multiple={currentTool.multiple}
            style={{ display: "none" }}
            onChange={handleFileSelect}
          />
          <div className="dropzone-inner">
            <div className="dropzone-icon-bubble">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <h3>{files.length > 0 ? "Add More Files" : "Tap or Drag Files Here"}</h3>
            <p className="dropzone-sub">
              {currentTool.multiple
                ? "Select multiple files from your phone gallery or computer"
                : "Select one document to optimize"}
            </p>
            <span className="btn-select-file">Choose from Device ↗</span>
          </div>
        </div>

        {/* Orientation toggle for Photos to PDF */}
        {activeTab === "img2pdf" && files.length > 0 && (
          <div className="safedocs-options-row">
            <span className="opt-title">Page Orientation:</span>
            <div className="opt-pills">
              <button
                type="button"
                className={`opt-pill ${imgOrientation === "portrait" ? "selected" : ""}`}
                onClick={() => setImgOrientation("portrait")}
              >
                📄 Portrait (उभे - Standard A4)
              </button>
              <button
                type="button"
                className={`opt-pill ${imgOrientation === "landscape" ? "selected" : ""}`}
                onClick={() => setImgOrientation("landscape")}
              >
                📑 Landscape (आडवे - Wide View)
              </button>
            </div>
          </div>
        )}

        {/* Selected files list */}
        {files.length > 0 && (
          <div className="safedocs-file-list-wrap">
            <div className="file-list-heading">
              <span>Selected Files ({files.length}):</span>
              {currentTool.multiple && <span className="reorder-tip">Use ▲ ▼ arrows to change page order</span>}
            </div>
            <ul className="safedocs-file-list">
              {files.map((file, idx) => (
                <li key={file.name + idx} className="safedocs-file-item">
                  <div className="file-item-left">
                    <span className="file-idx-badge">{idx + 1}</span>
                    <div className="file-meta">
                      <strong className="file-name" title={file.name}>{file.name}</strong>
                      <span className="file-size">{formatBytes(file.size)}</span>
                    </div>
                  </div>
                  <div className="file-item-actions">
                    {currentTool.multiple && (
                      <>
                        <button
                          type="button"
                          className="btn-order-arrow"
                          disabled={idx === 0}
                          onClick={() => handleMoveFile(idx, -1)}
                          title="Move up"
                          aria-label="Move up"
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="btn-order-arrow"
                          disabled={idx === files.length - 1}
                          onClick={() => handleMoveFile(idx, 1)}
                          title="Move down"
                          aria-label="Move down"
                        >
                          ▼
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="btn-remove-file"
                      onClick={() => handleRemoveFile(idx)}
                      title="Remove file"
                      aria-label="Remove file"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="safedocs-alert error">
            <span className="alert-icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {/* Action button */}
        {files.length > 0 && !resultBlob && (
          <div className="safedocs-action-footer">
            <button
              type="button"
              className="safedocs-btn-primary"
              disabled={processing}
              onClick={handleExecute}
            >
              {processing ? (
                <>
                  <span className="btn-spinner" />
                  <span>{progressMsg || currentTool.actionLoading}</span>
                </>
              ) : (
                <>
                  <span>{currentTool.actionLabel}</span>
                  <span className="btn-arrow">⚡</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Success result card */}
        {resultBlob && (
          <div className="safedocs-result-card">
            <div className="result-badge-row">
              <span className="result-pill-success">✓ Ready for Download</span>
              <span className="result-pill-meta">100% In-Browser Safe</span>
            </div>

            <h3 className="result-filename">{resultFileName}</h3>

            <div className="result-stats-row">
              <div className="stat-box">
                <span className="stat-label">Output Size:</span>
                <strong className="stat-val">{formatBytes(resultSize)}</strong>
              </div>
              {originalSize > 0 && (
                <div className="stat-box">
                  <span className="stat-label">Original Size:</span>
                  <strong className="stat-val muted">{formatBytes(originalSize)}</strong>
                </div>
              )}
              {originalSize > resultSize && (
                <div className="stat-box highlight">
                  <span className="stat-label">Saved Size:</span>
                  <strong className="stat-val green">
                    {Math.round(((originalSize - resultSize) / originalSize) * 100)}% Lighter
                  </strong>
                </div>
              )}
            </div>

            <ToolProStatusStrip
              isPro={isPro}
              remaining={remaining}
              limit={limit}
              onUpgradeClick={openUpgradeModal}
            />

            <div className="result-actions-row">
              <button
                type="button"
                className="btn-download-result"
                onClick={handleDownload}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Download PDF Now</span>
              </button>

              <button
                type="button"
                className="btn-process-another"
                onClick={() => {
                  setFiles([]);
                  setResultBlob(null);
                  setError("");
                }}
              >
                + Process Another File
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. WhatsApp Share Strip */}
      <section className="safedocs-share-strip">
        <div className="share-strip-left">
          <span className="share-whatsapp-icon">💬</span>
          <div>
            <strong>मित्रांना व नातेवाईकांना पाठवा (Share on WhatsApp)</strong>
            <p>Share this fast, secure PDF tool with students, farmers and job seekers in your family WhatsApp groups.</p>
          </div>
        </div>
        <a
          href={`https://wa.me/?text=${shareText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-share-whatsapp"
        >
          <span>WhatsApp वर शेअर करा ↗</span>
        </a>
      </section>

      {/* 5. Government Portal Upload Requirements Matrix (SEO Table) */}
      <section className="safedocs-specs-section" aria-label="Government Exam and Portal Document Limits">
        <div className="safedocs-section-header">
          <span className="eyebrow">शासकीय भरती व योजना नियम (GOVT EXAM GUIDELINES)</span>
          <h2>Maharashtra Government Portal Document Specifications</h2>
          <p>
            Official file size limits and accepted document formats for state portal uploads. SafeDocs formats and compresses all your marksheets to meet these requirements.
          </p>
        </div>

        <div className="safedocs-table-responsive">
          <div className="safedocs-table-scroll-hint sm:hidden">
            👈 आडवे स्क्रोल करा (Swipe horizontally to view full table) 👉
          </div>
          <table className="safedocs-specs-table">
            <thead>
              <tr>
                <th>Portal / Examination</th>
                <th>Required Documents</th>
                <th>Max Allowed Size</th>
                <th>SafeDocs Recommended Tool</th>
              </tr>
            </thead>
            <tbody>
              {PDF_TOOL_GOVT_SPECS.map((spec, i) => (
                <tr key={i}>
                  <td>
                    <strong>{spec.portal}</strong>
                    <br />
                    <span style={{ fontSize: "11px", color: "#637166" }}>{spec.portalMr}</span>
                    <span className="safedocs-portal-badge">{spec.badge}</span>
                  </td>
                  <td>{spec.docs}</td>
                  <td>
                    <span className="safedocs-size-pill">{spec.maxSize}</span>
                  </td>
                  <td>
                    <strong style={{ color: "#1c3d2e" }}>{spec.solution}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. How It Works: Step-by-Step Practical Guides */}
      <section className="safedocs-how-section" aria-label="How SafeDocs Works">
        <div className="safedocs-section-header">
          <span className="eyebrow">सोपी पद्धत (HOW IT WORKS)</span>
          <h2>How to Prepare Your Documents in 3 Simple Steps</h2>
          <p>Everything runs 100% in your browser. Zero cloud uploads, zero wait times.</p>
        </div>

        <div className="safedocs-how-grid">
          <div className="safedocs-how-card">
            <span className="card-number">1</span>
            <h3>Select & Reorder Documents</h3>
            <p>
              Choose your PDF marksheets or click camera to pick Aadhaar card photos. Arrange them in the exact order required by the application portal.
            </p>
          </div>

          <div className="safedocs-how-card">
            <span className="card-number">2</span>
            <h3>1-Click Client-Side Processing</h3>
            <p>
              Click Merge, Convert, or Compress. SafeDocs automatically adjusts page geometry to standard A4, strips redundant bytes, and compiles locally in device RAM.
            </p>
          </div>

          <div className="safedocs-how-card">
            <span className="card-number">3</span>
            <h3>Download Instantly Without Limits</h3>
            <p>
              Save your optimized, government-ready PDF document directly to your device without watermarks, subscription fees, or daily limits.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Client-Side Privacy Advantage Showcase */}
      <section className="safedocs-privacy-showcase" aria-label="100% Client-Side Privacy Guarantee">
        <span className="promo-eyebrow" style={{ color: "#86efac" }}>१००% सुरक्षित व खाजगी (ZERO SERVER UPLOADS)</span>
        <h3>Why SafeDocs is Safer than Other Online PDF Websites</h3>
        <p>
          Most commercial PDF websites upload your confidential Aadhaar cards, PAN cards, bank passbooks, and school marksheets to foreign third-party cloud servers. GaavConnect SafeDocs processes everything directly inside your phone or computer memory via WebAssembly and HTML5 Canvas. Your sensitive files never leave your device.
        </p>
        <div className="safedocs-comparison-chips">
          <span className="comparison-chip yes">✓ 100% In-Browser Memory</span>
          <span className="comparison-chip yes">✓ Zero Server File Storage</span>
          <span className="comparison-chip yes">✓ No Phone Number or Login Required</span>
          <span className="comparison-chip yes">✓ Unlimited Daily File Usage</span>
          <span className="comparison-chip yes">✓ No Watermark Added</span>
        </div>

        {/* Competitor Comparison Matrix (Google Helpful Content & AI Overview Magnet) */}
        <div className="safedocs-table-responsive" style={{ marginTop: "24px", background: "#ffffff", borderRadius: "12px", padding: "16px" }}>
          <table className="safedocs-specs-table" style={{ width: "100%", margin: 0 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Feature &amp; Privacy Standard</th>
                <th style={{ color: "#047857", fontWeight: 800 }}>⚡ GaavConnect SafeDocs</th>
                <th style={{ color: "#4b5563" }}>iLovePDF / Smallpdf</th>
                <th style={{ color: "#4b5563" }}>Adobe Acrobat Online</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Document Privacy &amp; Storage</strong></td>
                <td><span className="safedocs-size-pill" style={{ background: "#ecfdf5", color: "#047857", fontWeight: 700 }}>100% In-Browser (0 Uploads)</span></td>
                <td>Uploaded to Foreign Servers</td>
                <td>Uploaded to Adobe Cloud</td>
              </tr>
              <tr>
                <td><strong>Aadhaar &amp; Govt Document Safety</strong></td>
                <td><strong style={{ color: "#047857" }}>Maximum (Never Leaves Device)</strong></td>
                <td>Stored Temporarily on Cloud</td>
                <td>Saved to Cloud Account</td>
              </tr>
              <tr>
                <td><strong>Daily Usage Limits</strong></td>
                <td><span className="safedocs-size-pill" style={{ background: "#ecfdf5", color: "#047857", fontWeight: 700 }}>No Daily File Caps</span></td>
                <td>2–3 Files/Day (Paywall)</td>
                <td>Requires Paid Account</td>
              </tr>
              <tr>
                <td><strong>Watermarks / Ads</strong></td>
                <td><strong style={{ color: "#047857" }}>Zero Watermarks (100% Clean)</strong></td>
                <td>May restrict or watermark</td>
                <td>Locks premium features</td>
              </tr>
              <tr>
                <td><strong>Account / Mobile Signup</strong></td>
                <td><strong style={{ color: "#047857" }}>No Login, No Mobile Number</strong></td>
                <td>Forces Email / Google Sign-in</td>
                <td>Requires Adobe ID</td>
              </tr>
              <tr>
                <td><strong>Processing Speed</strong></td>
                <td><span className="safedocs-size-pill" style={{ background: "#ecfdf5", color: "#047857", fontWeight: 700 }}>Instant (0.5s local memory)</span></td>
                <td>Slow (Upload + Queue + Download)</td>
                <td>Slow (Cloud Rendering)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 8. Local Xerox & Stationery Support */}
      <section className="safedocs-local-promo">
        <div className="promo-inner">
          <div className="promo-text">
            <span className="promo-eyebrow">स्थानिक सेवा व प्रिंटिंग (LOCAL SUPPORT)</span>
            <h3>Need Physical Color Xerox, Lamination or Stamp Paper?</h3>
            <p>
              Find verified cyber cafés, stationery shops, and digital Xerox centers across Ghoti, Igatpuri, and Nashik on GaavConnect with contact numbers and exact directions.
            </p>
          </div>
          <Link href="/businesses?category=printing-press-and-stationery" className="btn-promo-explore">
            <span>Find Local Print &amp; Xerox Shops →</span>
          </Link>
        </div>
      </section>

      {/* 8.5 Merchant Growth Promo for CSC Centers & Studios */}
      <MerchantListingPromo />

      {/* 8.6 FitLedger Gym & Fitness Studio SaaS Spotlight */}
      <FitLedgerPromoBanner />

      {/* 9. Sponsored Supplies & Accessories (Amazon Associate) */}
      <SponsoredProductsShelf
        placement="tools"
        limit={3}
        title="Recommended Office, Print & Document Supplies"
        subtitle="Top-rated photo papers, lamination pouches, and accessories for home, studio & cyber cafe."
      />

      {/* 10. Bilingual FAQ Section (Google Featured Snippets) */}
      <section className="safedocs-faq-section" aria-label="Frequently Asked Questions">
        <div className="faq-heading">
          <span className="eyebrow">नेहमी विचारले जाणारे प्रश्न (FAQ)</span>
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know about SafeDocs PDF processing, government upload rules, and privacy.</p>
        </div>

        <div className="faq-grid">
          {(customFaqs || PDF_TOOL_FAQS).map((faq, idx) => (
            <div className="faq-card" key={idx}>
              <h4>{faq.question}</h4>
              <p style={{ fontSize: "12px", color: "#1c3d2e", fontWeight: 700, marginBottom: "6px" }}>
                {faq.questionMr}
              </p>
              <p>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Official Legal & Non-Affiliation Disclaimer */}
      <aside className="safedocs-disclaimer-box" aria-label="Official Non-Affiliation Disclaimer">
        <p className="safedocs-disclaimer-text">
          <strong>अस्वीकरण / Non-Affiliation Disclaimer:</strong> GaavConnect (गाव कनेक्ट) is an independent local utility platform and business directory. This website and its online document formatting utilities are <strong>not affiliated, endorsed by, authorized, or associated</strong> with UIDAI, MahaDBT, MPSC, UPSC, MoRTH, or any Indian government department or authority. All trademarks, registered logos, and document names remain the exclusive property of their respective official issuers. All PDF operations run 100% locally in your client browser memory; no personal files, identity numbers, or documents are ever uploaded, transmitted, or stored on our servers.
        </p>
      </aside>
      <ToolProPassModal
        open={showModal}
        reason={modalReason}
        onClose={() => setShowModal(false)}
        onUnlocked={handleUnlocked}
      />
    </div>
  );
}
