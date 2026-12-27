"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  initialOpacity?: number;
  start?: string;
  end?: string;
}

export default function ScrollRevealText({
  text,
  as: Tag = "p",
  className = "",
  initialOpacity = 0.18,
  start = "top 90%",
  end = "top 62%",
}: ScrollRevealTextProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const words = text.trim().split(/\s+/);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const wordEls = gsap.utils.toArray<HTMLElement>(".scrub-word", container);
      if (wordEls.length === 0) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        gsap.set(wordEls, { opacity: 1 });
        return;
      }

      gsap.fromTo(
        wordEls,
        { opacity: initialOpacity },
        {
          opacity: 1,
          duration: 0.35,
          stagger: 0.14,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start,
            end,
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [text, initialOpacity, start, end] }
  );

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={className}
    >
      {words.map((word, idx) => (
        <span key={idx}>
          <span
            className="scrub-word inline will-change-[opacity]"
            style={{ opacity: initialOpacity }}
          >
            {word}
          </span>
          {idx < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
