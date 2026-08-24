import { ImageResponse } from "next/og";
import { getCompanyName } from "@/lib/site";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const company = getCompanyName();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0a0a0a",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 800, color: "#ffff00" }}>{company}</div>
        <div style={{ marginTop: 28, fontSize: 68, fontWeight: 900, lineHeight: 1.1, maxWidth: 920 }}>
          Une expérience simple, rapide et sécurisée
        </div>
      </div>
    ),
    { ...size },
  );
}
