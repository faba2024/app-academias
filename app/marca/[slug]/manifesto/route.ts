import { marcaDe } from "@/lib/dados";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, m = await marcaDe(slug);
  if (!m) return new Response(null, { status: 404 });
  return Response.json({
    id: `/a/${slug}`, name: m.nome, short_name: m.nome.length > 14 ? m.nome.replace(/^(academia|studio)\s+/i, "").slice(0, 14) : m.nome, lang: "pt-BR",
    start_url: `/a/${slug}`, scope: "/", display: "standalone", background_color: m.cor_fundo, theme_color: m.cor_fundo,
    icons: ["any", "maskable"].map((purpose) => ({ src: `/marca/${slug}/icone`, sizes: "512x512", type: "image/png", purpose })),
  }, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } });
}
