import { ImageResponse } from "next/og";
import { PURPURA } from "@/lib/marca";
import { Simbolo } from "../marca";

/** Ícone do app instalado, em PNG, como o iPhone pede. */
export const GET = () => new ImageResponse(
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: PURPURA }}><Simbolo tam={330} /></div>,
  { width: 512, height: 512, headers: { "Cache-Control": "public, max-age=3600" } },
);
