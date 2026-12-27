"use client";

import { type MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import type { Work } from "@/types";
import ProjectCoverComposition from "@/components/ProjectCoverComposition";
import { sanitizeWorkForDisplay } from "@/lib/workSanitizer";

export default function ProjectCard({ work }: { work: Work }) {
  const displayWork = sanitizeWorkForDisplay(work);
  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 5).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 5).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const handleMouseLeave = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform:
          "perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
      }}
      className="project-card-anim group relative rounded-[28px] bg-[var(--bg-section-alt)] border border-[var(--border-color)] overflow-hidden transition-[transform,border-color] duration-300 ease-out hover:border-[var(--text-primary)]/45 flex flex-col will-change-transform"
    >
      {/* Interactive Cursor-Following Spotlight (Zero React re-renders) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(148, 163, 184, 0.16), transparent 65%)",
        }}
      />

      {/* Light Sheen Sweep on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/10 to-transparent z-30"
      />

      {/* Top Header + Max-2-Line Description */}
      <div className="relative z-10 px-6 pt-4 pb-3.5 border-b border-[var(--border-color)] space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/projects/${encodeURIComponent(displayWork.id)}`}
            className="text-[18px] md:text-[20px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate hover:underline underline-offset-4"
          >
            {displayWork.title}
          </Link>
          {(displayWork.category || displayWork.client) && (
            <span className="text-[12px] font-medium text-[var(--text-muted)] shrink-0">
              {displayWork.category || displayWork.client}
            </span>
          )}
        </div>
        {displayWork.description && (
          <p className="text-[13px] md:text-[14px] leading-[1.45] text-[var(--text-secondary)] line-clamp-2">
            {displayWork.description}
          </p>
        )}
      </div>

      {/* Stacked Layers + Full-Width Flush Preview (Slightly Shorter) */}
      <div className="pt-4 relative flex-grow flex flex-col justify-end">
        {/* Back Stacked Layer */}
        <div
          aria-hidden="true"
          className="w-[78%] mx-auto h-2.5 rounded-t-[16px] bg-[var(--border-color)]/70 border-x border-t border-[var(--border-color)] -mb-1 transition-transform duration-300 group-hover:-translate-y-1"
        />
        {/* Middle Stacked Layer */}
        <div
          aria-hidden="true"
          className="w-[90%] mx-auto h-2.5 rounded-t-[18px] bg-[var(--bg-card)] border-x border-t border-[var(--border-color)] -mb-1 transition-transform duration-300 group-hover:-translate-y-0.5"
        />

        {/* Main Flush Image Container */}
        <div className="relative w-full rounded-[24px] overflow-hidden border-t border-[var(--border-color)] bg-[var(--bg-body)] aspect-[16/9]">
          <Link
            href={`/projects/${encodeURIComponent(displayWork.id)}`}
            className="block w-full h-full"
          >
            <ProjectCoverComposition work={displayWork} />
          </Link>

          {/* Hover Quick Links */}
          <div className="absolute top-3.5 right-3.5 flex items-center gap-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-300 z-10">
            {work.liveUrl && (
              <a
                href={work.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#030712]/90 text-white px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm hover:bg-[#030712]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Live</span>
              </a>
            )}
            {work.githubUrl && (
              <a
                href={work.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 text-[#030712] px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm hover:bg-white"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Code</span>
              </a>
            )}
          </div>

          {/* Bottom-Right Curved Cutout Notch + Arrow Button */}
          <div className="absolute bottom-0 right-0 w-[68px] h-[68px] rounded-tl-[32px] bg-[var(--bg-body)] flex items-center justify-center z-20">
            <Link
              href={`/projects/${encodeURIComponent(work.id)}`}
              aria-label={`View ${work.title} case study`}
              className="w-[52px] h-[52px] rounded-full bg-[var(--text-primary)] text-[var(--bg-body)] flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-[var(--brand-accent)] group-hover:text-white"
            >
              <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
