import { ImageResponse } from "next/og";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export const alt = `${PORTFOLIO_DATA.profile.name} — ${PORTFOLIO_DATA.profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const { profile } = PORTFOLIO_DATA;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f1e9d7",
          color: "#112f2c",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          border: "8px solid #112f2c",
          fontFamily: "sans-serif"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 10,
                background: "#112f2c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 4,
                  background: "#fbe6a0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <div style={{ width: 10, height: 10, background: "#a7d4e4" }} />
              </div>
            </div>
            <span style={{ fontSize: 30, fontWeight: 900, letterSpacing: "-0.04em" }}>{profile.brand}</span>
          </div>
          <div
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              background: "#b4cdc2",
              border: "3px solid #112f2c",
              fontSize: 18,
              fontWeight: 800
            }}
          >
            {profile.availabilityPill}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#34454c", letterSpacing: "0.08em" }}>
            {`${profile.name.toUpperCase()} · ${profile.location.toUpperCase()}`}
          </div>
          <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 0.96, letterSpacing: "-0.04em" }}>
            EMBEDDED SYSTEMS.
          </div>
          <div
            style={{
              fontSize: 68,
              fontWeight: 900,
              lineHeight: 0.96,
              letterSpacing: "-0.04em",
              background: "#fbe6a0",
              padding: "4px 14px",
              alignSelf: "flex-start"
            }}
          >
            HARDWARE TO WEB UI.
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {["STM32", "ESP32", "Embedded C", "Linux", "TypeScript", "PostgreSQL"].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "8px 16px",
                background: "#faf5ea",
                border: "2.5px solid #112f2c",
                borderRadius: 8,
                fontSize: 20,
                fontWeight: 800
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
