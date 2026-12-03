import { ImageResponse } from "next/og";

export const alt = "MrEgyptian — Software Engineer & Full-Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          backgroundColor: "#0B0F19",
          color: "#F8FAFC",
          padding: "72px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            flexDirection: "column",
            justifyContent: "center",
            borderLeft: "8px solid #06B6D4",
            paddingLeft: "48px",
          }}
        >
          <div style={{ color: "#22C55E", fontSize: 24, letterSpacing: 8 }}>
            SOFTWARE &amp; WEB SOLUTIONS
          </div>
          <div style={{ marginTop: 32, fontSize: 84, fontWeight: 700 }}>
            MrEgyptian
          </div>
          <div style={{ marginTop: 24, color: "#CBD5E1", fontSize: 32 }}>
            Software Engineer &amp; Full-Stack Developer
          </div>
          <div style={{ marginTop: 44, color: "#06B6D4", fontSize: 24 }}>
            Building. Automating. Engineering.
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(6,182,212,0.18), transparent 70%)",
          }}
        />
      </div>
    ),
    size,
  );
}
