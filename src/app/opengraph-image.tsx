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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* Logo C "Perímetro" redesenhado com divs: o renderizador de OG
                não aceita SVG embutido. Anel + ponto laranja + N + wordmark. */}
            <div style={{ position: "relative", width: 48, height: 48, display: "flex" }}>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  border: "4px solid #171a17",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -3,
                  right: -3,
                  width: 18,
                  height: 18,
                  backgroundColor: "#f6f4ee",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 1,
                  right: 1,
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  backgroundColor: "#EA580C",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                N
              </div>
            </div>
            <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -1 }}>
              Nyzio
            </span>
          </div>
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
            color: "#EA580C",
          }}
        >
          <span
            style={{
              backgroundColor: "#EA580C",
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
