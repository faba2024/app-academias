import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acesso, alunoDa, membrosDa, treinosDo, treinosRecentes, type Item } from "@/lib/dados";
import { EXERCICIOS, GRUPOS } from "@/lib/exercicios";
import { minutosDe, capaDe } from "@/lib/treinos";
import { plural } from "@/lib/formato";
import { Capa } from "@/app/foto";
import { Moldura } from "@/app/moldura";
import { Montador } from "./montador";

export const metadata: Metadata = { title: "Montar treino" };
export default async function PaginaTreino({ params, searchParams }: { params: Promise<{ slug: string; id: string }>; searchParams: Promise<{ t?: string; copiar?: string }> }) {
  const [{ slug, id }, { t, copiar }] = [await params, await searchParams], { academia, papel } = await acesso(slug, "professor", "dono");
  const aluno = await alunoDa(academia.id, id), base = `/a/${slug}/alunos/${id}`;
  const treino = t ? (await treinosDo(id)).find((x) => x.id === t) ?? notFound() : null;
  const [prontos, membros] = treino ? [[], []] : await Promise.all([treinosRecentes(academia.id), membrosDa(academia.id)]);
  const modelo = copiar ? prontos.find((x) => x.id === copiar) : null, nomes = new Map(membros.map((m) => [m.id, m.nome]));
  const parte = (i: Item, novo: boolean) => ({ id: novo ? null : i.id, exercicio: i.exercicio, series: i.series, reps: i.reps, carga: novo || i.carga === null ? "" : String(i.carga).replace(".", ","), descanso: i.descanso, nota: i.nota });
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>{aluno.nome}</Link>
      <h1>{treino ? "Editar treino" : "Montar treino"}</h1>
      {prontos.length > 0 && !modelo && (
        <section><h2>Começar de um treino pronto</h2>
          <ul className="trilho">{prontos.map((p) => <li key={p.id}><Link href={`${base}/treino?copiar=${p.id}`}><Capa nome={capaDe(p.itens)} classe="media baixa"><h3>{p.nome}</h3><p>{plural(p.itens.length, "exercício", "exercícios")}, {minutosDe(p.itens)} min. De {nomes.get(p.aluno_id) ?? "outro aluno"}</p></Capa></Link></li>)}</ul></section>
      )}
      <Montador key={treino?.id ?? modelo?.id ?? "novo"} slug={slug} aluno={id} treino={treino?.id ?? null} nome={treino?.nome ?? modelo?.nome ?? ""} grupos={GRUPOS}
        itens={(treino ?? modelo)?.itens.map((i) => parte(i, !treino)) ?? []}
        catalogo={EXERCICIOS.map((e) => ({ id: e.id, nome: e.nome, grupo: e.grupo, trabalha: e.trabalha, series: Number(e.dose[0]), reps: String(e.dose[1]), descanso: parseInt(String(e.dose[2])) || 0 }))} />
    </Moldura>
  );
}
