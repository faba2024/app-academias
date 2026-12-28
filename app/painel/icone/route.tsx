import { ImageResponse } from "next/og";
import { Simbolo } from "@/app/marca-sistema";

/** Ícone do app do dono do sistema: o símbolo do Treino 4D com a etiqueta do painel, em PNG, como o iPhone pede. */
export const GET = () => new ImageResponse(
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#16130F" }}>
    <Simbolo tam={290} />
    <div style={{ display: "flex", padding: "8px 26px", borderRadius: 40, background: "#FFC533", color: "#16130F", fontSize: 52 }}>PAINEL</div>
  </div>,
  { width: 512, height: 512, headers: { "Cache-Control": "public, max-age=3600" } },
);
