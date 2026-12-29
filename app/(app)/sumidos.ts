import type { Membro } from "@/lib/dados";
import { diasDesde } from "@/lib/formato";

/** Alunos ativos parados há mais de 10 dias. Quem nunca treinou conta desde o cadastro. */
export const sumidos = (alunos: Membro[], ultimos: Map<string, string>) =>
  alunos.filter((a) => a.ativo).map((a) => ({ aluno: a, dias: diasDesde(ultimos.get(a.id) ?? a.criado_em), nunca: !ultimos.has(a.id) }))
    .filter((s) => s.dias > 10).sort((a, b) => b.dias - a.dias);
