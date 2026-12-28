import { marcaDe } from "@/lib/dados";

export async function GET(pedido: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, m = await marcaDe(slug);
  if (!m) return new Response(null, { status: 404 });
  // O app da equipe tem outro id, para o celular tratar como um app separado do app dos alunos.
  const equipe = new URL(pedido.url).searchParams.has("equipe"), q = equipe ? "?equipe=1" : "";
  return Response.json({
    id: `/a/${slug}${q}`, name: equipe ? `Equipe ${m.nome}` : m.nome, short_name: equipe ? "Equipe" : m.nome.length > 14 ? m.nome.replace(/^(academia|studio)\s+/i, "").slice(0, 14) : m.nome, lang: "pt-BR",
    start_url: `/a/${slug}${q}`, scope: "/", display: "standalone", background_color: m.cor_fundo, theme_color: m.cor_fundo,
    icons: ["any", "maskable"].map((purpose) => ({ src: `/marca/${slug}/icone${q}`, sizes: "512x512", type: "image/png", purpose })),
  }, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } });
}
