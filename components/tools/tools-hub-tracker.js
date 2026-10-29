"use client";

import { useEffect, useRef } from "react";
import { trackToolUsage } from "@/lib/tools-tracker";

export default function ToolsHubTracker() {
  const hasTracked = useRef(false);
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackToolUsage({ toolId: "tools-hub", action: "view", toolType: "all" });
    }
  }, []);

  return null;
}
