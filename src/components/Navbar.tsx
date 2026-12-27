"use client";

import { useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#projects", label: "Works" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export default function Navbar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    const initial = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", initial);
    if (initial === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    const raf = requestAnimationFrame(() => setTheme(initial));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!isMobileOpen) return;
    const raf = requestAnimationFrame(() => {
      firstMobileLinkRef.current?.focus();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onHashChange = () => {
      setIsMobileOpen(false);
    };
    const onAnchorNavigate = (e: Event) => {
      setIsMobileOpen(false);
      const hash = (e as CustomEvent<{ hash?: string }>).detail?.hash;
      if (hash) {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("anchor-navigate", onAnchorNavigate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("anchor-navigate", onAnchorNavigate);
    };
  }, [isMobileOpen]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setIsMobileOpen(false));
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  // Hide Navbar in Admin pages
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const applyTheme = (nextTheme: "light" | "dark") => {
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (!docWithVT.startViewTransition || prefersReducedMotion) {
      applyTheme(nextTheme);
      return;
    }

    const root = document.documentElement;
    root.classList.add("theme-transitioning");
    const endRadius = Math.hypot(window.innerWidth, window.innerHeight);

    const transition = docWithVT.startViewTransition(() => {
      flushSync(() => {
        applyTheme(nextTheme);
      });
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              "circle(0px at 0px 0px)",
              `circle(${endRadius}px at 0px 0px)`,
            ],
          },
          {
            duration: 750,
            easing: "cubic-bezier(0.25, 0.8, 0.25, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Fallback already applied
      });

    transition.finished.finally(() => {
      root.classList.remove("theme-transitioning");
    });
  };

  const isHomePage = pathname === "/";
  const getLinkHref = (hash: string) => (isHomePage ? hash : `/${hash}`);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 h-[80px] bg-[var(--nav-bg)] backdrop-blur-md border-b border-[var(--border-color)]/70 transition-colors duration-300">
        <div className="relative max-w-[1200px] mx-auto h-full px-5 sm:px-6 md:px-12 lg:px-[72px] flex items-center justify-between gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="text-[22px] font-bold tracking-[-0.03em] text-[var(--text-primary)] whitespace-nowrap"
          >
            havyas<span className="text-[var(--text-accent-muted)]">.</span>
          </Link>

          {/* True-Centered Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 md:absolute md:left-1/2 md:-translate-x-1/2">
            {navLinks.map((link) =>
              isHomePage ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[15px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={getLinkHref(link.href)}
                  className="text-[15px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ),
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-10 h-10 rounded-full border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-section-alt)] transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {isHomePage ? (
              <a
                href="#contact"
                className="hidden md:inline-flex items-center gap-2.5 rounded-full border border-[var(--text-primary)] px-5 py-2.5 text-[14px] font-semibold text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-body)] transition-colors whitespace-nowrap"
              >
                <span>Let&apos;s Talk</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <Link
                href={getLinkHref("#contact")}
                className="hidden md:inline-flex items-center gap-2.5 rounded-full border border-[var(--text-primary)] px-5 py-2.5 text-[14px] font-semibold text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-body)] transition-colors whitespace-nowrap"
              >
                <span>Let&apos;s Talk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMobileOpen}
              aria-controls="mobile-nav-menu"
              className="md:hidden w-10 h-10 rounded-full border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
            >
              {isMobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Showcasy-style Dark Menu Overlay for Mobile */}
      {isMobileOpen && (
        <div
          id="mobile-nav-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-40 bg-[#02050e] text-white pt-[104px] px-6 pb-10 flex flex-col justify-between md:hidden overflow-y-auto"
        >
          <div className="flex flex-col gap-5">
            {navLinks.map((link, idx) =>
              isHomePage ? (
                <a
                  key={link.href}
                  ref={idx === 0 ? firstMobileLinkRef : undefined}
                  href={link.href}
                  onClick={() => {
                    setIsMobileOpen(false);
                    const target = document.getElementById(link.href.slice(1));
                    if (target) {
                      target.setAttribute("tabindex", "-1");
                      target.focus({ preventScroll: true });
                    }
                  }}
                  className="flex items-baseline gap-3 text-[34px] font-semibold tracking-[-0.02em] text-white hover:text-[#aeb2ba] transition-colors"
                >
                  <span>{link.label}</span>
                  <span className="text-xs font-medium text-[#6b7280]">
                    0{idx + 1}
                  </span>
                </a>
              ) : (
                <Link
                  key={link.href}
                  ref={idx === 0 ? firstMobileLinkRef : undefined}
                  href={getLinkHref(link.href)}
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-baseline gap-3 text-[34px] font-semibold tracking-[-0.02em] text-white hover:text-[#aeb2ba] transition-colors"
                >
                  <span>{link.label}</span>
                  <span className="text-xs font-medium text-[#6b7280]">
                    0{idx + 1}
                  </span>
                </Link>
              ),
            )}
            <Link
              href="/projects"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-baseline gap-3 text-[34px] font-semibold tracking-[-0.02em] text-white hover:text-[#aeb2ba] transition-colors"
            >
              <span>All Projects</span>
              <span className="text-xs font-medium text-[#6b7280]">06</span>
            </Link>
          </div>

          <div className="border-t border-[#1f2937] pt-6 space-y-4">
            <p className="text-xs uppercase tracking-wider text-[#6b7280] font-semibold">
              Follow me
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.linkedin.com/in/havyas-u-1220b3230/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full border border-[#4b5563] text-sm text-white"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/HavyasU"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full border border-[#4b5563] text-sm text-white"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
