"use client";

import { useEffect, useState, useCallback, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
function useIsClient() {
    return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

const PHASES = [
    {
        tag: "LOCAL ROOTS • PAN-INDIA REACH",
        title: "Connecting Every Corner of India…",
        sub: "From metro cities & highways to every town & village",
    },
    {
        tag: "VERIFIED DIRECTORY & DIGITAL UTILITIES",
        title: "Trusted Businesses, Stays & Digital Tools…",
        sub: "Direct contacts, 0% commission & everyday services across India",
    },
    {
        tag: "WELCOME TO GAAVCONNECT • गाव कनेक्ट",
        title: "India’s Local Discovery Platform.",
        sub: "Every village, town & city across India. In one place.",
    },
];

export default function EntryIntroSplash() {
    const isClient = useIsClient();
    const [visible, setVisible] = useState(false);
    const [phaseIndex, setPhaseIndex] = useState(0);
    const [isExiting, setIsExiting] = useState(false);

    const finishIntro = useCallback(() => {
        setIsExiting(true);
        try {
            sessionStorage.setItem("gc_entry_intro_seen", "true");
        } catch {
            // Ignore storage errors in private browsing
        }
        setTimeout(() => {
            setVisible(false);
        }, 550); // Matches CSS transition duration
    }, []);

    useEffect(() => {
        try {
            const hasSeen = sessionStorage.getItem("gc_entry_intro_seen");
            if (hasSeen === "true") {
                return;
            }
        } catch {
            // Ignore storage errors
        }

        // Show the intro
        const showTimer = setTimeout(() => {
            setVisible(true);
        }, 0);

        // Sequence timing
        const t1 = setTimeout(() => setPhaseIndex(1), 750);
        const t2 = setTimeout(() => setPhaseIndex(2), 1500);
        const t3 = setTimeout(() => finishIntro(), 2350);

        return () => {
            clearTimeout(showTimer);
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
        };
    }, [finishIntro]);

    if (!isClient || !visible) return null;

    const currentPhase = PHASES[phaseIndex] || PHASES[0];

    return (
        <div
            className={`entry-mist-overlay ${isExiting ? "entry-mist-exit" : "entry-mist-enter"}`}
            aria-hidden="true"
            role="dialog"
            aria-label="Welcome to GaavConnect"
        >
            {/* Ambient Animated Mist Lights */}
            <div className="mist-glow-orb mist-glow-1" />
            <div className="mist-glow-orb mist-glow-2" />

            {/* Sahyadri Subtle Silhouette Curve */}
            <svg
                className="sahyadri-mountain-silhouette"
                viewBox="0 0 1440 320"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
            >
                <path
                    d="M0,224L60,197.3C120,171,240,117,360,128C480,139,600,213,720,208C840,203,960,117,1080,101.3C1200,85,1320,139,1380,165.3L1440,192L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
                    fill="url(#mountainGrad)"
                    opacity="0.35"
                />
                <defs>
                    <linearGradient id="mountainGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1e4634" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#0a1a12" stopOpacity="0" />
                    </linearGradient>
                </defs>
            </svg>

            {/* Skip Button */}
            <button
                type="button"
                onClick={finishIntro}
                className="entry-skip-btn"
                aria-label="Skip introduction"
            >
                <span>Skip</span>
                <span className="skip-arrow">→</span>
            </button>

            {/* Center Visual Content */}
            <div className="entry-center-content">
                {/* Glowing Radar Pulse & Brand Emblem */}
                <div className="entry-pulse-container">
                    <div className="pulse-ring pulse-ring-3" />
                    <div className="pulse-ring pulse-ring-2" />
                    <div className="pulse-ring pulse-ring-1" />
                    <div className="entry-brand-badge">
                        <img
                            src="/icon.svg"
                            alt="GaavConnect"
                            width="48"
                            height="48"
                            className="entry-brand-logo"
                        />
                    </div>
                </div>

                {/* Animated Phase Tag */}
                <div className="entry-phase-tag" key={`tag-${phaseIndex}`}>
                    <span className="entry-tag-dot" />
                    <span>{currentPhase.tag}</span>
                </div>

                {/* Morphing Headline */}
                <h2 className="entry-headline" key={`title-${phaseIndex}`}>
                    {currentPhase.title}
                </h2>

                {/* Subtext */}
                <p className="entry-subtext" key={`sub-${phaseIndex}`}>
                    {currentPhase.sub}
                </p>

                {/* Sleek Bottom Loading Indicator */}
                <div className="entry-progress-wrap">
                    <div
                        className="entry-progress-bar"
                        style={{
                            width: phaseIndex === 0 ? "35%" : phaseIndex === 1 ? "70%" : "100%",
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
