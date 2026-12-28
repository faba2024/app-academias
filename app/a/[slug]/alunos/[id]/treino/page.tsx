import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acesso, alunoDa, membrosDa, treinosDo, treinosRecentes } from "@/lib/dados";
import { CATALOGO, GRUPOS, parteDe } from "@/lib/montar";
import { minutosDe, capaDe } from "@/lib/treinos";
import { plural } from "@/lib/formato";
import { Capa } from "@/app/foto";
import { Moldura } from "@/app/moldura";
import { salvarTreino } from "../../../acoes";
import { Montador } from "./montador";

export const metadata: Metadata = { title: "Montar treino" };
export default async function PaginaTreino({ params, searchParams }: { params: Promise<{ slug: string; id: string }>; searchParams: Promise<{ t?: string; copiar?: string }> }) {
  const [{ slug, id }, { t, copiar }] = [await params, await searchParams], { academia, papel } = await acesso(slug, "professor", "dono");
  const aluno = await alunoDa(academia.id, id), base = `/a/${slug}/alunos/${id}`;
  const treino = t ? (await treinosDo(id)).find((x) => x.id === t) ?? notFound() : null;
  const [prontos, membros] = treino ? [[], []] : await Promise.all([treinosRecentes(academia.id), membrosDa(academia.id)]);
  const modelo = copiar ? prontos.find((x) => x.id === copiar) : null, nomes = new Map(membros.map((m) => [m.id, m.nome]));
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>{aluno.nome}</Link>
      <h1>{treino ? "Editar treino" : "Montar treino"}</h1>
      {prontos.length > 0 && !modelo && (
        <section><h2>Começar de um treino pronto</h2>
          <ul className="trilho">{prontos.map((p) => <li key={p.id}><Link href={`${base}/treino?copiar=${p.id}`}><Capa nome={capaDe(p.itens)} classe="media baixa"><h3>{p.nome}</h3><p>{plural(p.itens.length, "exercício", "exercícios")}, {minutosDe(p.itens)} min. De {nomes.get(p.aluno_id) ?? "outro aluno"}</p></Capa></Link></li>)}</ul></section>
      )}
      <Montador key={treino?.id ?? modelo?.id ?? "novo"} salvar={salvarTreino.bind(null, slug, id, treino?.id ?? null)} nome={treino?.nome ?? modelo?.nome ?? ""} grupos={GRUPOS}
        itens={(treino ?? modelo)?.itens.map((i) => parteDe(i, !treino)) ?? []}
        catalogo={CATALOGO} />
    </Moldura>
  );
}
