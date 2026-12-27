import { ImageResponse } from "next/og";

export function generateImageMetadata() {
  return [
    {
      id: "48",
      size: { width: 48, height: 48 },
      contentType: "image/png",
    },
    {
      id: "192",
      size: { width: 192, height: 192 },
      contentType: "image/png",
    },
  ];
}

export default async function Icon({
  id,
}: {
  id: Promise<string>;
}) {
  const resolvedId = await id;
  const dim = resolvedId === "192" ? 192 : 48;
  const radius = Math.round(dim * 0.24);
  const fontSize = Math.round(dim * 0.62);
  const dotSize = Math.max(6, Math.round(dim * 0.14));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #030712 0%, #0f172a 100%)",
          borderRadius: `${radius}px`,
          color: "#ffffff",
          fontFamily: "sans-serif",
          fontWeight: 800,
          fontSize: `${fontSize}px`,
          letterSpacing: "-0.04em",
        }}
      >
        <span>h</span>
        <span
          style={{
            width: `${dotSize}px`,
            height: `${dotSize}px`,
            borderRadius: "9999px",
            backgroundColor: "#3b82f6",
            marginLeft: `${Math.max(1, Math.round(dim * 0.03))}px`,
            marginTop: `${Math.round(dim * 0.24)}px`,
          }}
        />
      </div>
    ),
    {
      width: dim,
      height: dim,
    }
  );
}
