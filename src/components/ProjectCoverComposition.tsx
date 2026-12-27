"use client";

import { useState } from "react";
import type { Work } from "@/types";

type CompositionStyle =
  | "elevated-browser"
  | "stage-perspective"
  | "editorial-mat"
  | "botanical-canvas"
  | "vibrant-skew"
  | "commerce-pedestal";

interface ArtDirection {
  style: CompositionStyle;
  bg: string;
  primaryGlow: string;
  secondaryGlow: string;
  accent: string;
  bezelClass: string;
  showBrowserChrome: boolean;
}

const ART_DIRECTIONS: Record<string, ArtDirection> = {
  hanumagiri: {
    style: "stage-perspective",
    bg: "linear-gradient(145deg, #060A18 0%, #141224 50%, #080B18 100%)",
    primaryGlow: "rgba(245, 158, 11, 0.4)",
    secondaryGlow: "rgba(59, 130, 246, 0.22)",
    accent: "#F59E0B",
    bezelClass: "border-amber-200/25 border-t-amber-100/45 bg-[#0E101E]",
    showBrowserChrome: true,
  },
  profileme: {
    style: "elevated-browser",
    bg: "linear-gradient(145deg, #060A17 0%, #0F172A 50%, #070C1C 100%)",
    primaryGlow: "rgba(59, 130, 246, 0.42)",
    secondaryGlow: "rgba(99, 102, 241, 0.24)",
    accent: "#60A5FA",
    bezelClass: "border-white/25 border-t-white/45 bg-[#0D1322]",
    showBrowserChrome: true,
  },
  eduresearch: {
    style: "elevated-browser",
    bg: "linear-gradient(145deg, #050B18 0%, #0D1B38 50%, #070F24 100%)",
    primaryGlow: "rgba(56, 189, 248, 0.38)",
    secondaryGlow: "rgba(59, 130, 246, 0.24)",
    accent: "#38BDF8",
    bezelClass: "border-sky-200/25 border-t-sky-100/45 bg-[#0B1222]",
    showBrowserChrome: true,
  },
  herbal: {
    style: "botanical-canvas",
    bg: "linear-gradient(145deg, #04130B 0%, #0B2818 50%, #05160D 100%)",
    primaryGlow: "rgba(34, 197, 94, 0.36)",
    secondaryGlow: "rgba(163, 230, 53, 0.16)",
    accent: "#4ADE80",
    bezelClass: "border-emerald-200/25 border-t-emerald-100/40 bg-[#071910]",
    showBrowserChrome: false,
  },
  wellness: {
    style: "botanical-canvas",
    bg: "linear-gradient(145deg, #05140F 0%, #0D261D 50%, #061812 100%)",
    primaryGlow: "rgba(16, 185, 129, 0.36)",
    secondaryGlow: "rgba(217, 179, 108, 0.2)",
    accent: "#34D399",
    bezelClass: "border-emerald-100/20 border-t-emerald-50/40 bg-[#081A14]",
    showBrowserChrome: false,
  },
  blackGold: {
    style: "stage-perspective",
    bg: "linear-gradient(145deg, #070709 0%, #17130B 50%, #09090C 100%)",
    primaryGlow: "rgba(234, 179, 8, 0.38)",
    secondaryGlow: "rgba(217, 119, 6, 0.2)",
    accent: "#FACC15",
    bezelClass: "border-amber-200/30 border-t-amber-100/50 bg-[#110E08]",
    showBrowserChrome: false,
  },
  purpleEvent: {
    style: "stage-perspective",
    bg: "linear-gradient(145deg, #0D061A 0%, #210F3D 50%, #100720 100%)",
    primaryGlow: "rgba(168, 85, 247, 0.42)",
    secondaryGlow: "rgba(236, 72, 153, 0.24)",
    accent: "#C084FC",
    bezelClass: "border-purple-200/25 border-t-purple-100/45 bg-[#140A24]",
    showBrowserChrome: false,
  },
  greenCommerce: {
    style: "commerce-pedestal",
    bg: "linear-gradient(145deg, #04120D 0%, #0D291E 50%, #061811 100%)",
    primaryGlow: "rgba(16, 185, 129, 0.38)",
    secondaryGlow: "rgba(52, 211, 153, 0.2)",
    accent: "#34D399",
    bezelClass: "border-emerald-200/25 border-t-emerald-100/45 bg-[#081C14]",
    showBrowserChrome: true,
  },
  commerce: {
    style: "commerce-pedestal",
    bg: "linear-gradient(145deg, #090A1C 0%, #17193D 50%, #0B0D24 100%)",
    primaryGlow: "rgba(139, 92, 246, 0.4)",
    secondaryGlow: "rgba(56, 189, 248, 0.22)",
    accent: "#A78BFA",
    bezelClass: "border-violet-200/25 border-t-violet-100/45 bg-[#0E1029]",
    showBrowserChrome: true,
  },
  food: {
    style: "vibrant-skew",
    bg: "linear-gradient(145deg, #170805 0%, #2C1109 50%, #140705 100%)",
    primaryGlow: "rgba(249, 115, 22, 0.4)",
    secondaryGlow: "rgba(245, 158, 11, 0.22)",
    accent: "#FB923C",
    bezelClass: "border-orange-200/25 border-t-orange-100/45 bg-[#1B0C07]",
    showBrowserChrome: false,
  },
  video: {
    style: "vibrant-skew",
    bg: "linear-gradient(145deg, #15060B 0%, #2B0D16 50%, #12060A 100%)",
    primaryGlow: "rgba(244, 63, 94, 0.38)",
    secondaryGlow: "rgba(251, 146, 60, 0.18)",
    accent: "#FB7185",
    bezelClass: "border-rose-200/25 border-t-rose-100/40 bg-[#1B0910]",
    showBrowserChrome: true,
  },
  photo: {
    style: "editorial-mat",
    bg: "linear-gradient(145deg, #0B0B0E 0%, #1A1A22 50%, #0D0D12 100%)",
    primaryGlow: "rgba(229, 211, 179, 0.26)",
    secondaryGlow: "rgba(148, 163, 184, 0.16)",
    accent: "#E5D3B3",
    bezelClass: "border-stone-200/25 border-t-stone-100/40 bg-[#121217]",
    showBrowserChrome: false,
  },
  spatial: {
    style: "editorial-mat",
    bg: "linear-gradient(145deg, #090C12 0%, #161D29 50%, #0B0F17 100%)",
    primaryGlow: "rgba(212, 175, 55, 0.28)",
    secondaryGlow: "rgba(148, 163, 184, 0.18)",
    accent: "#F3D37A",
    bezelClass: "border-amber-100/25 border-t-amber-50/40 bg-[#10151F]",
    showBrowserChrome: false,
  },
  beauty: {
    style: "editorial-mat",
    bg: "linear-gradient(145deg, #150813 0%, #291025 50%, #120711 100%)",
    primaryGlow: "rgba(236, 72, 153, 0.34)",
    secondaryGlow: "rgba(251, 191, 36, 0.18)",
    accent: "#F472B6",
    bezelClass: "border-pink-200/25 border-t-pink-100/40 bg-[#1A0B18]",
    showBrowserChrome: false,
  },
  social: {
    style: "elevated-browser",
    bg: "linear-gradient(145deg, #060D1F 0%, #0E1F45 50%, #071026 100%)",
    primaryGlow: "rgba(56, 189, 248, 0.4)",
    secondaryGlow: "rgba(129, 140, 248, 0.24)",
    accent: "#38BDF8",
    bezelClass: "border-sky-200/25 border-t-sky-100/45 bg-[#0A152E]",
    showBrowserChrome: true,
  },
  neutralSlate: {
    style: "elevated-browser",
    bg: "linear-gradient(145deg, #070C17 0%, #121C33 50%, #080E1C 100%)",
    primaryGlow: "rgba(56, 189, 248, 0.3)",
    secondaryGlow: "rgba(99, 102, 241, 0.2)",
    accent: "#38BDF8",
    bezelClass: "border-white/25 border-t-white/40 bg-[#0D1426]",
    showBrowserChrome: true,
  },
  neutralObsidian: {
    style: "editorial-mat",
    bg: "linear-gradient(145deg, #0A0B0F 0%, #171923 50%, #0B0C12 100%)",
    primaryGlow: "rgba(148, 163, 184, 0.28)",
    secondaryGlow: "rgba(99, 102, 241, 0.16)",
    accent: "#CBD5E1",
    bezelClass: "border-white/20 border-t-white/35 bg-[#12141C]",
    showBrowserChrome: false,
  },
};

const FALLBACK_KEYS = ["neutralSlate", "neutralObsidian"] as const;

function resolveArtDirection(work: Work): ArtDirection {
  const title = (work.title || "").toLowerCase();

  if (/hanumagiri/.test(title)) return ART_DIRECTIONS.hanumagiri;
  if (/profileme/.test(title)) return ART_DIRECTIONS.profileme;
  if (/mane\s*maddu|herbal|ayurved/.test(title)) return ART_DIRECTIONS.herbal;
  if (/ashirvad/.test(title)) return ART_DIRECTIONS.blackGold;
  if (/dhaai/.test(title)) return ART_DIRECTIONS.greenCommerce;
  if (/pinnacle/.test(title)) return ART_DIRECTIONS.purpleEvent;
  if (/edu|research|academic|scholar|study|lms|course/.test(title)) {
    return ART_DIRECTIONS.eduresearch;
  }
  if (/swwadishta|bbq|grill|food|restaurant|smokehouse|tomato/.test(title)) {
    return ART_DIRECTIONS.food;
  }
  if (/holistic|wellness|spa|heal|retreat|nature/.test(title)) {
    return ART_DIRECTIONS.wellness;
  }
  if (/photo|reseda|gallery/.test(title)) return ART_DIRECTIONS.photo;
  if (/spatial|architect|interior|luxe/.test(title)) return ART_DIRECTIONS.spatial;
  if (/salon|beauty|emmeline/.test(title)) return ART_DIRECTIONS.beauty;
  if (/connect|social|chat|jiovan/.test(title)) return ART_DIRECTIONS.social;
  if (/e-comm|commerce|store|shop|digi/.test(title)) return ART_DIRECTIONS.commerce;
  if (/yt|youtube|video|stream|minoru/.test(title)) return ART_DIRECTIONS.video;
  if (/event|fest|summit|expo/.test(title)) return ART_DIRECTIONS.purpleEvent;

  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  }
  return ART_DIRECTIONS[FALLBACK_KEYS[hash % FALLBACK_KEYS.length]];
}

function getVerifiedDomain(work: Work): string | null {
  if (work.liveUrl) {
    try {
      const host = new URL(work.liveUrl).hostname
        .replace(/^www\./, "")
        .toLowerCase();
      if (host && !/^(havyas\.(dev|in)|github\.com|localhost)$/.test(host)) {
        return host;
      }
    } catch {
      // ignore invalid URL
    }
  }
  const domainInTitle = (work.title || "").match(
    /\b([a-z0-9-]+\.(?:tech|in|com|dev|io|org|app))\b/i
  );
  return domainInTitle ? domainInTitle[1].toLowerCase() : null;
}

function getFrameTransform(style: CompositionStyle): string {
  switch (style) {
    case "stage-perspective":
      return "[transform:perspective(1100px)_rotateX(5deg)_rotateY(-3deg)] group-hover:[transform:perspective(1100px)_rotateX(1deg)_rotateY(0deg)_scale(1.02)]";
    case "vibrant-skew":
      return "-rotate-[1.5deg] group-hover:rotate-0 group-hover:scale-[1.02]";
    case "editorial-mat":
      return "group-hover:scale-[1.02]";
    case "botanical-canvas":
      return "rotate-[0.8deg] group-hover:rotate-0 group-hover:scale-[1.02]";
    case "commerce-pedestal":
      return "[transform:perspective(1100px)_rotateY(-4deg)_rotateX(2deg)] group-hover:[transform:perspective(1100px)_rotateY(0deg)_rotateX(0deg)_scale(1.02)]";
    default:
      return "[transform:perspective(1100px)_rotateY(-4deg)_rotateX(2deg)_rotateZ(-0.6deg)] group-hover:[transform:perspective(1100px)_rotateY(0deg)_rotateX(0deg)_rotateZ(0deg)_scale(1.02)]";
  }
}

export default function ProjectCoverComposition({ work }: { work: Work }) {
  const art = resolveArtDirection(work);
  const titleLower = (work.title || "").toLowerCase();
  const liveLower = (work.liveUrl || "").toLowerCase();
  const isHanumagiri =
    titleLower.includes("hanumagiri") || liveLower.includes("hanumagiri.in");
  const imgSrc = isHanumagiri
    ? "/images/hanumagiri-site-capture.png"
    : work.coverImageUrl || "";
  const [imgFailed, setImgFailed] = useState<boolean>(!imgSrc);
  const domainLabel = getVerifiedDomain(work);

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none flex items-center justify-center p-3.5 sm:p-5 pb-4 sm:pb-5"
      style={{ background: art.bg }}
    >
      {/* Edge Vignette for Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 48%, rgba(0,0,0,0.52) 100%)",
        }}
      />

      {/* Primary Luminous Halo Behind Mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 m-auto w-[92%] h-[105%] rounded-full opacity-90"
        style={{
          background: `radial-gradient(circle, ${art.primaryGlow} 0%, transparent 66%)`,
        }}
      />

      {/* Secondary Offset Accent Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-12 w-[68%] h-[85%] rounded-full opacity-75"
        style={{
          background: `radial-gradient(circle, ${art.secondaryGlow} 0%, transparent 68%)`,
        }}
      />

      {/* Art-Direction-Specific Atmospheric Motifs */}
      {art.style === "elevated-browser" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.34) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
            maskImage: "radial-gradient(circle at 50% 50%, black 30%, transparent 88%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 50%, black 30%, transparent 88%)",
          }}
        />
      )}

      {art.style === "stage-perspective" && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[70%] h-[65%] opacity-40 blur-2xl"
            style={{
              background: `conic-gradient(from 180deg at 50% 0%, transparent 130deg, ${art.primaryGlow} 180deg, transparent 230deg)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto w-72 h-72 rounded-full border border-white/10 shadow-[0_0_0_40px_rgba(255,255,255,0.03)]"
          />
        </>
      )}

      {art.style === "editorial-mat" && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-2xl border border-white/[0.08]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(circle at 50% 50%, black 25%, transparent 85%)",
              WebkitMaskImage:
                "radial-gradient(circle at 50% 50%, black 25%, transparent 85%)",
            }}
          />
        </>
      )}

      {art.style === "botanical-canvas" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -top-10 w-72 h-72 rounded-full border border-white/12 shadow-[0_0_0_32px_rgba(255,255,255,0.035),0_0_0_68px_rgba(255,255,255,0.02)]"
        />
      )}

      {art.style === "vibrant-skew" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.28) 1px, transparent 1px, transparent 22px)",
            maskImage: "radial-gradient(circle at 50% 50%, black 30%, transparent 88%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 50%, black 30%, transparent 88%)",
          }}
        />
      )}

      {art.style === "commerce-pedestal" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[72%] h-5 rounded-full blur-xl opacity-75"
          style={{ backgroundColor: art.primaryGlow }}
        />
      )}

      {/* Large, Aspect-Hugging UI Mockup Frame (Zero Duplicated Title or Unverified Labels) */}
      <div
        className={`relative z-10 w-fit max-w-[92%] max-h-full flex flex-col rounded-xl overflow-hidden border transition-transform duration-500 ease-out -translate-x-1 -translate-y-0.5 ${art.bezelClass} ${getFrameTransform(art.style)}`}
        style={{
          boxShadow: `0 28px 60px -14px rgba(0, 0, 0, 0.9), 0 0 44px -10px ${art.primaryGlow}`,
        }}
      >
        {art.showBrowserChrome && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0F1629]/95 border-b border-white/10 shrink-0">
            <span className="w-2 h-2 rounded-full bg-rose-400/85" />
            <span className="w-2 h-2 rounded-full bg-amber-300/85" />
            <span className="w-2 h-2 rounded-full bg-emerald-400/85" />
            {domainLabel && (
              <span className="ml-2 px-2 py-0.5 rounded bg-white/[0.08] text-[9px] text-white/75 truncate max-w-[180px]">
                {domainLabel}
              </span>
            )}
          </div>
        )}

        {!imgFailed && imgSrc ? (
          <img
            src={imgSrc}
            alt={`${work.title} interface preview`}
            onError={() => setImgFailed(true)}
            className="block w-auto h-auto max-w-full max-h-[205px] sm:max-h-[245px]"
            loading="lazy"
          />
        ) : (
          <div className="w-60 sm:w-72 aspect-[16/10] flex flex-col items-center justify-center gap-2 px-5 text-center bg-[#090D16]/90">
            <span className="text-sm font-semibold tracking-tight text-white/85">
              {work.title}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
