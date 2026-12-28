import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { acesso, avaliacoesDo, certo, evolucaoDo, treinosDo } from "@/lib/dados";
import { APROVACOES, EXERCICIOS, PASTA_4D } from "@/lib/exercicios";
import { hoje } from "@/lib/formato";
import { capaDe } from "@/lib/treinos";
import { tema } from "@/app/tema";
import { Execucao, type Feita } from "./execucao";

export const metadata: Metadata = { title: "Treinando" };
export default async function Fazer({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params, { academia, membro, sb } = await acesso(slug, "aluno"), dia = hoje();
  const [treinos, pontos, series, avaliacoes] = await Promise.all([treinosDo(membro), evolucaoDo(membro),
    sb.from("series_feitas").select("item_id,numero,reps,carga,feita_em").eq("aluno_id", membro).eq("treino_id", id).eq("dia", dia), avaliacoesDo(membro)]);
  const treino = treinos.find((t) => t.id === id) ?? notFound();
  if (!treino.itens.length) notFound();
  const linhas = certo(series) as { item_id: string | null; numero: number; reps: number | null; carga: number | null; feita_em: string }[];
  const feitas: Feita[] = linhas.flatMap((f) => (f.item_id ? [{ item: f.item_id, numero: f.numero, reps: f.reps, carga: f.carga === null ? null : Number(f.carga) }] : []));
  // Última carga usada, para já vir preenchida, e a maior antes de hoje, para reconhecer recorde.
  const ultima: Record<string, number> = {}, maior: Record<string, number> = {};
  for (const p of pontos) if (p.carga !== null) { ultima[p.exercicio] = Number(p.carga); if (p.dia < dia) maior[p.exercicio] = Math.max(maior[p.exercicio] ?? 0, Number(p.carga)); }
  const usados = new Set(treino.itens.map((i) => i.exercicio));
  return (
    <div className="tela" style={tema(academia)}>
      <Execucao key={`${id}-${dia}`} slug={slug} treino={id} nome={treino.nome} academia={academia.nome} capa={capaDe(treino.itens)} feitas={feitas} ultima={ultima} maior={maior}
        inicio={linhas.map((l) => l.feita_em).sort()[0] ?? null} fim={linhas.map((l) => l.feita_em).sort().at(-1) ?? null} avaliacao={avaliacoes.find((v) => v.treino_id === id && v.dia === dia) ?? null} doAluno={treino.do_aluno} pasta={PASTA_4D} destaque={academia.cor_destaque}
        aprovados={Object.keys(APROVACOES)} exercicios={EXERCICIOS.filter((e) => usados.has(e.id))} itens={treino.itens.map((i) => ({ ...i, carga: i.carga === null ? null : Number(i.carga) }))} />
    </div>
  );
}
