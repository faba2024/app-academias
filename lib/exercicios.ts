import dados from "./exercicios.json";

export type Exercicio = {
  id: string; grupo: string; nome: string; aparelho: string; trabalha: string;
  dose: (string | number)[]; tempo: number; ciclo: boolean; passos: string[];
  erros: { nome: string; porque: string; corrige: string }[];
};
export const EXERCICIOS = dados.lista as Exercicio[];
export const PASTA_4D = dados.pasta;
export const GRUPOS = [...new Set(EXERCICIOS.map((e) => e.grupo))];

// Revisão por profissional de educação física. Enquanto o exercício não estiver aqui, a tela avisa que falta revisar.
// Modelo: "supino-reto": { aprovado_por: "Nome, CREF 000000-G/BA", aprovado_em: "2027-01-31" },
export const APROVACOES: Record<string, { aprovado_por: string; aprovado_em: string }> = {};
