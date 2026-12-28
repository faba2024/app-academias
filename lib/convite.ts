import "server-only";
import { admin } from "./admin";
import { certo } from "./dados";
import { supabase } from "./supabase";

/** Como está o cadastro da equipe. O código só vem quando está fechado, porque aberto o link não precisa dele. */
export async function conviteDa(academiaId: string) {
  const r = certo(await (await supabase()).from("convites").select("codigo,aberto").eq("academia_id", academiaId).maybeSingle()) as { codigo: string; aberto: boolean } | null;
  return { aberto: r?.aberto ?? false, codigo: r && !r.aberto ? r.codigo : undefined };
}
/** Diz se quem ainda não tem login pode criar conta na equipe: cadastro aberto ou código certo. Devolve a academia, só se estiver ativa. */
export async function equipePara(slug: string, codigo?: unknown) {
  const { data, error } = await admin().from("convites").select("academia_id,codigo,aberto,academias!inner(slug,situacao)").eq("academias.slug", slug).eq("academias.situacao", "ativa").maybeSingle();
  if (error) throw new Error(`Falha ao conferir o cadastro da equipe: ${error.message}`);
  return data && (data.aberto || data.codigo === codigo) ? (data.academia_id as string) : null;
}
