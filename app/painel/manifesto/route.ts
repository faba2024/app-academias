export const GET = () => Response.json({
  id: "/sistema", name: "Minhas academias", short_name: "Academias", lang: "pt-BR", start_url: "/sistema", scope: "/", display: "standalone", background_color: "#16130F", theme_color: "#16130F",
  icons: ["any", "maskable"].map((purpose) => ({ src: "/painel/icone", sizes: "512x512", type: "image/png", purpose })),
}, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } });
