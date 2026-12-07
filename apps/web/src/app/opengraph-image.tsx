import { ImageResponse } from "next/og";

export const alt = "Scanfiti — clearer questions about imaging";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#153e3a", color: "#f7f3e8", padding: "72px", position: "relative", overflow: "hidden", fontFamily: "sans-serif" }}>
        <div style={{ position: "absolute", right: "-40px", top: "-160px", width: "680px", height: "680px", border: "1px solid rgba(242,238,223,.2)", borderRadius: "50%", display: "flex" }} />
        <div style={{ position: "absolute", right: "40px", top: "-70px", width: "500px", height: "500px", border: "1px dashed rgba(242,238,223,.28)", borderRadius: "50%", display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "28px", fontWeight: 700, letterSpacing: "-1px" }}>
            <span style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#f3a58a", display: "flex" }} />scanfiti<span style={{ color: "#f3a58a" }}>.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "760px" }}>
            <span style={{ fontSize: "18px", color: "#d1d9ca", letterSpacing: "4px" }}>A CLEARER FIRST STEP</span>
            <span style={{ fontSize: "68px", lineHeight: 1.05, fontWeight: 600, letterSpacing: "-3px" }}>Start with how you feel.</span>
            <span style={{ fontSize: "25px", color: "#d1d9ca" }}>Imaging guidance to discuss with a clinician.</span>
          </div>
          <span style={{ fontSize: "17px", color: "#d1d9ca", letterSpacing: "2px" }}>GUIDANCE ONLY · NOT A DIAGNOSIS</span>
        </div>
      </div>
    ),
    size,
  );
}
