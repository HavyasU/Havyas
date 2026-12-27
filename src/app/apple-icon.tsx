import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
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
          borderRadius: "40px",
          color: "#ffffff",
          fontFamily: "sans-serif",
          fontWeight: 800,
          fontSize: "108px",
          letterSpacing: "-0.04em",
        }}
      >
        <span>h</span>
        <span
          style={{
            width: "24px",
            height: "24px",
            borderRadius: "9999px",
            backgroundColor: "#3b82f6",
            marginLeft: "4px",
            marginTop: "42px",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
