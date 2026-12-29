import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { acesso, treinosDo } from "@/lib/dados";
import { CATALOGO, GRUPOS, parteDe } from "@/lib/montar";
import { Moldura } from "@/app/moldura";
import { Montador } from "../../../alunos/[id]/treino/montador";
import { salvarMeuTreino } from "../../../acoes-aluno";

export const metadata: Metadata = { title: "Editar treino" };
export default async function EditarTreino({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { papel, membro } = await acesso("aluno");
  const t = (await treinosDo(membro)).find((x) => x.id === id && x.do_aluno) ?? notFound();
  return (
    <Moldura papel={papel} largo volta={[`/treinos/${id}`, t.nome]} titulo="Editar treino">
      <Montador salvar={salvarMeuTreino.bind(null, id)} meu nome={t.nome} grupos={GRUPOS} catalogo={CATALOGO} itens={t.itens.map((i) => parteDe(i, false))} />
    </Moldura>
  );
}
