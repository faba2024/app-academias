import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acesso, treinosDo } from "@/lib/dados";
import { CATALOGO, GRUPOS, parteDe } from "@/lib/montar";
import { Moldura } from "@/app/moldura";
import { Montador } from "../../../alunos/[id]/treino/montador";
import { salvarMeuTreino } from "../../../acoes-aluno";

export const metadata: Metadata = { title: "Editar treino" };
export default async function EditarTreino({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params, { academia, papel, membro } = await acesso(slug, "aluno");
  const t = (await treinosDo(membro)).find((x) => x.id === id && x.do_aluno) ?? notFound();
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={`/a/${slug}/treinos/${id}`}>{t.nome}</Link>
      <h1>Editar treino</h1>
      <Montador salvar={salvarMeuTreino.bind(null, slug, id)} meu nome={t.nome} grupos={GRUPOS} catalogo={CATALOGO} itens={t.itens.map((i) => parteDe(i, false))} />
    </Moldura>
  );
}
