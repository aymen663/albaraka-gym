import { ImageResponse } from "next/og";

export const alt =
  "ALbaraka GYM — Salle de Sport & Musculation à Cité Dar Chaabane, Sidi Alouane";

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
            "radial-gradient(circle at 85% 20%, rgba(255,85,0,0.24), transparent 45%), radial-gradient(circle at 12% 85%, rgba(204,255,0,0.22), transparent 50%), #0A0A0A",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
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
              gap: 14,
              padding: "10px 22px",
              borderRadius: 999,
              border: "1px solid rgba(204,255,0,0.35)",
              background: "rgba(204,255,0,0.12)",
              color: "#CCFF00",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            SALLE DE GYM · SIDI ALOUANE 5190
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 68,
              height: 68,
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.15)",
              background: "#141414",
            }}
          >
            <svg viewBox="0 0 24 24" width="38" height="38" fill="none">
              <path
                d="M12 3L4 20H8.2L12 11.4L15.8 20H20L12 3Z"
                fill="#CCFF00"
              />
              <path
                d="M9.4 15.8H14.6"
                stroke="#FF5500"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 20,
              fontSize: 78,
              fontWeight: 900,
              letterSpacing: -2,
              lineHeight: 1.02,
              textTransform: "uppercase",
            }}
          >
            <span>ALBARAKA</span>
            <span style={{ color: "#CCFF00" }}>GYM</span>
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 600,
              color: "#D4D4D8",
              maxWidth: 960,
              lineHeight: 1.35,
            }}
          >
            Salle de Sport & Musculation Sidi Alouane · Fitness Mahdia, Tunisia
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 28,
            borderTop: "1px solid rgba(255,255,255,0.12)",
            fontSize: 22,
            color: "#A1A1AA",
          }}
        >
          <div>Cité Dar Chaabane, Sidi Alouane · Mahdia, Tunisia</div>
          <div style={{ color: "#CCFF00", fontWeight: 700 }}>
            Tue–Sun 10:00 – 21:00 · +216 53 260 324
          </div>
        </div>
      </div>
    ),
    size
  );
}
