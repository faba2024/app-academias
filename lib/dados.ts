import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { supabase } from "./supabase";
import type { CoresAcademia } from "./cores";

export type Papel = "dono" | "professor" | "aluno";
export type Academia = CoresAcademia & {
  id: string; nome: string; slug: string; logo_url: string | null;
  fonte: "barlow" | "nunito"; cantos: number; situacao: "ativa" | "bloqueada";
};
export type Membro = { id: string; academia_id: string; usuario_id: string; nome: string; papel: Papel; ativo: boolean };

const ACADEMIA = "id,nome,slug,logo_url,cor_fundo,cor_painel,cor_texto,cor_destaque,fonte,cantos,situacao";
const MEMBRO = "id,academia_id,usuario_id,nome,papel,ativo";

// Erro de banco vira tela de erro, nunca uma lista vazia que parece verdade.
function certo<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(`Falha ao ler o banco: ${error.message}`);
  return data as T;
}

/** Quem está logado e de quais academias participa. */
export const eu = cache(async () => {
  const sb = await supabase();
  const { data, error } = await sb.auth.getUser();
  if (error && (error.status === undefined || error.status >= 500)) {
    if (error.name !== "AuthSessionMissingError") throw new Error("Falha ao conferir o login.");
  }
  if (!data.user) redirect("/entrar");
  const id = data.user.id;
  const [sistema, vinculos] = await Promise.all([
    sb.from("donos_sistema").select("usuario_id").eq("usuario_id", id),
    sb.from("membros").select(`${MEMBRO},academias(${ACADEMIA})`).eq("usuario_id", id).order("criado_em"),
  ]);
  return {
    id,
    donoSistema: certo(sistema).length > 0,
    vinculos: certo(vinculos) as unknown as (Membro & { academias: Academia })[],
  };
});

/** Academia do endereço, se a pessoa logada participa. Mesma resposta para academia de outra pessoa e academia que não existe. */
export async function minhaAcademia(slug: string) {
  const vinculo = (await eu()).vinculos.find((v) => v.academias.slug === slug);
  if (!vinculo) notFound();
  return { academia: vinculo.academias, papel: vinculo.papel, nome: vinculo.nome };
}

/** Membros da academia que o banco deixa a pessoa logada ver. */
export async function membrosDa(academiaId: string) {
  const sb = await supabase();
  return certo(await sb.from("membros").select(MEMBRO).eq("academia_id", academiaId).order("nome")) as Membro[];
}

/** Só devolve tudo para o dono do sistema; quem decide é o banco. */
export async function todasAcademias() {
  const sb = await supabase();
  const [academias, donos] = await Promise.all([
    sb.from("academias").select(ACADEMIA).order("nome"),
    sb.from("membros").select(MEMBRO).eq("papel", "dono").order("nome"),
  ]);
  return { academias: certo(academias) as Academia[], donos: certo(donos) as Membro[] };
}
