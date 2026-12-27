"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { subscribeToWorks } from "@/lib/firestore";
import { seedWorks } from "@/lib/seedData";
import type { Work } from "@/types";
import PageTransition from "@/components/motion/PageTransition";
import ProjectCard from "@/components/ProjectCard";

const initialWorks: Work[] = seedWorks.map((w, i) => ({
  id: String(i + 1),
  ...w,
}));
const initialCategories: string[] = Array.from(
  new Set(seedWorks.map((w) => w.category).filter(Boolean))
);

export default function ProjectsPage() {
  const [works, setWorks] = useState<Work[]>(initialWorks);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [categories, setCategories] = useState<string[]>(initialCategories);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = subscribeToWorks((data) => {
      if (data && data.length > 0) {
        setWorks(data);
        try {
          localStorage.setItem("cache_works", JSON.stringify(data));
        } catch {
          // ignore storage errors
        }
        const cats = Array.from(
          new Set(data.map((w) => w.category).filter(Boolean))
        );
        setCategories(cats);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredWorks =
    activeCategory === "all"
      ? works
      : works.filter((w) => w.category === activeCategory);

  return (
    <PageTransition>
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] py-12 md:py-16 space-y-12">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[var(--border-color)]">
          <div className="space-y-3">
            <h1 className="text-[44px] md:text-[64px] font-bold leading-none tracking-[-0.03em] text-[var(--text-primary)]">
              All <span className="text-[var(--text-accent-muted)]">works</span>
            </h1>
            <p className="text-[17px] md:text-[19px] text-[var(--text-secondary)] max-w-xl">
              Browse the complete archive of freelance builds, full-stack
              platforms, and personal engineering projects.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 text-[13px] font-semibold rounded-full border transition-colors cursor-pointer ${
                activeCategory === "all"
                  ? "bg-[var(--text-primary)] border-[var(--text-primary)] text-[var(--bg-body)]"
                  : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
              }`}
            >
              All Works
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-[13px] font-semibold rounded-full border transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? "bg-[var(--text-primary)] border-[var(--text-primary)] text-[var(--bg-body)]"
                    : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid (2 in a row) */}
        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-[var(--text-primary)] border-t-transparent animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredWorks.length === 0 ? (
                <p className="text-[var(--text-muted)] italic text-center col-span-full py-12">
                  No projects found.
                </p>
              ) : (
                filteredWorks.map((work) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35 }}
                    key={work.id}
                  >
                    <ProjectCard work={work} />
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
