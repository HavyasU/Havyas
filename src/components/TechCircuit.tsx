"use client";

import { useState } from "react";
import {
  Atom,
  Boxes,
  Cloud,
  Code2,
  Cpu,
  Database,
  Flame,
  GitBranch,
  Globe,
  Layers,
  Paintbrush,
  Radio,
  Server,
  Smartphone,
  Terminal,
  Triangle,
  Zap,
  type LucideIcon,
} from "lucide-react";

interface TechGroup {
  label: string;
  items: string[];
}

const techMeta: Record<string, { sub: string; Icon: LucideIcon }> = {
  "Next.js": { sub: "SSR & App Router", Icon: Triangle },
  React: { sub: "Component UI", Icon: Atom },
  "React Native": { sub: "iOS & Android", Icon: Smartphone },
  TypeScript: { sub: "Type-Safe Code", Icon: Code2 },
  "Tailwind CSS": { sub: "Utility Styling", Icon: Paintbrush },
  "Redux Toolkit": { sub: "State Store", Icon: Layers },
  "Node.js": { sub: "JS Runtime", Icon: Server },
  "Express.js": { sub: "HTTP Routing", Icon: Zap },
  Python: { sub: "Scripting & AI", Icon: Terminal },
  Flask: { sub: "Micro Web API", Icon: Cpu },
  "REST APIs": { sub: "JSON Services", Icon: Globe },
  "Socket.io": { sub: "Realtime Events", Icon: Radio },
  Firebase: { sub: "Auth & Firestore", Icon: Flame },
  MongoDB: { sub: "NoSQL Docs", Icon: Database },
  MySQL: { sub: "Relational SQL", Icon: Boxes },
  Vercel: { sub: "Edge Deploy", Icon: Cloud },
  Cloudinary: { sub: "Media CDN", Icon: Layers },
  Git: { sub: "Version Control", Icon: GitBranch },
};

function TechTile({ tech }: { tech: string }) {
  const meta = techMeta[tech] || { sub: "Core Stack", Icon: Code2 };
  const Icon = meta.Icon;

  return (
    <div className="shrink-0 rounded-xl bg-[var(--bg-section-alt)] border border-[var(--border-color)] px-4 py-2.5 flex items-center gap-3 hover:border-[var(--text-primary)]/40 transition-colors min-w-[175px]">
      <Icon className="w-4 h-4 shrink-0 text-[var(--text-secondary)]" />
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[var(--text-primary)] leading-tight whitespace-nowrap">
          {tech}
        </p>
        <p className="text-[11px] text-[var(--text-muted)] leading-tight mt-0.5 whitespace-nowrap">
          {meta.sub}
        </p>
      </div>
    </div>
  );
}

export default function TechCircuit({ groups }: { groups: TechGroup[] }) {
  const [activeTab, setActiveTab] = useState<string>("All");

  const allItems = groups.flatMap((g) => g.items);
  const activeItems =
    activeTab === "All"
      ? allItems
      : groups.find((g) => g.label === activeTab)?.items || allItems;

  const mid = Math.ceil(activeItems.length / 2);
  const row1 = activeItems.slice(0, mid);
  const row2 = activeItems.slice(mid);

  return (
    <div id="skills" className="pt-8 border-t border-[var(--border-color)] space-y-6">
      {/* Header + Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          Technologies &amp; Tools
        </p>

        <div className="flex flex-wrap gap-2">
          {["All", ...groups.map((g) => g.label)].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition-colors cursor-pointer ${
                activeTab === tab
                  ? "bg-[var(--text-primary)] text-[var(--bg-body)] border-[var(--text-primary)]"
                  : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Smooth Dual-Row Carousel (Pauses on Hover, Faded Edges) */}
      <div className="space-y-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        {/* Row 1 */}
        <div className="tech-marquee-wrapper overflow-hidden">
          <div className="tech-marquee-track gap-3">
            {[...row1, ...row1, ...row1, ...row1].map((tech, idx) => (
              <TechTile key={`r1-${tech}-${idx}`} tech={tech} />
            ))}
          </div>
        </div>

        {/* Row 2 (Reverse Direction) */}
        {row2.length > 0 && (
          <div className="tech-marquee-wrapper overflow-hidden">
            <div className="tech-marquee-track reverse gap-3">
              {[...row2, ...row2, ...row2, ...row2].map((tech, idx) => (
                <TechTile key={`r2-${tech}-${idx}`} tech={tech} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
