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
          background: "#0A0A0A",
          borderRadius: 36,
          border: "4px solid rgba(204,255,0,0.35)",
        }}
      >
        <svg viewBox="0 0 64 64" width="128" height="128" fill="none">
          <path d="M32 8L10 54H21.5L32 30.5L42.5 54H54L32 8Z" fill="#CCFF00" />
          <path
            d="M23 42H41"
            stroke="#FF5500"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    size
  );
}
