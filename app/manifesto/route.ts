import { CURTO, FUNDO, NOME, PURPURA } from "@/lib/marca";

export const GET = () => Response.json({
  id: "/", name: NOME, short_name: CURTO, lang: "pt-BR", start_url: "/", scope: "/", display: "standalone", background_color: FUNDO, theme_color: PURPURA,
  icons: ["any", "maskable"].map((purpose) => ({ src: "/icone", sizes: "512x512", type: "image/png", purpose })),
}, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } });
