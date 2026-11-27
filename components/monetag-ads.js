"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Monetag Safe Clean Ads for GaavConnect
 * - Zone 12365108: Vignette Banner (Non-intrusive interstitial with clean close button)
 * - Zone 12365112: In-Page Push Banner (Clean corner alert banner)
 * 
 * Safety & UX Rules:
 * - Completely disabled inside the admin workspace (/admin) so business verification,
 *   analytics review, and content management are 100% distraction-free.
 * - Prevents duplicate script injections on client-side route transitions.
 */
export default function MonetagAds() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    // Keep admin operations clean and distraction-free
    if (isAdmin) return;

    // 1. Inject Vignette Banner (Zone: 12365108)
    if (!document.querySelector('script[data-zone="12365108"]')) {
      try {
        const vignetteScript = document.createElement("script");
        vignetteScript.dataset.zone = "12365108";
        vignetteScript.src = "https://n6wxm.com/vignette.min.js";
        vignetteScript.async = true;
        document.body.appendChild(vignetteScript);
      } catch {
        // Ignore injection error
      }
    }

    // 2. Inject In-Page Push Banner (Zone: 12365112)
    if (!document.querySelector('script[src*="z=12365112"]')) {
      try {
        const inPagePushScript = document.createElement("script");
        inPagePushScript.src = "https://5gvci.com/act/files/tag.min.js?z=12365112";
        inPagePushScript.dataset.cfasync = "false";
        inPagePushScript.async = true;
        document.body.appendChild(inPagePushScript);
      } catch {
        // Ignore injection error
      }
    }
  }, [isAdmin, pathname]);

  return null;
}
