"use server";
import { revalidatePath } from "next/cache";
import { acesso, CIRCUNFERENCIAS, UUID } from "@/lib/dados";
import { numero } from "@/lib/formato";
import type { Retorno } from "@/app/pecas";

// Avaliação física é dado de saúde. O banco confere de novo: maior de idade, com autorização do aluno, e feita por professor.
const TENTE = "Não foi possível salvar. Confira a internet e tente de novo.";
const falha = (onde: string, e: { code?: string }) => { console.error(`Falha em ${onde}:`, e.code); return { erro: TENTE }; };
const atualiza = () => revalidatePath("/", "layout");

export async function autorizarAvaliacao(_: Retorno, d: FormData): Promise<Retorno> {
  const { academia, membro, sb } = await acesso("aluno");
  if (d.get("aceite") !== "on") return { erro: "Marque a autorização para continuar." };
  const { error } = await sb.from("autorizacoes").insert({ aluno_id: membro, academia_id: academia.id });
  if (error?.code === "42501") return { erro: "A avaliação física no app é só para maiores de 18 anos." };
  if (error && error.code !== "23505") return falha("autorizar avaliação", error);
  atualiza();
  return { ok: "Autorizado. Combine o dia com o professor." };
}
/** Retira a autorização: os professores param de ver na hora. As avaliações ficam só para o aluno, que pode apagar. */
export async function retirarAutorizacao(): Promise<Retorno> {
  const { membro, sb } = await acesso("aluno");
  const { error } = await sb.from("autorizacoes").delete().eq("aluno_id", membro);
  if (error) return falha("retirar autorização", error);
  atualiza();
  return { ok: "Retirada" };
}
export async function apagarMinhasAvaliacoes(): Promise<Retorno> {
  const { membro, sb } = await acesso("aluno");
  const { error } = await sb.from("avaliacoes_fisicas").delete().eq("aluno_id", membro);
  if (error) return falha("apagar avaliações", error);
  atualiza();
  return { ok: "Apagadas" };
}
export async function salvarAvaliacao(aluno: string, _: Retorno, d: FormData): Promise<Retorno> {
  const { academia, sb } = await acesso("professor");
  if (!UUID.test(aluno)) return { erro: TENTE };
  const le = (k: string) => numero(String(d.get(k) ?? "").trim()), peso = le("peso"), gordura = le("gordura"), lida = le("altura");
  const altura = lida ? Math.round(lida < 3 ? lida * 100 : lida) : lida;
  if (!peso || peso < 25 || peso > 350) return { erro: "Confira o peso, como 72,5." };
  if (altura === undefined || (altura !== null && (altura < 100 || altura > 230))) return { erro: "Confira a altura em centímetros, como 175." };
  if (gordura === undefined || (gordura !== null && (gordura < 2 || gordura > 70))) return { erro: "Confira o percentual de gordura, como 18,5." };
  const medidas: Record<string, number | null> = {};
  for (const [k, nome] of Object.entries(CIRCUNFERENCIAS)) {
    const v = le(k);
    if (v === undefined || (v !== null && (v < 10 || v > 250))) return { erro: `Confira a medida de ${nome.toLowerCase()}, em centímetros.` };
    medidas[k] = v;
  }
  const observacao = String(d.get("observacao") ?? "").trim();
  if (observacao.length > 500) return { erro: "A observação passou de 500 letras." };
  const { error } = await sb.from("avaliacoes_fisicas").insert({ academia_id: academia.id, aluno_id: aluno, peso, altura, gordura, ...medidas, observacao });
  if (error?.code === "23505") return { erro: "Este aluno já tem uma avaliação hoje. Apague a de hoje, no histórico, para fazer outra." };
  if (error?.code === "42501") return { erro: "O aluno retirou a autorização. Peça para ele autorizar de novo no app." };
  if (error) return falha("salvar avaliação", error);
  atualiza();
  return { ok: "Avaliação salva. O aluno já vê no app dele." };
}
export async function apagarAvaliacao(id: string): Promise<Retorno> {
  const { academia, sb } = await acesso("professor");
  if (!UUID.test(id)) return { erro: TENTE };
  const { error } = await sb.from("avaliacoes_fisicas").delete().eq("id", id).eq("academia_id", academia.id);
  if (error) return falha("apagar avaliação", error);
  atualiza();
  return { ok: "Apagada" };
}
