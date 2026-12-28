import { ImageResponse } from "next/og";

/** Ícone do app do dono do sistema: o mesmo haltere do app, em PNG, como o iPhone pede. */
export const GET = () => new ImageResponse(
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#16130F" }}>
    <svg width="380" height="380" viewBox="0 0 32 32"><path d="M5 16h22M9 10v12M23 10v12" stroke="#FAF6F1" strokeWidth="3" strokeLinecap="round" /></svg>
  </div>,
  { width: 512, height: 512, headers: { "Cache-Control": "public, max-age=3600" } },
);
