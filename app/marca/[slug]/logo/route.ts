import { supabase } from "@/lib/supabase";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const sb = await supabase(), { data } = await sb.rpc("logo_publica", { p_slug: (await params).slug });
  if (!data) return new Response(null, { status: 404 });
  // O endereço leva ?v= com a hora da troca, então pode ficar guardado no celular.
  return new Response(Buffer.from(data as string, "base64"), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" } });
}
