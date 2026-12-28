import "server-only";
import { admin } from "./admin";
import { certo } from "./dados";
import { supabase } from "./supabase";

/** Código do link de cadastro da equipe. O banco só mostra para o dono da academia e para o dono do sistema. */
export async function conviteDa(academiaId: string) {
  const r = certo(await (await supabase()).from("convites").select("codigo").eq("academia_id", academiaId).maybeSingle()) as { codigo: string } | null;
  return r?.codigo;
}
/** Confere o código de quem ainda não tem login. Devolve a academia, só se estiver ativa. */
export async function academiaDoConvite(slug: string, codigo: unknown) {
  if (typeof codigo !== "string" || !/^[0-9a-f]{20}$/.test(codigo)) return null;
  const { data, error } = await admin().from("convites").select("academia_id,academias!inner(slug,situacao)").eq("codigo", codigo).eq("academias.slug", slug).eq("academias.situacao", "ativa").maybeSingle();
  if (error) throw new Error(`Falha ao conferir o convite: ${error.message}`);
  return data?.academia_id as string | undefined ?? null;
}
