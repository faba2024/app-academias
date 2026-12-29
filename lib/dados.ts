import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { supabase } from "./supabase";
import { SLUG } from "./marca";
import { hoje } from "./formato";
import type { Nivel, Objetivo } from "./programas-nomes";

export type Papel = "dono" | "professor" | "aluno";
export type Academia = { id: string; nome: string; slug: string; situacao: "ativa" | "bloqueada" | "removida" };
export type Membro = { id: string; academia_id: string; usuario_id: string; nome: string; papel: Papel; ativo: boolean; criado_em: string };

const ACADEMIA = "id,nome,slug,situacao";
const MEMBRO = "id,academia_id,usuario_id,nome,papel,ativo,criado_em";

// Erro de banco vira tela de erro, nunca uma lista vazia que parece verdade.
export function certo<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(`Falha ao ler o banco: ${error.message}`);
  return data as T;
}

/** Quem está logado. */
export const eu = cache(async () => {
  const sb = await supabase();
  const { data, error } = await sb.auth.getUser();
  if (error && (error.status === undefined || error.status >= 500)) {
    if (error.name !== "AuthSessionMissingError") throw new Error("Falha ao conferir o login.");
  }
  if (!data.user) redirect("/entrar");
  // Senha dada no balcão só serve para o primeiro acesso.
  if (data.user.app_metadata.senha_provisoria) redirect("/senha");
  const id = data.user.id;
  const vinculos = await sb.from("membros").select(`${MEMBRO},academias(${ACADEMIA})`).eq("usuario_id", id).order("criado_em");
  return {
    id, email: data.user.email ?? "",
    vinculos: certo(vinculos) as unknown as (Membro & { academias: Academia })[],
  };
});

/** Toda tela e toda ação começa por aqui: confere se a pessoa está na academia e tem um dos papéis. O banco confere de novo (RLS). */
export async function acesso(...papeis: Papel[]) {
  const v = (await eu()).vinculos.find((x) => x.academias.slug === SLUG);
  if (!v || v.academias.situacao !== "ativa") redirect("/sem-acesso");
  if (papeis.length && !papeis.includes(v.papel)) notFound();
  return { academia: v.academias, papel: v.papel, nome: v.nome, membro: v.id, sb: await supabase() };
}

/** Membros da academia que o banco deixa a pessoa logada ver. */
export async function membrosDa(academiaId: string) {
  const sb = await supabase();
  return certo(await sb.from("membros").select(MEMBRO).eq("academia_id", academiaId).order("nome")) as Membro[];
}
export async function alunoDa(academiaId: string, id: string) {
  if (!UUID.test(id)) notFound();
  const sb = await supabase();
  const aluno = certo(await sb.from("membros").select(MEMBRO).eq("academia_id", academiaId).eq("id", id).eq("papel", "aluno").maybeSingle()) as Membro | null;
  return aluno ?? notFound();
}
export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export type Item = { id: string; exercicio: string; ordem: number; series: number; reps: string; carga: number | null; descanso: number; nota: string };
export type Treino = { id: string; aluno_id: string; nome: string; montado_por: string; do_aluno: boolean; criado_em: string; itens: Item[] };
const TREINO = "id,aluno_id,nome,montado_por,do_aluno,criado_em,itens:treino_itens(id,exercicio,ordem,series,reps,carga,descanso,nota)";
export async function treinosDo(alunoId: string) {
  const sb = await supabase();
  return certo(await sb.from("treinos").select(TREINO).eq("aluno_id", alunoId).eq("ativo", true).order("criado_em").order("ordem", { referencedTable: "treino_itens" })) as Treino[];
}
export async function treinosRecentes(academiaId: string) {
  const sb = await supabase();
  return certo(await sb.from("treinos").select(TREINO).eq("academia_id", academiaId).eq("ativo", true).eq("do_aluno", false).order("criado_em", { ascending: false }).limit(40)
    .order("ordem", { referencedTable: "treino_itens" })) as Treino[];
}

export type Ponto = { exercicio: string; dia: string; carga: number | null; series: number };
export async function evolucaoDo(alunoId: string) {
  const sb = await supabase();
  return certo(await sb.rpc("evolucao", { p_aluno: alunoId })) as Ponto[];
}
export async function ultimosTreinos(academiaId: string) {
  const sb = await supabase();
  return new Map((certo(await sb.rpc("ultimos_treinos", { p_academia: academiaId })) as { aluno_id: string; dia: string }[]).map((l) => [l.aluno_id, l.dia]));
}

export type Mensalidade = { aluno_id: string; valor_centavos: number; abertos: number; vencido_desde: string | null; primeiro_aberto: string | null; pago_no_mes: boolean };
export type Ficha = { aluno_id: string; telefone: string | null; valor_centavos: number | null; dia_vencimento: number; inicio: string };
export type Pagamento = { id: string; referencia: string; valor_centavos: number; pago_em: string };
/** Para o aluno, o banco devolve só a mensalidade dele. */
export async function mensalidadesDa(academiaId: string) {
  const sb = await supabase();
  return new Map((certo(await sb.rpc("mensalidades", { p_academia: academiaId })) as Mensalidade[]).map((m) => [m.aluno_id, m]));
}
export async function fichasDa(academiaId: string) {
  const sb = await supabase();
  return new Map((certo(await sb.from("fichas").select("aluno_id,telefone,valor_centavos,dia_vencimento,inicio").eq("academia_id", academiaId)) as Ficha[]).map((f) => [f.aluno_id, f]));
}
export async function pagamentosDo(alunoId: string) {
  const sb = await supabase();
  return certo(await sb.from("pagamentos").select("id,referencia,valor_centavos,pago_em").eq("aluno_id", alunoId).order("referencia", { ascending: false }).limit(12)) as Pagamento[];
}

export type Sessao = { dia: string; treino_id: string | null; treino: string | null; series: number; quilos: number; inicio: string | null; fim: string | null };
export async function sessoesDo(alunoId: string) {
  const sb = await supabase();
  return (certo(await sb.rpc("sessoes", { p_aluno: alunoId })) as Sessao[]).map((s) => ({ ...s, series: Number(s.series), quilos: Number(s.quilos) }));
}
export type Preferencias = { meta_semanal: number; favoritos: string[]; medidas_adiadas: string | null; agenda: string[]; agua_meta: number; no_ranking: boolean };
export async function preferenciasDo(alunoId: string) {
  const sb = await supabase();
  return (certo(await sb.from("preferencias").select("meta_semanal,favoritos,medidas_adiadas,agenda,agua_meta,no_ranking").eq("aluno_id", alunoId).maybeSingle()) as Preferencias | null) ?? { meta_semanal: 3, favoritos: [], medidas_adiadas: null, agenda: [], agua_meta: 2000, no_ranking: false };
}
export type Aviso = { id: string; titulo: string; texto: string; ate: string | null; criado_em: string };
/** Avisos ainda valendo, do mais novo para o mais antigo. */
export async function avisosDa(academiaId: string) {
  const sb = await supabase();
  return certo(await sb.from("avisos").select("id,titulo,texto,ate,criado_em").eq("academia_id", academiaId).or(`ate.is.null,ate.gte.${hoje()}`).order("criado_em", { ascending: false }).limit(20)) as Aviso[];
}

export type Presente = { aluno_id: string; treino: string | null; feitas: number; total: number | null; ultima: string };
/** Movimento das últimas 8 semanas e quem já treinou hoje, para a equipe. */
export async function movimentoDa(academiaId: string) {
  const sb = await supabase();
  const [dias, presentes] = await Promise.all([sb.rpc("movimento", { p_academia: academiaId }), sb.rpc("treinos_de_hoje", { p_academia: academiaId })]);
  return { dias: certo(dias) as { dia: string; alunos: number }[], presentes: certo(presentes) as Presente[] };
}
/** Últimos 6 meses, do mais antigo para o atual. */
export async function recebidoPorMes(academiaId: string) {
  const sb = await supabase();
  return (certo(await sb.rpc("recebido_por_mes", { p_academia: academiaId })) as { mes: string; total: number }[]).map((m) => ({ mes: m.mes, total: Number(m.total) }));
}
/** Alunos que têm pelo menos um treino montado pela equipe. O que o aluno criou sozinho não conta. */
export async function comTreino(academiaId: string) {
  const sb = await supabase();
  return new Set((certo(await sb.from("treinos").select("aluno_id").eq("academia_id", academiaId).eq("ativo", true).eq("do_aluno", false)) as { aluno_id: string }[]).map((t) => t.aluno_id));
}

export async function nascimentoDo(alunoId: string) {
  const sb = await supabase();
  return (certo(await sb.from("cadastros").select("nascimento").eq("aluno_id", alunoId).maybeSingle()) as { nascimento: string } | null)?.nascimento ?? null;
}
export type Medida = { dia: string; peso: number; altura: number | null };
/** Peso e altura, do mais antigo para o mais novo. O banco só devolve para o próprio aluno. */
export async function medidasDo(alunoId: string) {
  const sb = await supabase();
  return (certo(await sb.from("medidas").select("dia,peso,altura").eq("aluno_id", alunoId).order("dia", { ascending: false }).limit(200)) as Medida[]).map((m) => ({ ...m, peso: Number(m.peso) })).reverse();
}

export async function objetivoDo(alunoId: string) {
  const sb = await supabase();
  return certo(await sb.from("objetivos").select("objetivo,nivel").eq("aluno_id", alunoId).maybeSingle()) as { objetivo: Objetivo; nivel: Nivel } | null;
}
/** Água por dia, dos últimos registros. O banco só devolve para o próprio aluno. */
export async function aguaDo(alunoId: string) {
  const sb = await supabase();
  return new Map((certo(await sb.from("agua").select("dia,ml").eq("aluno_id", alunoId).order("dia", { ascending: false }).limit(14)) as { dia: string; ml: number }[]).map((a) => [a.dia, a.ml]));
}
export type Atividade = { id: string; tipo: string; dia: string; minutos: number; km: number | null };
export async function atividadesDo(alunoId: string) {
  const sb = await supabase();
  return (certo(await sb.from("atividades").select("id,tipo,dia,minutos,km").eq("aluno_id", alunoId).order("dia", { ascending: false }).order("criado_em", { ascending: false }).limit(400)) as Atividade[]).map((a) => ({ ...a, km: a.km === null ? null : Number(a.km) }));
}
export type Avaliacao = { treino_id: string; dia: string; esforco: number; comentario: string };
export async function avaliacoesDo(alunoId: string) {
  const sb = await supabase();
  return certo(await sb.from("avaliacoes").select("treino_id,dia,esforco,comentario").eq("aluno_id", alunoId).order("dia", { ascending: false }).limit(10)) as Avaliacao[];
}
export async function rankingDa(academiaId: string) {
  const sb = await supabase();
  return (certo(await sb.rpc("ranking", { p_academia: academiaId })) as { nome: string; dias: number; eu: boolean }[]).map((p) => ({ ...p, dias: Number(p.dias) }));
}
export type SerieFeita = { dia: string; numero: number; reps: number | null; carga: number | null };
/** Séries de um exercício, da mais nova para a mais antiga. */
export async function seriesDoExercicio(alunoId: string, exercicio: string) {
  const sb = await supabase();
  return (certo(await sb.from("series_feitas").select("dia,numero,reps,carga").eq("aluno_id", alunoId).eq("exercicio", exercicio).order("dia", { ascending: false }).order("numero").limit(200)) as SerieFeita[]).map((s) => ({ ...s, carga: s.carga === null ? null : Number(s.carga) }));
}

/** Medidas da avaliação física, na ordem em que aparecem na tela. */
export const CIRCUNFERENCIAS = { pescoco: "Pescoço", ombros: "Ombros", peito: "Peito", cintura: "Cintura", abdomen: "Abdômen", quadril: "Quadril", braco_d: "Braço direito", braco_e: "Braço esquerdo", coxa_d: "Coxa direita", coxa_e: "Coxa esquerda", panturrilha_d: "Panturrilha direita", panturrilha_e: "Panturrilha esquerda" } as const;
export type Circunferencia = keyof typeof CIRCUNFERENCIAS;
export type AvaliacaoFisica = { id: string; dia: string; feita_por: string; peso: number; altura: number | null; gordura: number | null; observacao: string } & Record<Circunferencia, number | null>;
/** Da mais nova para a mais antiga. O banco só devolve para o aluno e, com a autorização dele, para os professores. */
export async function avaliacoesFisicasDo(alunoId: string) {
  const sb = await supabase(), n = (v: unknown) => (v === null ? null : Number(v));
  const linhas = certo(await sb.from("avaliacoes_fisicas").select(`id,dia,feita_por,peso,altura,gordura,observacao,${Object.keys(CIRCUNFERENCIAS).join(",")}`).eq("aluno_id", alunoId).order("dia", { ascending: false }).limit(60)) as unknown as AvaliacaoFisica[];
  return linhas.map((l) => ({ ...l, peso: Number(l.peso), gordura: n(l.gordura), ...Object.fromEntries(Object.keys(CIRCUNFERENCIAS).map((c) => [c, n(l[c as Circunferencia])])) })) as AvaliacaoFisica[];
}
export async function autorizouAvaliacao(alunoId: string) {
  const sb = await supabase();
  return certo(await sb.from("autorizacoes").select("aluno_id").eq("aluno_id", alunoId)).length > 0;
}
/** Para o professor: quem autorizou e quando foi a última avaliação de cada um. */
export async function avaliacoesDaAcademia(academiaId: string) {
  const sb = await supabase();
  const [a, f] = await Promise.all([sb.from("autorizacoes").select("aluno_id").eq("academia_id", academiaId), sb.from("avaliacoes_fisicas").select("aluno_id,dia").eq("academia_id", academiaId).order("dia")]);
  return { autorizados: new Set((certo(a) as { aluno_id: string }[]).map((x) => x.aluno_id)), ultimas: new Map((certo(f) as { aluno_id: string; dia: string }[]).map((x) => [x.aluno_id, x.dia])) };
}
export type Informacoes = { endereco: string; whatsapp: string | null; instagram: string; semana: string; sabado: string; domingo: string };
export async function informacoesDa(academiaId: string) {
  const sb = await supabase();
  return certo(await sb.from("informacoes").select("endereco,whatsapp,instagram,semana,sabado,domingo").eq("academia_id", academiaId).maybeSingle()) as Informacoes | null;
}
export async function conviteDa(academiaId: string) {
  const sb = await supabase();
  return (certo(await sb.from("convites").select("codigo").eq("academia_id", academiaId).maybeSingle()) as { codigo: string } | null)?.codigo ?? "";
}
/** Depois de quantos dias o app sugere uma avaliação nova. */
export const REAVALIAR = 60;
export type Mensagem = { id: string; nome: string; contato: string; texto: string; criado_em: string; respondida_em: string | null };
export async function mensagens() {
  const sb = await supabase();
  return certo(await sb.from("mensagens_ajuda").select("id,nome,contato,texto,criado_em,respondida_em").order("criado_em", { ascending: false }).limit(200)) as Mensagem[];
}
export async function mensagensNovas() {
  const sb = await supabase(), { count, error } = await sb.from("mensagens_ajuda").select("id", { count: "exact", head: true }).is("respondida_em", null);
  certo({ data: true, error });
  return count ?? 0;
}
