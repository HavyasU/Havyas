"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackCtaClick, trackPageVisit } from "@/lib/firestore";

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;
    void trackPageVisit(pathname);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (pathname?.startsWith("/admin")) return;
      const target = e.target as HTMLElement | null;
      const ctaEl = target?.closest("[data-cta]");
      const ctaName = ctaEl?.getAttribute("data-cta");
      if (ctaName) {
        void trackCtaClick(ctaName);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);

  return null;
}
