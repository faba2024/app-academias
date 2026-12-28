import { EXERCICIOS } from "./exercicios";
import { unidade } from "./unidade";

export { unidade };

type Item = { exercicio: string; series: number; descanso: number; reps?: string };
const CAPA: Record<string, string> = { Peito: "peito", Costas: "costas", Ombros: "ombros", "Braços": "bracos", Pernas: "pernas", "Abdômen": "abdomen", Cardio: "cardio" };
export const capaDoGrupo = (g: string) => CAPA[g] ?? "entrada";
const exercicio = (id: string) => EXERCICIOS.find((e) => e.id === id);
export const nomeDe = (id: string) => exercicio(id)?.nome ?? id;
export const grupoDe = (id: string) => exercicio(id)?.grupo ?? "Outros";

/** Grupos do treino, do que tem mais séries para o que tem menos. */
export function gruposDe(itens: Item[]) {
  const n = new Map<string, number>();
  for (const i of itens) n.set(grupoDe(i.exercicio), (n.get(grupoDe(i.exercicio)) ?? 0) + i.series);
  return [...n].sort((a, b) => b[1] - a[1]).map(([g]) => g);
}
export function capaDe(itens: Item[]) {
  if (itens.some((i) => i.exercicio === "elevacao-pelvica" || i.exercicio === "gluteo-polia")) return "gluteos";
  return capaDoGrupo(gruposDe(itens)[0]);
}
/** Tempo estimado: 45 segundos por série (ou os minutos do cardio) mais os descansos, arredondado de 5 em 5 minutos. */
export const minutosDe = (itens: Item[]) => Math.max(5, Math.round(itens.reduce((s, i) => s + i.series * ((i.reps && unidade(i.reps) === "min" ? parseInt(i.reps) * 60 || 45 : 45) + i.descanso), 0) / 300) * 5);
export const seriesDe = (itens: Item[]) => itens.reduce((s, i) => s + i.series, 0);

const DIA = 864e5;
export const soma = (d: string, n: number) => new Date(Date.parse(d) + n * DIA).toISOString().slice(0, 10);
/** Segunda-feira da semana daquele dia. */
export const segunda = (d: string) => soma(d, -((new Date(Date.parse(d)).getUTCDay() + 6) % 7));
/** 0 para segunda, 6 para domingo. */
export const diaDaSemana = (d: string) => (new Date(Date.parse(d)).getUTCDay() + 6) % 7;
/** Semanas seguidas batendo a meta. A semana atual só entra quando já bateu. */
export function sequencia(dias: Set<string>, meta: number, hoje: string) {
  const conta = (s: string) => Array.from({ length: 7 }, (_, i) => soma(s, i)).filter((d) => dias.has(d)).length;
  let s = segunda(hoje), n = conta(s) >= meta ? 1 : 0;
  while (conta((s = soma(s, -7))) >= meta) n++;
  return n;
}
export const toneladas = (kg: number) => (kg >= 1000 ? `${(kg / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} t` : `${Math.round(kg).toLocaleString("pt-BR")} kg`);
export function duracao(s: { inicio: string | null; fim: string | null }) {
  const m = s.inicio && s.fim ? Math.round((Date.parse(s.fim) - Date.parse(s.inicio)) / 6e4) : 0;
  return m >= 5 && m <= 240 ? `${m} min` : null;
}
