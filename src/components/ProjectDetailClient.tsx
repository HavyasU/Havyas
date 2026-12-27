"use client";

// ============================================
// Project Details / Case Study Page
// ============================================

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink, User, Compass, Server } from "lucide-react";
import { subscribeToWork, subscribeToWorks } from "@/lib/firestore";
import { sanitizeWorkForDisplay } from "@/lib/workSanitizer";
import type { Work } from "@/types";
import PageTransition from "@/components/motion/PageTransition";
import ProjectDetailLoading from "@/app/projects/[id]/loading";

// ============================================
// Enhanced Markdown-to-JSX compiler
// Supports: Tables, Links, Bold/Italic (with typo tolerance),
// Dividers, Blockquotes, Grouped Lists, and Inline Code
// ============================================

function parseTableRow(line: string): string[] {
  const trimmed = line.trim();
  const content = trimmed.replace(/^\|/, "").replace(/\|$/, "");
  return content.split("|").map((c) => c.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-+:?\s*\|?)+$/.test(trimmed) && trimmed.includes("-");
}

function isTableLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2;
}

function isSafeHref(rawHref: string): boolean {
  const trimmed = rawHref.trim();
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

function renderInline(text: string): React.ReactNode[] {
  // Tokenize links, inline code, bold (including loose syntax like *Text:**), and italics
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*{1,2}[^*]+?\*{1,2}|_[^_]+?_)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    // Link: [label](url)
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      if (!isSafeHref(linkMatch[2])) {
        return linkMatch[1];
      }
      return (
        <a
          key={index}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-text-primary font-semibold underline underline-offset-4 decoration-border-color hover:decoration-text-primary transition-colors inline-flex items-center gap-1"
        >
          {linkMatch[1]}
        </a>
      );
    }

    // Inline Code: `code`
    const codeMatch = part.match(/^`([^`]+)`$/);
    if (codeMatch) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded bg-bg-section-alt border border-border-color text-xs font-mono text-text-primary"
        >
          {codeMatch[1]}
        </code>
      );
    }

    // Bold: **text** OR tolerant *text:** or **text*
    const boldMatch = part.match(/^(\*{1,2})([^*]+?)(\*{1,2})$/);
    if (boldMatch) {
      // If it has at least 2 asterisks total or starts/ends with 2
      if (boldMatch[1].length === 2 || boldMatch[3].length === 2) {
        return (
          <strong key={index} className="font-bold text-text-primary">
            {boldMatch[2]}
          </strong>
        );
      }
      // Single asterisk italic
      return (
        <em key={index} className="italic text-text-primary">
          {boldMatch[2]}
        </em>
      );
    }

    // Italic with underscores: _text_
    const underscoreMatch = part.match(/^_([^_]+?)_$/);
    if (underscoreMatch) {
      return (
        <em key={index} className="italic text-text-primary">
          {underscoreMatch[1]}
        </em>
      );
    }

    return part;
  });
}

function renderMarkdown(mdText: string) {
  if (!mdText) return null;

  const rawLines = mdText.split(/\r?\n/);
  const elements: React.ReactNode[] = [];

  let i = 0;
  while (i < rawLines.length) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // 1. Empty line
    if (trimmed === "") {
      elements.push(<div key={`empty-${i}`} className="h-3" />);
      i++;
      continue;
    }

    // 2. Horizontal divider (---, ***, ___ or tolerant --)
    if (/^(-{2,}|\*{3,}|_{3,})$/.test(trimmed)) {
      elements.push(
        <hr key={`hr-${i}`} className="my-8 border-t border-border-color" />,
      );
      i++;
      continue;
    }

    // 3. Headings
    if (trimmed.startsWith("####")) {
      elements.push(
        <h5
          key={`h4-${i}`}
          className="text-lg font-bold text-text-primary mt-6 mb-3 tracking-tight"
        >
          {renderInline(trimmed.replace(/^####\s*/, ""))}
        </h5>,
      );
      i++;
      continue;
    }
    if (trimmed.startsWith("###")) {
      elements.push(
        <h4
          key={`h3-${i}`}
          className="text-xl font-bold text-text-primary mt-8 mb-3 tracking-tight"
        >
          {renderInline(trimmed.replace(/^###\s*/, ""))}
        </h4>,
      );
      i++;
      continue;
    }
    if (trimmed.startsWith("##")) {
      elements.push(
        <h3
          key={`h2-${i}`}
          className="text-2xl font-extrabold text-text-primary mt-10 mb-4 tracking-tight border-b border-border-color pb-2"
        >
          {renderInline(trimmed.replace(/^##\s*/, ""))}
        </h3>,
      );
      i++;
      continue;
    }
    if (trimmed.startsWith("#")) {
      elements.push(
        <h2
          key={`h1-${i}`}
          className="text-3xl font-extrabold text-text-primary mt-12 mb-6 tracking-tight"
        >
          {renderInline(trimmed.replace(/^#\s*/, ""))}
        </h2>,
      );
      i++;
      continue;
    }

    // 4. Blockquotes
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < rawLines.length && rawLines[i].trim().startsWith(">")) {
        quoteLines.push(rawLines[i].trim().replace(/^>\s*/, ""));
        i++;
      }
      elements.push(
        <blockquote
          key={`quote-${i}`}
          className="border-l-4 border-text-primary pl-4 py-1.5 my-4 text-text-secondary italic bg-bg-section-alt/30 rounded-r-xl"
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx} className="my-1 leading-relaxed">
              {renderInline(ql)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // 5. Code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.replace(/^```/, "").trim();
      i++;
      const codeLines: string[] = [];
      while (i < rawLines.length && !rawLines[i].trim().startsWith("```")) {
        codeLines.push(rawLines[i]);
        i++;
      }
      if (i < rawLines.length) i++; // consume closing fence
      elements.push(
        <div
          key={`codeblock-${i}`}
          className="my-6 rounded-2xl overflow-hidden border border-border-color bg-bg-section-alt"
        >
          {lang && (
            <div className="px-4 py-2 border-b border-border-color text-xs font-mono text-text-muted uppercase">
              {lang}
            </div>
          )}
          <pre className="p-4 text-xs md:text-sm font-mono overflow-x-auto text-text-primary">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>,
      );
      continue;
    }

    // 6. Tables
    if (isTableLine(line)) {
      const tableLines: string[] = [];
      while (i < rawLines.length && isTableLine(rawLines[i])) {
        tableLines.push(rawLines[i]);
        i++;
      }

      if (tableLines.length >= 1) {
        const rawHeader = tableLines[0];
        const headers = parseTableRow(rawHeader);
        let rowStartIndex = 1;

        if (tableLines.length > 1 && isTableSeparator(tableLines[1])) {
          rowStartIndex = 2;
        }

        const rows = tableLines.slice(rowStartIndex).map(parseTableRow);

        elements.push(
          <div
            key={`table-${i}`}
            className="overflow-x-auto my-6 rounded-2xl border border-border-color bg-bg-section-alt/50 shadow-sm"
          >
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-bg-section-alt border-b border-border-color">
                <tr>
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="py-3.5 px-4 font-bold text-text-primary uppercase tracking-wider text-xs"
                    >
                      {renderInline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color">
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-bg-section-alt transition-colors"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="py-3 px-4 text-text-secondary leading-relaxed"
                      >
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        continue;
      }
    }

    // 7. Unordered Lists (- or * or +)
    if (/^[-*+]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < rawLines.length && /^[-*+]\s+/.test(rawLines[i].trim())) {
        listItems.push(rawLines[i].trim().replace(/^[-*+]\s+/, ""));
        i++;
      }
      elements.push(
        <ul
          key={`ul-${i}`}
          className="list-disc pl-6 space-y-2 text-sm md:text-base text-text-secondary my-4"
        >
          {listItems.map((item, lIdx) => (
            <li key={lIdx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // 8. Ordered Lists (1. 2. etc.)
    if (/^\d+\.\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < rawLines.length && /^\d+\.\s+/.test(rawLines[i].trim())) {
        listItems.push(rawLines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol
          key={`ol-${i}`}
          className="list-decimal pl-6 space-y-2 text-sm md:text-base text-text-secondary my-4"
        >
          {listItems.map((item, lIdx) => (
            <li key={lIdx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // 9. Regular Paragraph
    elements.push(
      <p
        key={`p-${i}`}
        className="text-base text-text-secondary leading-relaxed my-3"
      >
        {renderInline(trimmed)}
      </p>,
    );
    i++;
  }

  return elements;
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function findMatchingWork(list: Work[], targetId: string): Work | null {
  const normalized = targetId.toLowerCase();
  return (
    list.find(
      (w) =>
        w.id === targetId ||
        w.id.toLowerCase() === normalized ||
        slugifyTitle(w.title) === normalized,
    ) || null
  );
}

export default function ProjectDetailClient({
  id: propId,
  initialWork = null,
}: {
  id?: string;
  initialWork?: Work | null;
}) {
  const params = useParams();
  const rawId =
    propId ?? (typeof params.id === "string" ? params.id : "");
  const id = rawId ? decodeURIComponent(rawId) : "";
  const [work, setWork] = useState<Work | null>(initialWork);
  const [loading, setLoading] = useState(!initialWork);

  useEffect(() => {
    if (!id) {
      const raf = requestAnimationFrame(() => setLoading(false));
      return () => cancelAnimationFrame(raf);
    }

    let cancelled = false;
    let unsubFallback: (() => void) | undefined;

    const tryFallbackLookup = () => {
      try {
        const cached = localStorage.getItem("cache_works");
        if (cached) {
          const parsed = JSON.parse(cached) as Work[];
          const match = findMatchingWork(parsed, id);
          if (match && !cancelled) {
            setWork(match);
            setLoading(false);
          }
        }
      } catch {
        // ignore invalid cache
      }

      if (!unsubFallback) {
        unsubFallback = subscribeToWorks((list) => {
          if (cancelled) return;
          if (list.length > 0) {
            try {
              localStorage.setItem("cache_works", JSON.stringify(list));
            } catch {
              // ignore storage errors
            }
            const match = findMatchingWork(list, id);
            if (match) {
              setWork(match);
              setLoading(false);
              return;
            }
          }
          setLoading(false);
        });
      }
    };

    const unsub = subscribeToWork(id, (data) => {
      if (cancelled) return;
      if (data) {
        setWork(data);
        setLoading(false);
      } else {
        tryFallbackLookup();
      }
    });

    return () => {
      cancelled = true;
      unsub();
      if (unsubFallback) unsubFallback();
    };
  }, [id]);

  if (loading) {
    return <ProjectDetailLoading />;
  }

  if (!work) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <h2 className="text-2xl font-bold">Project Not Found</h2>
        <p className="text-text-secondary text-sm">
          The project you are looking for does not exist or has been deleted.
        </p>
        <Link
          href="/"
          className="px-6 py-2.5 bg-text-primary text-bg-body text-xs font-bold rounded-full"
        >
          Back to Portfolio
        </Link>
      </div>
    );
  }

  const displayWork = sanitizeWorkForDisplay(work);

  return (
    <PageTransition>
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] py-12 md:py-16">
        {/* Back Link */}
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors mb-10"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Works
        </Link>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-16">
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <span className="inline-block text-xs uppercase font-semibold tracking-wider text-[var(--text-secondary)] px-3.5 py-1.5 rounded-full bg-[var(--bg-section-alt)] border border-[var(--border-color)]">
              {displayWork.category}
            </span>
            <h1 className="text-[clamp(26px,8vw,40px)] md:text-[56px] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--text-primary)] break-words [overflow-wrap:anywhere]">
              {displayWork.title}
            </h1>
            {displayWork.description && (
              <p className="text-[17px] md:text-[19px] text-[var(--text-secondary)] leading-relaxed">
                {displayWork.description}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              {displayWork.liveUrl && isSafeHref(displayWork.liveUrl) && (
                <a
                  href={displayWork.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--text-primary)] text-[var(--bg-body)] px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Live Demo</span>
                </a>
              )}
              {displayWork.githubUrl && isSafeHref(displayWork.githubUrl) && (
                <a
                  href={displayWork.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors"
                >
                  <span>Source Code</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <div className="w-fit max-w-full rounded-[24px] overflow-hidden bg-[var(--bg-section-alt)] border border-[var(--border-color)] shadow-sm">
              {displayWork.title?.toLowerCase().includes("hanumagiri") ||
              displayWork.liveUrl?.toLowerCase().includes("hanumagiri.in") ||
              displayWork.coverImageUrl ? (
                <img
                  src={
                    displayWork.title?.toLowerCase().includes("hanumagiri") ||
                    displayWork.liveUrl?.toLowerCase().includes("hanumagiri.in")
                      ? "/images/hanumagiri-site-capture.png"
                      : displayWork.coverImageUrl
                  }
                  alt={`${displayWork.title} interface preview`}
                  className="block w-auto h-auto max-w-full max-h-[340px] sm:max-h-[420px] lg:max-h-[460px]"
                />
              ) : (
                <div className="w-72 sm:w-96 aspect-[16/10] flex items-center justify-center px-6 text-center text-sm font-medium text-[var(--text-muted)]">
                  {displayWork.title}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 border-t border-[var(--border-color)] pt-12">
          {/* Left Column: Case Study */}
          <div className="lg:col-span-8 space-y-8">
            <div>
              <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-6">
                Case Study &amp; Engineering
              </h2>
              {displayWork.caseStudy ? (
                <div className="prose dark:prose-invert max-w-none">
                  {renderMarkdown(displayWork.caseStudy)}
                </div>
              ) : (
                <p className="text-[var(--text-muted)] italic text-sm">
                  Detailed case study notes for this project are not yet
                  published.
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Sidebar Specs */}
          <div className="lg:col-span-4 space-y-8">
            <div className="p-6 md:p-8 rounded-[24px] border border-[var(--border-color)] bg-[var(--bg-section-alt)] space-y-6">
              <h3 className="text-lg font-semibold border-b border-[var(--border-color)] pb-3 text-[var(--text-primary)]">
                Project Specs
              </h3>

              <div className="space-y-4 text-sm">
                {/* Client */}
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                  <User className="w-[18px] h-[18px]" />
                  <div>
                    <p className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">
                      Client
                    </p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {displayWork.client || "—"}
                    </p>
                  </div>
                </div>

                {/* Category */}
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                  <Compass className="w-[18px] h-[18px]" />
                  <div>
                    <p className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">
                      Category
                    </p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {displayWork.category || "Project"}
                    </p>
                  </div>
                </div>

                {/* Tech Stack */}
                <div className="flex items-start gap-3 text-[var(--text-secondary)]">
                  <Server className="w-[18px] h-[18px] mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">
                      Technologies
                    </p>
                    <p className="font-semibold text-[var(--text-primary)] mt-1">
                      {displayWork.specs || "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {(displayWork.tags || []).length > 0 && (
                <div className="border-t border-[var(--border-color)] pt-6 space-y-3">
                  <p className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">
                    Tags
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(displayWork.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="text-[12px] font-medium text-[var(--text-secondary)] px-3 py-1 bg-[var(--bg-body)] border border-[var(--border-color)] rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
