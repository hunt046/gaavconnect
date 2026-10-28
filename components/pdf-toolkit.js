"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  mergePdfFiles,
  convertImagesToPdf,
  compressPdfFile,
  convertDocxToPdf,
  convertPdfToDocx,
} from "@/lib/tools/pdf-engine";

const TOOLS = [
  {
    id: "merge",
    name: "Merge PDFs",
    marathi: "PDF एकत्र जोडा",
    desc: "Combine multiple marksheets, certificates, or Aadhaar pages into 1 single PDF.",
    icon: "📑",
    accept: ".pdf,application/pdf",
    multiple: true,
    actionLabel: "Merge PDFs Now",
    actionLoading: "Merging in browser...",
  },
  {
    id: "img2pdf",
    name: "Photos to PDF",
    marathi: "फोटो ते PDF बनवा",
    desc: "Convert mobile camera photos (JPG, PNG) into clean A4 portrait PDF pages.",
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
    desc: "Reduce PDF file size to fit Police Bharti, MPSC, or govt website upload limits (under 2MB / 500KB).",
    icon: "🗜️",
    accept: ".pdf,application/pdf",
    multiple: false,
    actionLabel: "Compress PDF Now",
    actionLoading: "Optimizing PDF size...",
  },
  {
    id: "word2pdf",
    name: "Word to PDF",
    marathi: "वर्ड ते पीडीएफ",
    desc: "Convert Microsoft Word (.docx) documents into clean, non-editable PDF format.",
    icon: "📝",
    accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    multiple: false,
    actionLabel: "Convert Word to PDF",
    actionLoading: "Converting Word doc...",
  },
  {
    id: "pdf2word",
    name: "PDF to Word",
    marathi: "पीडीएफ ते वर्ड",
    desc: "Extract text from PDF and convert it into an editable Microsoft Word (.docx) file.",
    icon: "📄",
    accept: ".pdf,application/pdf",
    multiple: false,
    actionLabel: "Convert PDF to Word",
    actionLoading: "Extracting Word text...",
  },
];

const PRESETS = [
  { label: "🎓 College Admissions", hint: "Marksheets + LC + Domicile" },
  { label: "👮 Police Bharti / MPSC", hint: "Under 2MB Govt Limit" },
  { label: "🆔 Aadhaar Front + Back", hint: "2 Photos in 1 PDF" },
  { label: "📜 7/12 & Ration Card", hint: "Family Scheme Uploads" },
];

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export default function PdfToolkit() {
  const [activeTab, setActiveTab] = useState("merge");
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

  const currentTool = TOOLS.find((t) => t.id === activeTab) || TOOLS[0];

  function handleTabChange(tabId) {
    setActiveTab(tabId);
    setFiles([]);
    setResultBlob(null);
    setError("");
    setProgressMsg("");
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
    // Reset file input so same file can be re-selected if needed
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
          throw new Error("Please select at least 2 PDF files to merge.");
        }
        outputBlob = await mergePdfFiles(files, (curr, total, name) => {
          setProgressMsg(`Processing ${curr} of ${total}: ${name}`);
        });
        outName = `GaavConnect_Merged_${Date.now().toString().slice(-4)}.pdf`;
      } else if (activeTab === "img2pdf") {
        outputBlob = await convertImagesToPdf(files, {
          orientation: imgOrientation,
          margin: 20,
          onProgress: (curr, total, name) => {
            setProgressMsg(`Formatting photo ${curr} of ${total}: ${name}`);
          },
        });
        outName = `GaavConnect_Photos_${Date.now().toString().slice(-4)}.pdf`;
      } else if (activeTab === "compress") {
        outputBlob = await compressPdfFile(files[0], {
          onProgress: (curr, total, msg) => setProgressMsg(msg),
        });
        outName = `GaavConnect_Compressed_${files[0].name.replace(/\.pdf$/i, "")}.pdf`;
      } else if (activeTab === "word2pdf") {
        outputBlob = await convertDocxToPdf(files[0], (curr, total, msg) => {
          setProgressMsg(msg);
        });
        outName = `${files[0].name.replace(/\.docx?$/i, "")}_GaavConnect.pdf`;
      } else if (activeTab === "pdf2word") {
        outputBlob = await convertPdfToDocx(files[0], (curr, total, msg) => {
          setProgressMsg(msg);
        });
        outName = `${files[0].name.replace(/\.pdf$/i, "")}_GaavConnect.docx`;
      }

      setResultBlob(outputBlob);
      setResultFileName(outName);
      setResultSize(outputBlob.size);
    } catch (err) {
      console.error("[PDF TOOLKIT ERROR]", err);
      setError(err.message || "Failed to process the files. Please check file format and try again.");
    } finally {
      setProcessing(false);
      setProgressMsg("");
    }
  }

  function handleDownload() {
    if (!resultBlob) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = resultFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  const shareText = encodeURIComponent(
    `मित्रांनो, आधार कार्ड, मार्कशीट एकत्र जोडण्यासाठी किंवा फोटोचे PDF बनवण्यासाठी हे सुरक्षित फ्री टूल वापरा (कोणत्याही सर्व्हरवर सेव्ह होत नाही): https://www.gaavconnect.in/tools/pdf`
  );

  return (
    <div className="safedocs-container">
      {/* 1. Header with Trust Badge */}
      <header className="safedocs-hero">
        <div className="safedocs-pill-row">
          <span className="safedocs-privacy-badge">
            <span className="privacy-dot" />
            <span>🔒 100% In-Browser Privacy — Zero Server Uploads</span>
          </span>
          <span className="safedocs-free-badge">मोफत व अमर्याद (Free Forever)</span>
        </div>

        <h1 className="safedocs-title">
          GaavConnect SafeDocs <span className="title-gradient">PDF Toolkit</span>
        </h1>
        <p className="safedocs-subtitle">
          Merge PDFs, convert camera photos to A4 PDF, compress file size, or convert Word documents. Fast, secure, and private on your phone without paying any cyber café fees.
        </p>

        {/* Quick Presets for Maharashtra Govt Forms */}
        <div className="safedocs-preset-chips">
          <span className="preset-label">लोकप्रिय उपयोग (Popular):</span>
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className="preset-chip"
              onClick={() => {
                if (p.label.includes("Aadhaar")) handleTabChange("img2pdf");
                else if (p.label.includes("Police")) handleTabChange("compress");
                else handleTabChange("merge");
              }}
            >
              <strong>{p.label}</strong>
              <span>({p.hint})</span>
            </button>
          ))}
        </div>
      </header>

      {/* 2. Tool Navigation Tabs */}
      <div className="safedocs-tabs-bar" role="tablist">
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
      </div>

      {/* 3. Main Active Tool Workspace */}
      <section className="safedocs-card">
        <div className="safedocs-card-header">
          <div className="card-header-left">
            <span className="card-badge-icon">{currentTool.icon}</span>
            <div>
              <h2 className="card-tool-name">{currentTool.name} ({currentTool.marathi})</h2>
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

        {/* File Dropzone / Picker */}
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
              {currentTool.multiple ? "Supports selecting multiple files at once" : "Select one document to process"}
            </p>
            <span className="btn-select-file">Choose from Phone / Computer ↗</span>
          </div>
        </div>

        {/* Optional Controls for Photos to PDF */}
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

        {/* Selected Files List with Re-order Controls */}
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
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="btn-order-arrow"
                          disabled={idx === files.length - 1}
                          onClick={() => handleMoveFile(idx, 1)}
                          title="Move down"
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
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Error Notification */}
        {error && (
          <div className="safedocs-alert error">
            <span className="alert-icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {/* Action Button */}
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

        {/* Success Result Download Card */}
        {resultBlob && (
          <div className="safedocs-result-card">
            <div className="result-badge-row">
              <span className="result-pill-success">✓ Ready for Download</span>
              <span className="result-pill-meta">100% Client-Side Safe</span>
            </div>

            <h3 className="result-filename">{resultFileName}</h3>

            <div className="result-stats-row">
              <div className="stat-box">
                <span className="stat-label">Output Size:</span>
                <strong className="stat-val">{formatBytes(resultSize)}</strong>
              </div>
              {originalSize > 0 && (
                <div className="stat-box">
                  <span className="stat-label">Original Input:</span>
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
                <span>Download {resultFileName.endsWith(".docx") ? "Word Document" : "PDF"} Now</span>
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
            <strong>मित्रांना व नातेवाईकांना मदत करा (Share on WhatsApp)</strong>
            <p>Share this free, secure PDF tool with students and family in your WhatsApp groups.</p>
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

      {/* 5. Local Discovery Cross-Promotion Strip */}
      <section className="safedocs-local-promo">
        <div className="promo-inner">
          <div className="promo-text">
            <span className="promo-eyebrow">स्थानिक सेवा व प्रिंटिंग (LOCAL SUPPORT)</span>
            <h3>Need Physical Color Xerox, Lamination or Online Form Assistance?</h3>
            <p>
              Find verified cyber cafés, stationery shops, and digital service centers across Ghoti, Igatpuri, and Nashik on GaavConnect with zero commission.
            </p>
          </div>
          <Link href="/categories/services-repairs" className="btn-promo-explore">
            <span>Find Local Xerox Shops →</span>
          </Link>
        </div>
      </section>

      {/* 6. Comprehensive Bilingual FAQ Section for High SEO */}
      <section className="safedocs-faq-section">
        <div className="faq-heading">
          <span className="eyebrow">नेहमी विचारले जाणारे प्रश्न (FAQ)</span>
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know about GaavConnect SafeDocs security and limits.</p>
        </div>

        <div className="faq-grid">
          <div className="faq-card">
            <h4>🔒 Are my Aadhaar cards or personal documents saved on your server?</h4>
            <p>
              <strong>No, never!</strong> All file conversions, photo scaling, and PDF merging happen 100% inside your mobile phone or computer browser memory using client-side JavaScript. Your sensitive documents never leave your device and are never uploaded to any cloud.
            </p>
          </div>

          <div className="faq-card">
            <h4>🎓 Can I use this for Police Bharti and MPSC exam uploads?</h4>
            <p>
              Yes! State government exam portals (like Police Bharti, MPSC, Mahadbt, and Staff Selection Commission) frequently require marksheets and caste certificates combined in one single PDF under 2MB. SafeDocs formats everything to standard A4 specifications ready for portal upload.
            </p>
          </div>

          <div className="faq-card">
            <h4>💰 Is there any payment, subscription, or limit like iLovePDF?</h4>
            <p>
              No. GaavConnect SafeDocs is 100% free forever without any daily quotas, subscription popups, or watermarks on your generated documents.
            </p>
          </div>

          <div className="faq-card">
            <h4>📱 Does this work on Android phones and iPhones?</h4>
            <p>
              Yes, perfectly. It is optimized for mobile touchscreens, Android Google Chrome, and iOS Safari. You can directly pick photos from your mobile camera or gallery.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
