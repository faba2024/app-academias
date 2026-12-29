import "server-only";
import { admin } from "./admin";
import { SLUG } from "./marca";

// Só o cadastro público usa: antes do login ninguém lê o banco, então o servidor confere com a chave dele.
export async function academiaAberta() {
  const { data, error } = await admin().from("academias").select("id").eq("slug", SLUG).eq("situacao", "ativa").maybeSingle();
  if (error) throw new Error(`Falha ao ler a academia: ${error.message}`);
  return (data as { id: string } | null)?.id ?? null;
}
/** Devolve a academia se o código da equipe ainda vale. */
export async function equipePara(codigo: unknown) {
  // Quem digita pode usar minúscula, espaço ou traço.
  const limpo = typeof codigo === "string" ? codigo.toUpperCase().replace(/[\s-]/g, "") : "";
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(limpo)) return null;
  const id = await academiaAberta();
  if (!id) return null;
  const { data, error } = await admin().from("convites").select("academia_id").eq("academia_id", id).eq("codigo", limpo).maybeSingle();
  if (error) throw new Error(`Falha ao conferir o convite: ${error.message}`);
  return data ? id : null;
}
