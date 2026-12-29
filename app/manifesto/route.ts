import { CURTO, NOME, PRETO } from "@/lib/marca";

export const GET = () => Response.json({
  id: "/", name: NOME, short_name: CURTO, lang: "pt-BR", start_url: "/", scope: "/", display: "standalone", background_color: PRETO, theme_color: PRETO,
  icons: [["any", "icone"], ["maskable", "icone-redondo"]].map(([purpose, arquivo]) => ({ src: `/marca/${arquivo}-512.png`, sizes: "512x512", type: "image/png", purpose })),
}, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } });
