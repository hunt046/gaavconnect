"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  Code2,
  GraduationCap,
  Lightbulb,
  Loader2,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";

const WHATSAPP_NUMBER = "919373545169";
const PHONE_TEL = "+919373545169";
const PHONE_DISPLAY = "+91 93735 45169";
const SESSION_KEY = "gc_college_proj_modal_v1";

const DEGREES = ["BCS / BSc CS", "BCA", "MSc / MCS", "MCA", "BE / BTech"];
const TEAM_MODES = ["Solo", "Duo (2 Members)", "Group"];
const IDEA_TRACKS = [
  { id: "our_idea", label: "Our Idea + Full Code" },
  { id: "your_idea", label: "Your Idea → Our Code" },
];
const CUSTOM_TECH_OPTION = "Custom Language / Tech Stack";

const DOMAINS = [
  "Full-Stack Web (Next.js / MERN)",
  "AI / ML / Chatbot / GenAI",
  "Python / Java / Spring / PHP",
  "Mobile App (Android / Flutter / React Native)",
  CUSTOM_TECH_OPTION,
];

function isValidIndianMobile(raw) {
  const digits = String(raw || "").replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(digits)) return false;
  if (/^(\d)\1{9}$/.test(digits) || digits === "9876543210") return false;
  return true;
}

/**
 * High-intent final-year college project showcase modal across all /tools pages.
 * Triggers 2.5 seconds after landing and supports both Admin Lead submission and instant WhatsApp.
 */
export default function CollegeProjectModal() {
  const pathname = usePathname() || "/tools";
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [degree, setDegree] = useState("BCS / BSc CS");
  const [teamMode, setTeamMode] = useState("Solo");
  const [ideaTrack, setIdeaTrack] = useState("our_idea");
  const [domain, setDomain] = useState("Full-Stack Web (Next.js / MERN)");
  const [customLanguage, setCustomLanguage] = useState("");
  const [topic, setTopic] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "seen") {
        return;
      }
    } catch {
      // Ignore storage restrictions
    }

    const timer = setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem(SESSION_KEY, "seen");
      } catch {
        // Ignore storage restrictions
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const selectedTrackLabel =
    IDEA_TRACKS.find((item) => item.id === ideaTrack)?.label || "Our Idea + Full Code";
  const effectiveDomain =
    domain === CUSTOM_TECH_OPTION
      ? customLanguage.trim()
        ? `Custom: ${customLanguage.trim()}`
        : CUSTOM_TECH_OPTION
      : domain;

  const whatsappMessage = [
    "Hi Om! I need a Final-Year College Project inquiry from GaavConnect Tools.",
    name.trim() ? `Name: ${name.trim()}` : null,
    phone.trim() ? `Phone: ${phone.trim()}` : null,
    `Course: ${degree}`,
    `Team Format: ${teamMode}`,
    `Preference: ${selectedTrackLabel}`,
    `Project Type: ${effectiveDomain}`,
    topic.trim() ? `Topic / Idea: ${topic.trim()}` : null,
    `Page: ${pathname}`,
    "Please share project ideas, demo & complete details.",
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "seen");
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setError("");
    if (domain === CUSTOM_TECH_OPTION && customLanguage.trim().length < 2) {
      setError("Please type your custom language or tech stack (e.g. Flutter, C#, Go, IoT).");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!isValidIndianMobile(phone)) {
      setError("Please enter a valid 10-digit Indian WhatsApp / mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/college-projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          degree,
          teamMode,
          ideaTrack: selectedTrackLabel,
          domain: effectiveDomain,
          topic: topic.trim(),
          sourcePath: pathname,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to submit request. Please try again.");
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
      setSubmitted(true);
    } catch {
      setError("Network error. Please try again or tap WhatsApp directly.");
      setSubmitting(false);
    }
  };

  const handleDirectWhatsAppClick = () => {
    // If student already entered name and valid phone, save lead to Admin Panel in background too
    if (!submitted && name.trim().length >= 2 && isValidIndianMobile(phone)) {
      fetch("/api/college-projects", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          degree,
          teamMode,
          ideaTrack: selectedTrackLabel,
          domain: effectiveDomain,
          topic: topic.trim(),
          sourcePath: pathname,
        }),
      }).catch(() => {});
    }
    handleClose();
  };

  return (
    <>
      {/* Persistent Floating Pill when modal is closed */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-[#d8ed91]/45 bg-[#07120c] px-3.5 sm:px-4 py-2.5 text-xs font-extrabold text-[#d8ed91] shadow-2xl transition hover:scale-105 cursor-pointer"
          aria-label="Open Final-Year College Projects Inquiry"
        >
          <GraduationCap className="h-4 w-4 shrink-0 text-[#d8ed91]" />
          <span className="truncate">Final-Year College Projects (BCS / BCA / MCA)</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Final-Year College Projects for BCS, BCA, MSc and MCA"
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl border border-emerald-900/40 bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close college project modal"
              className="sticky sm:absolute right-3 top-3 float-right sm:float-none z-10 rounded-full bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-950 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left High-Trust Value Column */}
              <div className="md:col-span-5 flex flex-col justify-between bg-[#07120c] p-5 sm:p-6 text-white">
                <div>
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-950/80 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#d8ed91]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Final-Year &amp; Sem Projects</span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-extrabold leading-snug text-white">
                    BCS, BCA, MSc, MCA &amp; BTech Projects — Built Ready for Viva
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    All project types: <strong className="text-[#d8ed91]">Full-Stack Web, AI / ML, GenAI Agents, Python, Java &amp; Mobile Apps</strong> — built cleanly for{" "}
                    <strong className="text-white">Solo, Duo, or Group</strong> submissions.
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/60 p-2.5">
                      <Lightbulb className="h-3.5 w-3.5 text-[#d8ed91] mb-1" />
                      <div className="font-extrabold text-white">Your Idea</div>
                      <div className="text-slate-300">Our complete code</div>
                    </div>
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/60 p-2.5">
                      <Code2 className="h-3.5 w-3.5 text-[#d8ed91] mb-1" />
                      <div className="font-extrabold text-white">Our Idea + Code</div>
                      <div className="text-slate-300">Trending AI &amp; Web</div>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs text-slate-200">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91] mt-0.5" />
                      <span>100% Working Source Code + Database Setup</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91] mt-0.5" />
                      <span>Synopsis, Blackbook Report &amp; Viva PPT Ready</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8ed91] mt-0.5" />
                      <span>Live Hosting + 1-on-1 Code &amp; Viva Walkthrough</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-950/50 p-3 text-[11px] text-slate-200 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#d8ed91]" />
                  <span>Fast delivery before submission deadlines — submit or WhatsApp directly.</span>
                </div>
              </div>

              {/* Right Interactive High-Intent Selector & Form */}
              <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-center">
                {!submitted ? (
                  <>
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-950 leading-tight pr-6">
                      Need a Last-Year / Semester Project?
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Pick your details and submit your request or message us directly on WhatsApp.
                    </p>

                    {error && (
                      <div className="mt-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleSubmitRequest} className="mt-3.5 space-y-3 text-xs">
                      {/* Course */}
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Your Course / Degree
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {DEGREES.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setDegree(item)}
                              className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                                degree === item
                                  ? "bg-[#07120c] text-[#d8ed91] shadow-xs"
                                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Team Mode */}
                      <div>
                        <label className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                          <Users className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Team Type (Solo / Duo / Group)</span>
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {TEAM_MODES.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setTeamMode(item)}
                              className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                                teamMode === item
                                  ? "bg-[#07120c] text-[#d8ed91] shadow-xs"
                                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Idea Mode */}
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Project Approach
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {IDEA_TRACKS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setIdeaTrack(item.id)}
                              className={`rounded-xl border px-3 py-2 text-left font-bold transition cursor-pointer ${
                                ideaTrack === item.id
                                  ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Domain */}
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Tech Stack / Language
                        </label>
                        <select
                          value={domain}
                          onChange={(e) => setDomain(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                        >
                          {DOMAINS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                        {domain === CUSTOM_TECH_OPTION && (
                          <input
                            type="text"
                            value={customLanguage}
                            onChange={(e) => setCustomLanguage(e.target.value)}
                            placeholder="Enter custom language / tech (e.g. Flutter, Kotlin, C#, Rust, IoT) *"
                            className="mt-2 w-full rounded-xl border border-emerald-600 bg-emerald-50/40 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:border-emerald-800 focus:bg-white focus:outline-none"
                          />
                        )}
                      </div>

                      {/* Student Name + WhatsApp Number */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Full Name *"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                        />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-Digit WhatsApp Number *"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                        />
                      </div>

                      {/* Optional Topic */}
                      <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Optional: Topic / idea or college name (leave blank for suggestions)"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                      />

                      {/* Responsive Dual Action Grid: Submit to Admin + Instant WhatsApp */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#07120c] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#d8ed91] shadow-md transition hover:bg-[#10261b] disabled:opacity-60 cursor-pointer"
                        >
                          {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                          ) : (
                            <Send className="h-4 w-4 shrink-0" />
                          )}
                          <span>{submitting ? "Submitting..." : "Submit Request"}</span>
                        </button>

                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleDirectWhatsAppClick}
                          className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#25D366] px-4 py-2.5 text-xs sm:text-sm font-black text-[#052e16] shadow-md transition hover:brightness-105"
                          style={{ textDecoration: "none" }}
                        >
                          <MessageSquare className="h-4 w-4 shrink-0" />
                          <span>WhatsApp for Project</span>
                        </a>
                      </div>

                      <div className="pt-0.5 text-center sm:text-left">
                        <a
                          href={`tel:${PHONE_TEL}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#07120c]"
                          style={{ textDecoration: "none" }}
                        >
                          <Phone className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Or call directly: {PHONE_DISPLAY}</span>
                        </a>
                      </div>
                    </form>
                  </>
                ) : (
                  <div className="space-y-4 py-2 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      <span>Project Request Received, {name}!</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 leading-snug">
                      Our team has received your {degree} ({teamMode}) inquiry.
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      We will contact you on <strong>{phone}</strong> with project ideas, architecture &amp; live demo. Need instant suggestions right now? Tap WhatsApp below.
                    </p>
                    <div className="rounded-xl border border-dashed border-emerald-400 bg-emerald-50/70 p-3 text-xs text-slate-700">
                      Selected: <strong>{selectedTrackLabel}</strong> · <strong>{effectiveDomain}</strong>
                      {topic.trim() ? ` · ${topic.trim()}` : ""}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#25D366] px-4 py-2.5 text-xs sm:text-sm font-black text-[#052e16] shadow-md transition hover:brightness-105"
                        style={{ textDecoration: "none" }}
                      >
                        <MessageSquare className="h-4 w-4 shrink-0" />
                        <span>Chat on WhatsApp Now</span>
                      </a>
                      <a
                        href={`tel:${PHONE_TEL}`}
                        className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#07120c] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#d8ed91]"
                        style={{ textDecoration: "none" }}
                      >
                        <Phone className="h-4 w-4 shrink-0" />
                        <span>Call {PHONE_DISPLAY}</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
