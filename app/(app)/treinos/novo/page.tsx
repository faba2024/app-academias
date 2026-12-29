import type { Metadata } from "next";
import { acesso, treinosDo } from "@/lib/dados";
import { CATALOGO, GRUPOS, parteDe } from "@/lib/montar";
import { Moldura } from "@/app/moldura";
import { Montador } from "../../alunos/[id]/treino/montador";
import { salvarMeuTreino } from "../../acoes-aluno";

export const metadata: Metadata = { title: "Montar meu treino" };
export default async function NovoTreino({ searchParams }: { searchParams: Promise<{ copiar?: string | string[] }> }) {
  const { papel, membro } = await acesso("aluno"), { copiar } = await searchParams;
  const modelo = copiar ? (await treinosDo(membro)).find((t) => t.id === copiar) : undefined;
  return (
    <Moldura papel={papel} largo volta={["/treinos", "Treinos"]} titulo="Montar meu treino">
      <Montador salvar={salvarMeuTreino.bind(null, null)} meu nome={modelo ? `${modelo.nome} (meu)`.slice(0, 60) : ""} grupos={GRUPOS} catalogo={CATALOGO} itens={modelo?.itens.map((i) => parteDe(i, true)) ?? []} />
    </Moldura>
  );
}
