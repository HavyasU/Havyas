"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PENDING_HASH_KEY = "pending_scroll_hash";

function extractCleanId(rawHash: string): string | null {
  const cleaned = rawHash.replace(/^#+/, "").split("#")[0]?.trim();
  return cleaned ? cleaned : null;
}

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;
  const router = useRouter();
  const lenisRef = useRef<Lenis | null>(null);
  const routerRef = useRef(router);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    if (isAdminRoute) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0 : 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.5,
      smoothWheel: !prefersReducedMotion,
      prevent: (node) =>
        Boolean(
          node.closest(
            '[data-lenis-prevent], [role="dialog"], textarea, select, .admin-shell',
          ),
        ),
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    // Smooth-scroll in-page and cross-page anchor links (#about, /#projects, etc.)
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      const hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;

      const pathPart = href.slice(0, hashIndex);
      const cleanId = extractCleanId(href.slice(hashIndex));
      if (!cleanId) return;

      const targetPath = pathPart || window.location.pathname;
      const isCurrentPage = targetPath === window.location.pathname;

      if (!isCurrentPage) {
        // Cross-page hash navigation: route cleanly without duplicate #hash fragments
        e.preventDefault();
        try {
          sessionStorage.setItem(PENDING_HASH_KEY, cleanId);
        } catch {
          // ignore storage errors
        }
        window.dispatchEvent(
          new CustomEvent("anchor-navigate", {
            detail: { hash: `#${cleanId}` },
          }),
        );
        routerRef.current.push(targetPath);
        return;
      }

      const el = document.getElementById(cleanId);
      if (!el) return;

      e.preventDefault();
      const canonicalHash = `#${cleanId}`;
      lenis.scrollTo(el, {
        offset: -104,
        duration: prefersReducedMotion ? 0 : 1.15,
      });
      if (window.location.hash !== canonicalHash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${canonicalHash}`,
        );
      }
      window.dispatchEvent(
        new CustomEvent("anchor-navigate", { detail: { hash: canonicalHash } }),
      );
    };

    document.addEventListener("click", handleAnchorClick, true);

    return () => {
      document.removeEventListener("click", handleAnchorClick, true);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAdminRoute]);

  // Scroll to hash target after direct load or cross-page navigation
  useEffect(() => {
    let cleanId: string | null = null;
    try {
      const pending = sessionStorage.getItem(PENDING_HASH_KEY);
      if (pending) {
        cleanId = extractCleanId(pending);
        sessionStorage.removeItem(PENDING_HASH_KEY);
      }
    } catch {
      // ignore storage errors
    }

    if (!cleanId && window.location.hash) {
      cleanId = extractCleanId(window.location.hash);
    }
    if (!cleanId) return;

    const canonicalHash = `#${cleanId}`;
    if (window.location.hash !== canonicalHash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${canonicalHash}`,
      );
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let userInteracted = false;
    const markUserInteracted = () => {
      userInteracted = true;
    };
    window.addEventListener("wheel", markUserInteracted, { passive: true });
    window.addEventListener("touchstart", markUserInteracted, {
      passive: true,
    });

    const scrollToTarget = (duration: number) => {
      if (userInteracted) return;
      const target = document.getElementById(cleanId);
      if (!target || !lenisRef.current) return;
      ScrollTrigger.refresh();
      lenisRef.current.scrollTo(target, {
        offset: -104,
        duration: prefersReducedMotion ? 0 : duration,
      });
    };

    const t1 = window.setTimeout(() => scrollToTarget(1.0), 120);

    // Smoothly re-align if delayed Firestore data or images shift layout within 2.5s
    let roTimer: number | undefined;
    const ro = new ResizeObserver(() => {
      if (userInteracted) return;
      if (roTimer) window.clearTimeout(roTimer);
      roTimer = window.setTimeout(() => scrollToTarget(0.65), 100);
    });
    ro.observe(document.body);

    const stopObserving = window.setTimeout(() => {
      ro.disconnect();
    }, 2500);

    return () => {
      window.removeEventListener("wheel", markUserInteracted);
      window.removeEventListener("touchstart", markUserInteracted);
      window.clearTimeout(t1);
      if (roTimer) window.clearTimeout(roTimer);
      window.clearTimeout(stopObserving);
      ro.disconnect();
    };
  }, [pathname]);

  return <>{children}</>;
}
