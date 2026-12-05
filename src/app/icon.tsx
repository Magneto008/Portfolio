import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#112f2c",
          borderRadius: 6
        }}
      >
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 3,
            background: "#fbe6a0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative"
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: "#112f2c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <div style={{ width: 4, height: 4, background: "#a7d4e4" }} />
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
