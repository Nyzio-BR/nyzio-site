import { ImageResponse } from "next/og";

export const alt = "Nyzio — Fábrica de software em cloud";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f6f4ee",
          color: "#171a17",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <span style={{ fontWeight: 700, letterSpacing: -1 }}>NYZIO</span>
          <span style={{ fontSize: 22, color: "#6f786e" }}>nyzio.com.br</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>
            Construímos o software novo. E cuidamos do que você já tem.
          </div>
          <div style={{ fontSize: 28, color: "#414a44" }}>
            Acesso antecipado em 6 de março de 2027.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 26,
            fontWeight: 700,
            color: "#175e3a",
          }}
        >
          <span
            style={{
              backgroundColor: "#175e3a",
              color: "#ffffff",
              padding: "12px 24px",
              borderRadius: 10,
            }}
          >
            Entre na lista de espera
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
