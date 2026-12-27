"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Mail,
  MessageCircle,
} from "lucide-react";
import PageTransition from "@/components/motion/PageTransition";
import ScrollRevealText from "@/components/motion/ScrollRevealText";
import ClientLogosMarquee from "@/components/ClientLogosMarquee";
import TechCircuit from "@/components/TechCircuit";
import ProjectCard from "@/components/ProjectCard";
import {
  subscribeToWorks,
  subscribeToServices,
  subscribeToExperiences,
  subscribeToTestimonials,
  subscribeToEducation,
  subscribeToResumeUrl,
  subscribeToClients,
  addInquiry,
} from "@/lib/firestore";
import {
  seedServices,
  seedExperiences,
  seedTestimonials,
  seedEducation,
} from "@/lib/seedData";
import type {
  Work,
  Service,
  Experience,
  Testimonial,
  Education,
  ClientLogo,
} from "@/types";

gsap.registerPlugin(ScrollTrigger);

const initialServices: Service[] = seedServices.map((s, i) => ({
  id: String(i + 1),
  ...s,
}));
const initialExperiences: Experience[] = seedExperiences.map((e, i) => ({
  id: String(i + 1),
  ...e,
}));
const initialTestimonials: Testimonial[] = seedTestimonials.map((t, i) => ({
  id: String(i + 1),
  ...t,
}));
const initialEducation: Education[] = seedEducation.map((e, i) => ({
  id: String(i + 1),
  ...e,
}));

function getInitialCached<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(`cache_${key}`);
    if (item) {
      const parsed = JSON.parse(item);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as T;
    }
  } catch {}
  return fallback;
}

const capabilities = [
  "BUSINESS WEBSITES",
  "WEB & MOBILE APPS",
  "MANAGEMENT SOFTWARE",
  "CLOUD & PERFORMANCE",
];

const techGroups = [
  {
    label: "Frontend & Mobile",
    items: [
      "Next.js",
      "React",
      "React Native",
      "TypeScript",
      "Tailwind CSS",
      "Redux Toolkit",
    ],
  },
  {
    label: "Backend & APIs",
    items: [
      "Node.js",
      "Express.js",
      "Python",
      "Flask",
      "REST APIs",
      "Socket.io",
    ],
  },
  {
    label: "Database & Cloud",
    items: ["Firebase", "MongoDB", "MySQL", "Vercel", "Cloudinary", "Git"],
  },
];

export default function HomeClient({ serverWorks }: { serverWorks?: Work[] }) {
  const defaultWorks: Work[] =
    serverWorks && serverWorks.length > 0 ? serverWorks : [];
  const defaultCats = Array.from(
    new Set(defaultWorks.map((w) => w.category).filter(Boolean)),
  );

  const [services, setServices] = useState<Service[]>(initialServices);
  const [works, setWorks] = useState<Work[]>(defaultWorks);
  const [experiences, setExperiences] =
    useState<Experience[]>(initialExperiences);
  const [testimonials, setTestimonials] =
    useState<Testimonial[]>(initialTestimonials);
  const [educationList, setEducationList] =
    useState<Education[]>(initialEducation);
  const [clients, setClients] = useState<ClientLogo[]>([]);
  const [resumeUrl, setResumeUrl] = useState<string>("/havyasU_Resume.pdf");

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [categories, setCategories] = useState<string[]>(defaultCats);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const heroRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { isSubmitting, isSubmitSuccessful },
  } = useForm<{ name: string; email: string; message: string }>();

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const cachedWorks = getInitialCached<Work[]>("works", []);
      if (cachedWorks.length > 0) {
        setWorks((prev) => (prev.length === 0 ? cachedWorks : prev));
        setCategories((prev) =>
          prev.length === 0
            ? Array.from(
                new Set(cachedWorks.map((w) => w.category).filter(Boolean)),
              )
            : prev,
        );
      }
      const cachedServices = getInitialCached("services", initialServices);
      if (cachedServices !== initialServices) setServices(cachedServices);
      const cachedExp = getInitialCached("experiences", initialExperiences);
      if (cachedExp !== initialExperiences) setExperiences(cachedExp);
      const cachedTest = getInitialCached("testimonials", initialTestimonials);
      if (cachedTest !== initialTestimonials) setTestimonials(cachedTest);
      const cachedEdu = getInitialCached("education", initialEducation);
      if (cachedEdu !== initialEducation) setEducationList(cachedEdu);
      const cachedClients = getInitialCached<ClientLogo[]>("clients", []);
      if (cachedClients.length > 0) setClients(cachedClients);
    });

    const unsubWorks = subscribeToWorks((data) => {
      if (data && data.length > 0) {
        setWorks(data);
        localStorage.setItem("cache_works", JSON.stringify(data));
        const cats = Array.from(
          new Set(data.map((w) => w.category).filter(Boolean)),
        );
        setCategories(cats);
      }
    });

    const unsubServices = subscribeToServices((data) => {
      if (data && data.length > 0) {
        setServices(data);
        localStorage.setItem("cache_services", JSON.stringify(data));
      }
    });

    const unsubExp = subscribeToExperiences((data) => {
      if (data && data.length > 0) {
        setExperiences(data);
        localStorage.setItem("cache_experiences", JSON.stringify(data));
      }
    });

    const unsubTest = subscribeToTestimonials((data) => {
      if (data && data.length > 0) {
        setTestimonials(data);
        localStorage.setItem("cache_testimonials", JSON.stringify(data));
      }
    });

    const unsubEdu = subscribeToEducation((data) => {
      if (data && data.length > 0) {
        setEducationList(data);
        localStorage.setItem("cache_education", JSON.stringify(data));
      }
    });

    const unsubResume = subscribeToResumeUrl((url) => {
      if (url) setResumeUrl(url);
    });

    const unsubClients = subscribeToClients((data) => {
      setClients(data);
      localStorage.setItem("cache_clients", JSON.stringify(data));
    });

    return () => {
      cancelAnimationFrame(raf);
      unsubWorks();
      unsubServices();
      unsubExp();
      unsubTest();
      unsubEdu();
      unsubResume();
      unsubClients();
    };
  }, []);

  useGSAP(
    () => {
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // 0. Top Scroll Progress Bar (GPU scaleX only)
      gsap.to(".scroll-progress-bar", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: pageRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      if (prefersReducedMotion) {
        gsap.set(
          ".hero-reveal, .scroll-text-reveal, .project-card-anim, .row-reveal, .tech-pill",
          { opacity: 1, y: 0, scale: 1 },
        );
        return;
      }

      // 1. Hero Entrance (runs ONCE on mount — never replays on Firestore updates)
      gsap.from(".hero-reveal", {
        y: 24,
        opacity: 0.2,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      // 2. Ambient Light Orbs (GPU transform only)
      gsap.to(".hero-light-orb", {
        x: 24,
        y: -18,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".hero-light-orb-2", {
        x: -20,
        y: 16,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // 3. On-Scroll Section Title & Block Reveals (always reaches 100% opacity on any screen)
      const textEls = gsap.utils.toArray<HTMLElement>(".scroll-text-reveal");
      textEls.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.25, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
            },
          },
        );
      });

      // 5. One-time Card, Row & Tech Pill Reveals
      const cards = gsap.utils.toArray<HTMLElement>(".project-card-anim");
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0.25, y: 28, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            stagger: 0.14,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: "#projects",
              start: "top 82%",
              once: true,
            },
          },
        );
      }

      const rows = gsap.utils.toArray<HTMLElement>(".row-reveal");
      rows.forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0.25, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: row,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      const techPills = gsap.utils.toArray<HTMLElement>(".tech-pill");
      if (techPills.length > 0) {
        gsap.fromTo(
          techPills,
          { opacity: 0.3, scale: 0.94 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.45,
            stagger: 0.025,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: "#skills",
              start: "top 88%",
              once: true,
            },
          },
        );
      }
    },
    { scope: pageRef, dependencies: [] },
  );

  // Refresh ScrollTrigger bounds silently when Firestore data updates (never replays animations)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [works.length, services.length, experiences.length, educationList.length]);

  // Auto-rotate testimonials (paused on hover/focus or reduced motion)
  useEffect(() => {
    if (testimonials.length <= 1 || isTestimonialPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveTestimonialIdx((prev) =>
        prev >= testimonials.length - 1 ? 0 : prev + 1,
      );
    }, 5000);
    return () => window.clearInterval(timer);
  }, [testimonials.length, isTestimonialPaused]);

  const onSubmit = async (data: {
    name: string;
    email: string;
    message: string;
  }) => {
    setSubmitError(null);
    const cleaned = {
      name: data.name.trim(),
      email: data.email.trim(),
      message: data.message.trim(),
    };
    if (!cleaned.name || !cleaned.email || !cleaned.message) {
      setSubmitError("Please fill out all fields before sending.");
      return;
    }
    try {
      await addInquiry(cleaned);
      reset();
    } catch (e) {
      console.error(e);
      setSubmitError(
        "Could not send message right now. Please try email or WhatsApp.",
      );
    }
  };

  const filteredWorks =
    activeCategory === "all"
      ? works
      : works.filter((w) => w.category === activeCategory);

  const prefillServiceMessage = (serviceTitle: string) => {
    setValue(
      "message",
      `Hi Havyas, I would like to inquire about your ${serviceTitle} service.`,
      { shouldDirty: true, shouldValidate: true },
    );
    setTimeout(() => {
      const msgInput = document.getElementById(
        "contact-message",
      ) as HTMLTextAreaElement | null;
      msgInput?.focus();
    }, 200);
  };

  return (
    <PageTransition>
      <div ref={pageRef} className="relative overflow-x-clip">
        {/* Top Scroll Progress Indicator */}
        <div
          aria-hidden="true"
          className="scroll-progress-bar fixed top-[80px] left-0 right-0 h-[2.5px] bg-[var(--brand-accent)] origin-left z-40 pointer-events-none"
          style={{ transform: "scaleX(0)" }}
        />

        {/* ============================================
            1. Hero Section (Centered Cutout Editorial Layout)
            ============================================ */}
        <section
          ref={heroRef}
          className="relative min-h-[calc(100svh-80px)] lg:h-[calc(100svh-80px)] flex flex-col justify-between pt-0 sm:pt-4 md:pt-7 pb-2 sm:pb-5 overflow-hidden"
        >
          {/* Full-Hero Width Repeating Name Wall Background Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden pb-28 sm:pb-12 lg:pb-0"
          >
            <div className="w-[106vw] sm:w-[80vw] lg:w-[66vw] max-w-[1120px] py-2 sm:py-8 flex flex-col items-center justify-center gap-0.5 sm:gap-1 select-none blur-[0.5px] [mask-image:radial-gradient(ellipse_68%_62%_at_center,black_25%,transparent_75%)]">
              {["HAVYAS", "HAVYAS", "HAVYAS", "HAVYAS"].map((word, idx) => (
                <span
                  key={idx}
                  className="w-full text-center text-[19vw] sm:text-[10vw] lg:text-[8.5vw] font-extrabold uppercase leading-[0.86] tracking-[0.04em] whitespace-nowrap text-[var(--bg-body)] [paint-order:stroke_fill] [-webkit-text-stroke:2px_var(--text-primary)] opacity-[0.14] sm:opacity-[0.11]"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>

          {/* Top Oversized Statement (2 Lines) */}
          <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-6 md:px-12 lg:px-[72px] text-center">
            <h1 className="hero-reveal text-[clamp(19px,5.6vw,34px)] sm:text-[38px] md:text-[46px] lg:text-[56px] font-extrabold leading-[1.1] sm:leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)] max-w-[920px] mx-auto">
              Building digital products
              <br />
              with{" "}
              <span className="text-[var(--brand-accent)]">
                clean engineering
              </span>
            </h1>
          </div>

          {/* Middle Stage: Left Name + Bio/CTAs | Center Cutout | Right Capabilities/Stats */}
          <div className="relative z-20 max-w-[1200px] w-full mx-auto px-4 sm:px-6 md:px-12 lg:px-[72px] flex-1 flex flex-col lg:grid lg:grid-cols-12 items-center lg:items-end justify-center lg:justify-normal gap-3 sm:gap-3.5 lg:gap-6 mt-0 min-h-0">
            {/* Left Bottom: Name + Intro + CTAs */}
            <div className="hero-reveal lg:col-span-4 order-2 lg:order-1 mt-1.5 sm:mt-2.5 lg:mt-0 space-y-3.5 sm:space-y-4 pb-0.5 lg:pb-6 text-center lg:text-left relative z-20">
              <div className="space-y-2">
                <p className="text-[21px] sm:text-[28px] lg:text-[32px] font-black uppercase tracking-[-0.02em] leading-none text-[var(--text-primary)]">
                  HAVYAS <span className="text-[var(--brand-accent)]">U.</span>
                </p>
                <p className="text-[13px] sm:text-[14px] md:text-[16px] leading-[1.55] text-[var(--text-secondary)] max-w-[335px] sm:max-w-[345px] mx-auto lg:mx-0">
                  Full-stack software developer based in Mangalore &amp; Puttur,
                  delivering scalable web and mobile solutions.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                <a
                  href="#contact"
                  data-cta="hire_me"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] text-white px-4 py-2 sm:px-6 sm:py-3 text-[12px] sm:text-[13px] md:text-[14px] font-bold uppercase tracking-wider hover:bg-[var(--brand-accent-hover)] shadow-md shadow-blue-600/20 transition-all"
                >
                  <span>Hire Me</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href={resumeUrl}
                  data-cta="resume"
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-body)]/90 backdrop-blur-sm px-4 py-2 sm:px-5 sm:py-3 text-[12px] sm:text-[13px] md:text-[14px] font-semibold text-[var(--text-primary)] hover:border-[var(--brand-accent)] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Resume</span>
                </a>
              </div>
            </div>

            {/* Center Column: Tightly-Cropped Portrait Cutout */}
            <div className="hero-reveal lg:col-span-4 order-1 lg:order-2 relative flex justify-center items-end w-full lg:self-stretch lg:h-full overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[88%] bg-[radial-gradient(ellipse_62%_60%_at_50%_46%,rgba(37,99,235,0.14),transparent_72%)]"
              />
              <img
                src="/images/havyas/HavyasU-crop.png"
                alt="Havyas U, freelance software developer in Mangalore and Puttur"
                className="relative z-10 h-[39svh] min-h-[260px] max-h-[360px] sm:h-[40svh] sm:max-h-[380px] lg:h-[54svh] lg:max-h-full w-auto object-contain object-bottom [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)]"
              />
            </div>

            {/* Right Column: Capabilities & Metrics */}
            <div className="hero-reveal lg:col-span-4 order-3 space-y-2 sm:space-y-4 pb-0.5 lg:pb-6 text-center lg:text-right">
              <div className="hidden lg:flex flex-col items-end gap-1.5 text-[15px] font-medium">
                <span className="text-[var(--text-primary)] font-semibold">
                  Full-Stack Web Engineering
                </span>
                <span className="text-[var(--text-muted)]">
                  Mobile Applications
                </span>
                <span className="text-[var(--text-muted)]">
                  UI/UX Architecture
                </span>
                <span className="text-[var(--text-muted)]">
                  Cloud &amp; Scalable APIs
                </span>
              </div>

              <div className="flex items-center justify-center lg:justify-end gap-6 pt-3 border-t border-[var(--border-color)]/70">
                <div>
                  <p className="text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] leading-none">
                    3+
                  </p>
                  <p className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 sm:mt-1">
                    Years Exp
                  </p>
                </div>
                <div>
                  <p className="text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] leading-none">
                    {works.length}+
                  </p>
                  <p className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 sm:mt-1">
                    Projects
                  </p>
                </div>
                <div>
                  <p className="text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] leading-none">
                    10+
                  </p>
                  <p className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 sm:mt-1">
                    Clients
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Anchor Strip (Center-aligned, 100% inside first 100vh) */}
          <div className="relative z-20 max-w-[1200px] w-full mx-auto px-5 sm:px-6 md:px-12 lg:px-[72px] pt-3.5 border-t border-[var(--border-color)] hidden md:grid grid-cols-4 gap-6 text-center text-[12px] shrink-0">
            <div>
              <p className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Next.js &amp; React
              </p>
              <p className="text-[var(--text-muted)] mt-0.5">
                Fast, SEO-ready web apps
              </p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                React Native
              </p>
              <p className="text-[var(--text-muted)] mt-0.5">
                Cross-platform mobile builds
              </p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Node &amp; Python
              </p>
              <p className="text-[var(--text-muted)] mt-0.5">
                Reliable APIs &amp; backends
              </p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Cloud &amp; Firebase
              </p>
              <p className="text-[var(--text-muted)] mt-0.5">
                Real-time production scale
              </p>
            </div>
          </div>
        </section>

        {/* ============================================
          2. About & Capabilities (Showcasy Asymmetric Split)
          ============================================ */}
        <section
          id="about"
          className="py-16 md:py-24 border-t border-[var(--border-color)]"
        >
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
              <div className="lg:col-span-9 space-y-5">
                <ScrollRevealText
                  as="h2"
                  text="Engineering reliable web platforms, mobile apps, and custom business software"
                  className="text-[30px] sm:text-[40px] lg:text-[48px] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text-primary)]"
                  initialOpacity={0.18}
                  start="top 90%"
                  end="top 58%"
                />
                <ScrollRevealText
                  as="p"
                  text="Based in Mangalore (Mangaluru) and Puttur, I partner with businesses, institutions, and founders across coastal Karnataka and beyond to architect production websites, custom management systems, SaaS platforms, and mobile applications using Next.js, React, React Native, Laravel, and Node.js."
                  className="text-[16px] md:text-[17px] leading-[1.55] text-[var(--text-secondary)] max-w-[650px]"
                  initialOpacity={0.18}
                  start="top 92%"
                  end="top 62%"
                />
                <div className="pt-2 flex flex-wrap gap-3">
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2.5 rounded-full border border-[var(--text-primary)] px-6 py-3.5 text-[15px] font-semibold text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-body)] transition-colors"
                  >
                    <span>Start a Project</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-color)] px-6 py-3.5 text-[15px] font-semibold text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>Explore Case Studies</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-3 flex flex-col lg:items-end gap-5 text-[14px] md:text-[15px] font-medium tracking-[0.04em] text-[var(--text-muted)]">
                {capabilities.map((cap) => (
                  <span key={cap}>{cap}</span>
                ))}
              </div>
            </div>

            {/* Clients Vertical Logo Marquee */}
            <ClientLogosMarquee clients={clients} />

            {/* Tech Stack Circuit */}
            <TechCircuit groups={techGroups} />
          </div>
        </section>

        {/* ============================================
          3. Services (Showcasy Editorial List Rows)
          ============================================ */}
        <section
          id="services"
          className="py-16 md:py-20 border-t border-[var(--border-color)]"
        >
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="scroll-text-reveal lg:col-span-4 space-y-2">
                <h2 className="text-[26px] md:text-[32px] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
                  Services &amp; Solutions
                </h2>
                <p className="text-[14px] md:text-[15px] text-[var(--text-muted)]">
                  End-to-end product engineering built for commercial
                  reliability, speed, and long-term maintainability.
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-[var(--border-color)] border-b border-[var(--border-color)]">
                {services.map((srv, idx) => (
                  <a
                    key={srv.id || idx}
                    href="#contact"
                    onClick={() => prefillServiceMessage(srv.title)}
                    className="row-reveal py-5 flex items-center justify-between gap-6 group"
                  >
                    <div className="space-y-1">
                      <h3 className="text-[18px] md:text-[20px] font-semibold text-[var(--text-primary)] group-hover:underline underline-offset-4">
                        {srv.title}
                      </h3>
                      <p className="text-[14px] md:text-[15px] text-[var(--text-secondary)] max-w-xl">
                        {srv.description}
                      </p>
                    </div>
                    <div className="w-10 h-10 shrink-0 rounded-full bg-[var(--bg-section-alt)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] group-hover:bg-[var(--text-primary)] group-hover:text-[var(--bg-body)] transition-colors">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================
          4. Selected Works (Showcasy Large Cards)
          ============================================ */}
        <section
          id="projects"
          className="py-16 md:py-20 border-t border-[var(--border-color)]"
        >
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] space-y-9">
            {/* Header Row */}
            <div className="scroll-text-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-1.5">
                <h2 className="text-[26px] md:text-[32px] font-semibold leading-none tracking-[-0.02em] text-[var(--text-primary)]">
                  Selected works
                </h2>
                <p className="text-[14px] md:text-[15px] text-[var(--text-muted)]">
                  Production websites, SaaS platforms, and bespoke systems
                  delivered for clients and institutions.
                </p>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2.5 rounded-full border border-[var(--text-primary)] px-5 py-3.5 text-[15px] font-semibold text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-body)] transition-colors self-start sm:self-auto"
              >
                <span>View All Works</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Category Filter Pills */}
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className={`px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors cursor-pointer ${
                    activeCategory === "all"
                      ? "bg-[var(--text-primary)] text-[var(--bg-body)] border-[var(--text-primary)]"
                      : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  All ({works.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? "bg-[var(--text-primary)] text-[var(--bg-body)] border-[var(--text-primary)]"
                        : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Works Showcase Grid (2 in a row) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredWorks.length === 0 ? (
                <p className="text-[var(--text-muted)] italic py-8 col-span-full">
                  No projects loaded yet.
                </p>
              ) : (
                filteredWorks.slice(0, 4).map((work) => (
                  <div key={work.id} className="project-card-anim">
                    <ProjectCard work={work} />
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* ============================================
          5. Experience & 6. Education (Showcasy Editorial Rows)
          ============================================ */}
        <section
          id="experience"
          className="py-16 md:py-20 border-t border-[var(--border-color)]"
        >
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] space-y-16">
            {/* Experience */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="scroll-text-reveal lg:col-span-4 space-y-2">
                <h2 className="text-[26px] md:text-[32px] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
                  Work Experience
                </h2>
                <p className="text-[14px] md:text-[15px] text-[var(--text-muted)]">
                  Hands-on software development roles and freelance delivery.
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-[var(--border-color)] border-b border-[var(--border-color)]">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="row-reveal py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <h3 className="text-[18px] md:text-[20px] font-semibold text-[var(--text-primary)]">
                        {exp.role}
                      </h3>
                      <p className="text-[14px] font-medium text-[var(--text-muted)]">
                        {exp.company}
                      </p>
                      <p className="text-[14px] md:text-[15px] text-[var(--text-secondary)] max-w-xl pt-1">
                        {exp.description}
                      </p>
                    </div>
                    <span className="text-[13px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                      {exp.duration}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Education */}
            <div
              id="education"
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
            >
              <div className="scroll-text-reveal lg:col-span-4 space-y-2">
                <h2 className="text-[26px] md:text-[32px] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
                  Education
                </h2>
                <p className="text-[14px] md:text-[15px] text-[var(--text-muted)]">
                  Academic foundations &amp; degrees.
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-[var(--border-color)] border-b border-[var(--border-color)]">
                {educationList.map((edu) => (
                  <div
                    key={edu.id}
                    className="row-reveal py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <h3 className="text-[18px] md:text-[20px] font-semibold text-[var(--text-primary)]">
                        {edu.degree}
                      </h3>
                      <p className="text-[14px] font-medium text-[var(--text-muted)]">
                        {edu.institution}
                      </p>
                      <p className="text-[14px] md:text-[15px] text-[var(--text-secondary)] max-w-xl pt-1">
                        {edu.description}
                      </p>
                    </div>
                    <span className="text-[13px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                      {edu.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================
          7. Testimonials Section (Open Editorial Layout)
          ============================================ */}
        {testimonials.length > 0 && (
          <section
            id="testimonials"
            className="py-16 md:py-24 border-t border-[var(--border-color)]"
          >
            <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px]">
              <div
                onMouseEnter={() => setIsTestimonialPaused(true)}
                onMouseLeave={() => setIsTestimonialPaused(false)}
                onFocus={() => setIsTestimonialPaused(true)}
                onBlur={() => setIsTestimonialPaused(false)}
                className="max-w-3xl mx-auto text-center space-y-8"
              >
                <div className="flex items-center justify-center gap-3">
                  <span className="h-[1px] w-6 bg-[var(--border-color)]" />
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Client Testimonials
                  </p>
                  <span className="h-[1px] w-6 bg-[var(--border-color)]" />
                </div>

                <div className="grid items-center">
                  {testimonials.map((item, idx) => {
                    const isActive = idx === activeTestimonialIdx;
                    return (
                      <blockquote
                        key={item.id || idx}
                        aria-hidden={!isActive}
                        className={`col-start-1 row-start-1 text-[19px] sm:text-[22px] md:text-[25px] font-medium leading-[1.45] tracking-[-0.015em] text-[var(--text-primary)] transition-all duration-300 ${
                          isActive
                            ? "opacity-100 translate-y-0 pointer-events-auto"
                            : "opacity-0 translate-y-1 pointer-events-none select-none"
                        }`}
                      >
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    );
                  })}
                </div>

                <div className="flex flex-col items-center gap-5 pt-2">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={
                        testimonials[activeTestimonialIdx].avatarUrl ||
                        "https://api.dicebear.com/7.x/avataaars/svg?seed=Client"
                      }
                      alt={testimonials[activeTestimonialIdx].clientName}
                      className="w-12 h-12 shrink-0 rounded-full object-cover border border-[var(--border-color)] bg-[var(--bg-section-alt)]"
                    />
                    <div className="text-left">
                      <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                        {testimonials[activeTestimonialIdx].clientName}
                      </p>
                      <p className="text-[13px] text-[var(--text-muted)]">
                        {testimonials[activeTestimonialIdx].company}
                      </p>
                    </div>
                  </div>

                  {testimonials.length > 1 && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Previous testimonial"
                        onClick={() =>
                          setActiveTestimonialIdx((prev) =>
                            prev === 0 ? testimonials.length - 1 : prev - 1,
                          )
                        }
                        className="w-9 h-9 rounded-full border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-medium text-[var(--text-muted)] min-w-[36px]">
                        {activeTestimonialIdx + 1} / {testimonials.length}
                      </span>
                      <button
                        type="button"
                        aria-label="Next testimonial"
                        onClick={() =>
                          setActiveTestimonialIdx((prev) =>
                            prev === testimonials.length - 1 ? 0 : prev + 1,
                          )
                        }
                        className="w-9 h-9 rounded-full border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ============================================
          8. Contact Section (CTAs + Form)
          ============================================ */}
        <section
          id="contact"
          className="py-16 md:py-24 border-t border-[var(--border-color)]"
        >
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] space-y-12">
            {/* Showcasy Big Display CTA + Highlighted Direct CTAs */}
            <div className="scroll-text-reveal text-center space-y-6">
              <div className="space-y-3">
                <p className="text-[18px] md:text-[22px] font-medium text-[var(--text-primary)]">
                  Have an idea?
                </p>
                <h2 className="text-[38px] sm:text-[54px] lg:text-[68px] font-bold leading-none tracking-[-0.03em] text-[var(--text-primary)]">
                  Let&apos;s Grow{" "}
                  <span className="text-[var(--text-accent-muted)]">
                    Together
                  </span>
                </h2>
                <p className="text-[14px] md:text-[15px] text-[var(--text-muted)] max-w-xl mx-auto">
                  Accepting select engagements for business websites, web &amp;
                  mobile applications, and custom software — based in Mangalore
                  &amp; Puttur, working remotely worldwide.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 pt-3">
                <a
                  href="mailto:havyasu2005@gmail.com"
                  data-cta="email"
                  className="inline-flex items-center justify-between sm:justify-center gap-3 rounded-full bg-[var(--brand-accent)] text-white px-8 py-4 text-[15px] font-bold tracking-tight hover:bg-[var(--brand-accent-hover)] hover:-translate-y-0.5 transition-all group shadow-lg shadow-blue-600/25"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>Email Me</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 opacity-90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>

                <a
                  href="https://api.whatsapp.com/send?phone=7483989780&text=Hey%2C%20I%20would%20like%20to%20connect%20with%20you%21"
                  data-cta="whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between sm:justify-center gap-3 rounded-full bg-[var(--text-primary)] text-[var(--bg-body)] px-8 py-4 text-[15px] font-bold tracking-tight hover:opacity-90 hover:-translate-y-0.5 transition-all group shadow-lg"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <MessageCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>WhatsApp Me</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 opacity-85 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            </div>

            {/* Contact Form */}
            <div className="section-reveal max-w-2xl mx-auto w-full p-7 md:p-8 rounded-[24px] bg-[var(--bg-section-alt)] border border-[var(--border-color)]">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-2"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="John Doe"
                      required
                      {...register("name")}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-2"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="john@example.com"
                      required
                      {...register("email")}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    placeholder="Tell me about your project, timeline, or inquiry..."
                    required
                    rows={4}
                    {...register("message")}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-body)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--text-primary)] transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  data-cta="contact_submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2.5 w-full rounded-full bg-[var(--brand-accent)] text-white py-4 px-8 text-[15px] font-bold tracking-tight hover:bg-[var(--brand-accent-hover)] shadow-md shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  <span>
                    {isSubmitting ? "Sending Message..." : "Send Message"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {isSubmitSuccessful && !submitError && (
                  <p
                    role="status"
                    className="text-xs text-emerald-500 font-semibold text-center pt-1"
                  >
                    ✓ Message sent successfully! I&apos;ll get back to you soon.
                  </p>
                )}
                {submitError && (
                  <p
                    role="alert"
                    className="text-xs text-rose-500 font-semibold text-center pt-1"
                  >
                    {submitError}
                  </p>
                )}
                <p className="text-[11px] text-[var(--text-muted)] text-center">
                  Your details are used solely to reply to your inquiry.
                </p>
              </form>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
