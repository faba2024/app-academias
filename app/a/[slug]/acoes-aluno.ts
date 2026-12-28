"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { admin } from "@/lib/admin";
import { ambiente } from "@/lib/ambiente";
import { acesso, eu, UUID } from "@/lib/dados";
import { hoje, numero } from "@/lib/formato";
import { EXERCICIOS } from "@/lib/exercicios";
import { ATIVIDADES, itensDe, NIVEIS, OBJETIVOS, PROGRAMAS } from "@/lib/programas";
import { soma } from "@/lib/treinos";
import type { Retorno } from "@/app/pecas";
import { prefere, type ItemEditado } from "./acoes";

// Só do aluno, sempre na própria linha. O banco confere de novo (RLS).
const TENTE = "Não foi possível salvar. Confira a internet e tente de novo.", CHEIO = "Você já tem 15 treinos criados. Exclua um para criar outro.";
const falha = (onde: string, e: { code?: string; message: string }) => { console.error(`Falha em ${onde}:`, e.code, e.message); return { erro: TENTE }; };
const atualiza = (slug: string) => revalidatePath(`/a/${slug}`, "layout");

export async function salvarMeuTreino(slug: string, treino: string | null, nome: string, itens: ItemEditado[]): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno");
  if (!nome.trim()) return { erro: "Dê um nome ao treino, como Peito e tríceps." };
  if (!itens.length) return { erro: "Coloque pelo menos um exercício." };
  if (itens.some((i) => !EXERCICIOS.some((e) => e.id === i.exercicio))) return { erro: TENTE };
  const { data, error } = await sb.rpc("salvar_treino", { p_academia: academia.id, p_aluno: membro, p_treino: treino, p_nome: nome, p_itens: itens });
  if (error?.code === "54000") return { erro: CHEIO };
  if (["23514", "22003", "22P02"].includes(error?.code ?? "")) return { erro: "Confira os números: séries de 1 a 10, descanso até 600 segundos e carga até 999 kg." };
  if (error) return falha("salvar treino do aluno", error);
  atualiza(slug);
  redirect(`/a/${slug}/treinos/${data}`);
}
export async function excluirMeuTreino(slug: string, treino: string): Promise<Retorno> {
  const { membro, sb } = await acesso(slug, "aluno");
  const { error } = await sb.from("treinos").update({ ativo: false }).eq("id", treino).eq("aluno_id", membro).eq("do_aluno", true);
  if (error) return falha("excluir treino do aluno", error);
  atualiza(slug);
  redirect(`/a/${slug}/treinos`);
}
/** Copia os treinos de um programa para o aluno. O que já existe com o mesmo nome não é repetido. */
export async function usarPrograma(slug: string, id: string): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno"), p = PROGRAMAS.find((x) => x.id === id);
  if (!p) return { erro: TENTE };
  const ja = await sb.from("treinos").select("nome").eq("aluno_id", membro).eq("do_aluno", true).eq("ativo", true);
  if (ja.error) return falha("ler treinos do aluno", ja.error);
  const faltam = p.treinos.filter((t) => !ja.data.some((x) => x.nome === t.nome));
  if (ja.data.length + faltam.length > 15) return { erro: "Esse programa passa do limite de 15 treinos criados. Exclua alguns antes." };
  for (const t of faltam) {
    const { error } = await sb.rpc("salvar_treino", { p_academia: academia.id, p_aluno: membro, p_treino: null, p_nome: t.nome, p_itens: itensDe(t.exercicios) });
    if (error) return falha("usar programa", error);
  }
  atualiza(slug);
  redirect(`/a/${slug}/treinos`);
}
export async function salvarObjetivo(slug: string, objetivo: string, nivel: string): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno");
  if (!Object.hasOwn(OBJETIVOS, objetivo) || !Object.hasOwn(NIVEIS, nivel)) return { erro: TENTE };
  const antes = await sb.from("objetivos").update({ objetivo, nivel }).eq("aluno_id", membro).select("aluno_id");
  if (antes.error) return falha("mudar objetivo", antes.error);
  if (!antes.data.length) {
    const { error } = await sb.from("objetivos").insert({ academia_id: academia.id, aluno_id: membro, objetivo, nivel });
    if (error) return falha("criar objetivo", error);
  }
  atualiza(slug);
  return { ok: "Salvo" };
}
export async function salvarAgenda(slug: string, _: Retorno, d: FormData): Promise<Retorno> {
  const agenda = Array.from({ length: 7 }, (_, i) => String(d.get(`dia${i}`) ?? ""));
  if (agenda.some((a) => a && !UUID.test(a))) return { erro: TENTE };
  const r = await prefere(slug, { agenda });
  return r?.erro ? r : { ok: "Semana salva." };
}
export async function beber(slug: string, ml: number): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "aluno");
  if (!Number.isInteger(ml) || Math.abs(ml) > 1000) return { erro: TENTE };
  const { error } = await sb.rpc("beber", { p_academia: academia.id, p_ml: ml });
  if (error) return falha("anotar água", error);
  atualiza(slug);
  return { ok: "Anotado" };
}
export async function mudarMetaAgua(slug: string, ml: number): Promise<Retorno> {
  return Number.isInteger(ml) && ml >= 500 && ml <= 5000 ? prefere(slug, { agua_meta: ml }) : { erro: TENTE };
}
export async function mudarRanking(slug: string, sim: boolean): Promise<Retorno> {
  return prefere(slug, { no_ranking: sim === true });
}
export async function anotarAtividade(slug: string, _: Retorno, d: FormData): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno");
  const tipo = String(d.get("tipo") ?? ""), dia = String(d.get("dia") ?? ""), minutos = numero(String(d.get("minutos") ?? "")), km = numero(String(d.get("km") ?? ""));
  if (!Object.hasOwn(ATIVIDADES, tipo)) return { erro: "Escolha a atividade." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || dia > hoje() || dia < soma(hoje(), -30)) return { erro: "Escolha um dia dos últimos 30." };
  if (!minutos || !Number.isInteger(minutos) || minutos > 600) return { erro: "Confira os minutos, como 30." };
  if (km === undefined || (km !== null && (km <= 0 || km > 300))) return { erro: "Confira a distância, como 5,2." };
  const { error } = await sb.from("atividades").insert({ academia_id: academia.id, aluno_id: membro, tipo, dia, minutos, km });
  if (error) return falha("anotar atividade", error);
  atualiza(slug);
  return { ok: "Anotado. Já conta na meta da semana." };
}
export async function apagarAtividade(slug: string, id: string): Promise<Retorno> {
  const { membro, sb } = await acesso(slug, "aluno");
  const { error } = await sb.from("atividades").delete().eq("id", id).eq("aluno_id", membro);
  if (error) return falha("apagar atividade", error);
  atualiza(slug);
  return { ok: "Apagado" };
}
export async function avaliarTreino(slug: string, treino: string, esforco: number, comentario: string): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno");
  if (![1, 2, 3].includes(esforco) || typeof comentario !== "string" || comentario.length > 200) return { erro: TENTE };
  const valores = { esforco, comentario: comentario.trim() };
  const antes = await sb.from("avaliacoes").update(valores).eq("aluno_id", membro).eq("treino_id", treino).eq("dia", hoje()).select("id");
  if (antes.error) return falha("mudar avaliação", antes.error);
  if (!antes.data.length) {
    const { error } = await sb.from("avaliacoes").insert({ academia_id: academia.id, aluno_id: membro, treino_id: treino, ...valores });
    if (error) return falha("avaliar treino", error);
  }
  return { ok: "Enviado" };
}

/** Exigência da Apple e da LGPD. Confere a senha, apaga os dados no banco e depois o login. */
export async function excluirConta(slug: string, _: Retorno, d: FormData): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "aluno"), { email, id } = await eu();
  const { url, chave } = ambiente();
  const teste = await createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } }).auth.signInWithPassword({ email, password: String(d.get("senha") ?? "") });
  if (teste.error) return { erro: teste.error.status === 429 ? "Muitas tentativas. Espere alguns minutos." : "A senha não confere." };
  const { data, error } = await sb.rpc("excluir_minha_conta", { p_academia: academia.id });
  if (error) { console.error("Falha ao excluir conta:", error.code); return { erro: "Não foi possível excluir agora. Tente de novo." }; }
  await sb.auth.signOut({ scope: "global" });
  if (data === true) { const r = await admin().auth.admin.deleteUser(id); if (r.error) console.error("Conta excluída, mas o login ficou:", id, r.error.code); }
  redirect(`/entrar?volta=${encodeURIComponent(`/a/${slug}`)}`);
}
