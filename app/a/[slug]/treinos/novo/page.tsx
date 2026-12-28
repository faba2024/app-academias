import type { Metadata } from "next";
import Link from "next/link";
import { acesso, treinosDo } from "@/lib/dados";
import { CATALOGO, GRUPOS, parteDe } from "@/lib/montar";
import { Moldura } from "@/app/moldura";
import { Montador } from "../../alunos/[id]/treino/montador";
import { salvarMeuTreino } from "../../acoes-aluno";

export const metadata: Metadata = { title: "Montar meu treino" };
export default async function NovoTreino({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ copiar?: string | string[] }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno"), { copiar } = await searchParams, base = `/a/${academia.slug}/treinos`;
  const modelo = copiar ? (await treinosDo(membro)).find((t) => t.id === copiar) : undefined;
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>Treinos</Link>
      <h1>Montar meu treino</h1>
      <Montador salvar={salvarMeuTreino.bind(null, academia.slug, null)} meu nome={modelo ? `${modelo.nome} (meu)`.slice(0, 60) : ""} grupos={GRUPOS} catalogo={CATALOGO} itens={modelo?.itens.map((i) => parteDe(i, true)) ?? []} />
    </Moldura>
  );
}
