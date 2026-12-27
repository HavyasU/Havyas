import { ImageResponse } from "next/og";
import { seoConfig } from "@/lib/seo";

export const alt = seoConfig.defaultOgAlt;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #030712 0%, #0b1224 55%, #070c1a 100%)",
          color: "#f9fafb",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Row: Brand & Domain */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "34px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
            }}
          >
            <span>havyas</span>
            <span style={{ color: "#3b82f6" }}>.</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: "9999px",
              background: "rgba(59, 130, 246, 0.14)",
              border: "1px solid rgba(96, 165, 250, 0.35)",
              color: "#93c5fd",
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            havyas.in
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              fontSize: "22px",
              fontWeight: 600,
              color: "#60a5fa",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Mangalore &middot; Puttur &middot; Coastal Karnataka
          </div>

          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            Havyas U &mdash; Freelance Software Developer
          </div>

          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#cbd5e1",
              maxWidth: "880px",
            }}
          >
            Business websites, full-stack web applications, React Native mobile
            apps, and custom management software.
          </div>
        </div>

        {/* Bottom Stack Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {["Next.js & React", "React Native", "Laravel & Node.js", "MySQL & MongoDB"].map(
              (label) => (
                <span
                  key={label}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "9999px",
                    background: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    color: "#e2e8f0",
                    fontSize: "18px",
                    fontWeight: 600,
                  }}
                >
                  {label}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
