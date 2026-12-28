import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { marcaDe } from "@/lib/dados";
import { supabase } from "@/lib/supabase";
import { variaveis } from "@/lib/cores";

/** Ícone do app instalado: logo da academia sobre a cor de fundo dela. */
export async function GET(pedido: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, m = await marcaDe(slug);
  if (!m) return new Response(null, { status: 404 });
  const { data } = await (await supabase()).rpc("logo_publica", { p_slug: slug });
  let logo = data ? `data:image/png;base64,${data}` : null;
  const exemplo = !logo && m.logo_url?.match(/^\/logos\/([a-z0-9-]+\.svg)$/)?.[1];
  if (exemplo) logo = `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), "public/logos", exemplo))).toString("base64")}`;
  const equipe = new URL(pedido.url).searchParams.has("equipe"), lado = equipe ? 230 : 310, cores = variaveis(m);
  const iniciais = m.nome.replace(/^(academia|studio|box)\s+/i, "").slice(0, 2).toUpperCase();
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: m.cor_fundo, color: cores["--texto"], fontSize: equipe ? 170 : 230 }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      {logo ? <img src={logo} width={lado} height={lado} style={{ objectFit: "contain" }} /> : iniciais}
      {equipe && <div style={{ display: "flex", marginTop: 22, padding: "8px 26px", borderRadius: 40, background: m.cor_destaque, color: cores["--no-destaque"], fontSize: 52 }}>EQUIPE</div>}
    </div>,
    { width: 512, height: 512, headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
