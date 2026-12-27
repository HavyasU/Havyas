"use client";

import { ArrowUpRight } from "lucide-react";
import type { ClientLogo } from "@/types";

interface FallbackClient {
  id: string;
  name: string;
  subtitle: string;
  websiteUrl?: string;
}

const VERIFIED_CLIENT_FALLBACKS: FallbackClient[] = [
  {
    id: "fb-1",
    name: "Hanumagiri",
    subtitle: "hanumagiri.in",
    websiteUrl: "https://hanumagiri.in",
  },
  {
    id: "fb-2",
    name: "Eduresearch",
    subtitle: "eduresearch.in",
    websiteUrl: "https://eduresearch.in",
  },
  {
    id: "fb-3",
    name: "Dhaai Store",
    subtitle: "dhaai.store",
    websiteUrl: "https://dhaai.store",
  },
  {
    id: "fb-4",
    name: "Akanksha Trust",
    subtitle: "akankshatrust.in",
    websiteUrl: "https://akankshatrust.in",
  },
  {
    id: "fb-5",
    name: "Ajjavara Temple",
    subtitle: "mahishamardhiniajjvr.in",
    websiteUrl: "https://mahishamardhiniajjvr.in",
  },
  {
    id: "fb-6",
    name: "ProfileMe.tech",
    subtitle: "profileme.tech",
    websiteUrl: "https://profileme.tech",
  },
  { id: "fb-7", name: "Pinnacle 2K25", subtitle: "Intercollegiate Fest" },
  { id: "fb-8", name: "Swwadishta", subtitle: "Food & Delivery Platform" },
  { id: "fb-9", name: "Ashirvad Events", subtitle: "Event Management" },
  { id: "fb-10", name: "Mane Maddu", subtitle: "Wellness Platform" },
];

function getSafeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function buildRowPass<T>(items: T[], minCards = 8): T[] {
  if (items.length === 0) return [];
  const out: T[] = [];
  while (out.length < minCards) {
    out.push(...items);
  }
  return out;
}

function LogoTile({
  item,
  isDuplicate = false,
}: {
  item: ClientLogo;
  isDuplicate?: boolean;
}) {
  const safeUrl = getSafeExternalUrl(item.websiteUrl);
  const inner = (
    <div
      title={item.name}
      className="group shrink-0 h-[84px] sm:h-[100px] px-2.5 py-2 sm:px-3.5 sm:py-2 rounded-2xl border border-[var(--border-color)] bg-white flex items-center justify-center shadow-xs transition-all duration-300 hover:border-cyan-500/60 hover:bg-cyan-50/70 hover:-translate-y-0.5"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.logoUrl}
        alt={item.name}
        loading="lazy"
        decoding="async"
        className="h-[68px] sm:h-[84px] w-auto max-w-[220px] sm:max-w-[275px] object-contain transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );

  if (safeUrl) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isDuplicate ? -1 : undefined}
        aria-label={`${item.name} website`}
        className="block shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] rounded-2xl"
      >
        {inner}
      </a>
    );
  }

  return inner;
}

function FallbackWordmarkTile({
  item,
  isDuplicate = false,
}: {
  item: FallbackClient;
  isDuplicate?: boolean;
}) {
  const safeUrl = getSafeExternalUrl(item.websiteUrl);
  const inner = (
    <div className="group shrink-0 h-[84px] sm:h-[100px] px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-section-alt)] flex flex-col justify-center min-w-[168px] sm:min-w-[196px] transition-all duration-300 hover:border-[var(--brand-accent)]/60 hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-2.5">
        <span className="font-display text-[14px] sm:text-[15px] font-bold tracking-[-0.02em] text-[var(--text-primary)] whitespace-nowrap">
          {item.name}
        </span>
        {safeUrl && (
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors" />
        )}
      </div>
      <span className="text-[11px] font-medium text-[var(--text-muted)] truncate mt-1">
        {item.subtitle}
      </span>
    </div>
  );

  if (safeUrl) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isDuplicate ? -1 : undefined}
        aria-label={`${item.name} website`}
        className="block shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] rounded-2xl"
      >
        {inner}
      </a>
    );
  }

  return inner;
}

export default function ClientLogosMarquee({
  clients,
}: {
  clients: ClientLogo[];
}) {
  const hasUploadedLogos = clients.length > 0;
  const pass = hasUploadedLogos
    ? buildRowPass(clients)
    : buildRowPass(VERIFIED_CLIENT_FALLBACKS);

  return (
    <div
      id="clients"
      className="pt-10 border-t border-[var(--border-color)] space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Clients &amp; Collaborations
          </p>
          <h3 className="font-display text-[22px] sm:text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
            Trusted by businesses &amp; institutions
          </h3>
        </div>
        <a
          href="#contact"
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)] hover:text-[var(--brand-accent)] transition-colors group self-start sm:self-auto"
        >
          <span>Start a project together</span>
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>

      {/* Single-Row Horizontal Logo Marquee */}
      <div className="client-marquee-viewport relative overflow-hidden py-1">
        {/* Soft Left & Right Edge Fade Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 z-10 bg-gradient-to-r from-[var(--bg-body)] via-[var(--bg-body)]/85 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 z-10 bg-gradient-to-l from-[var(--bg-body)] via-[var(--bg-body)]/85 to-transparent"
        />

        <div
          className="client-marquee-track"
          style={{ animationDuration: "34s" }}
        >
          {[0, 1].map((dupIndex) => (
            <div
              key={`clients-pass-${dupIndex}`}
              aria-hidden={dupIndex === 1}
              className="flex shrink-0 items-center gap-4 sm:gap-5 pr-4 sm:pr-5"
            >
              {pass.map((entry, idx) =>
                hasUploadedLogos ? (
                  <LogoTile
                    key={`logo-${dupIndex}-${entry.id}-${idx}`}
                    item={entry as ClientLogo}
                    isDuplicate={dupIndex === 1}
                  />
                ) : (
                  <FallbackWordmarkTile
                    key={`fb-${dupIndex}-${entry.id}-${idx}`}
                    item={entry as FallbackClient}
                    isDuplicate={dupIndex === 1}
                  />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
