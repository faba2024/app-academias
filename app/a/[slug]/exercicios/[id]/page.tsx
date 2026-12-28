import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acesso } from "@/lib/dados";
import { APROVACOES, EXERCICIOS, PASTA_4D } from "@/lib/exercicios";
import { Moldura } from "@/app/moldura";
import { Foto } from "@/app/foto";
import { ChamarProfessor } from "@/app/chamados";
import { Instrutor } from "./instrutor";

type Props = { params: Promise<{ slug: string; id: string }> };
const acha = (id: string) => EXERCICIOS.find((e) => e.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: acha((await params).id)?.nome ?? "Exercício" };
}

export default async function PaginaExercicio({ params }: Props) {
  const { slug, id } = await params;
  const { academia, papel } = await acesso(slug);
  const exercicio = acha(id);
  if (!exercicio) notFound();
  const base = `/a/${academia.slug}/exercicios`, aprovacao = APROVACOES[id];
  const [series, reps, descanso] = exercicio.dose;
  const outros = EXERCICIOS.filter((e) => e.grupo === exercicio.grupo && e.id !== id);
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>Todos os exercícios</Link>
      <Instrutor key={id} exercicio={exercicio} pasta={PASTA_4D} destaque={academia.cor_destaque}>
        <div className="abre">
          <h1>{exercicio.nome}</h1>
          <p className="suave">{exercicio.nome.startsWith(exercicio.aparelho) ? "" : `${exercicio.aparelho}. `}Trabalha: {exercicio.trabalha.toLowerCase()}.</p>
        </div>
        <dl className="nums">
          {exercicio.ciclo ? <div><dt>por treino</dt><dd>{reps}</dd></div> : <>
            <div><dt>séries</dt><dd>{series}</dd></div>
            <div><dt>{exercicio.tempo ? "por série" : "repetições"}</dt><dd>{reps}</dd></div>
            <div><dt>descanso</dt><dd>{descanso}</dd></div>
          </>}
        </dl>
      </Instrutor>
      <p className="suave nota">
        Séries, repetições e tempos são exemplos. Quem define o seu treino é o professor.{" "}
        {aprovacao
          ? `Exercício revisado por ${aprovacao.aprovado_por} em ${aprovacao.aprovado_em.split("-").reverse().join("/")}.`
          : "Este exercício ainda não foi revisado por um profissional de educação física."}
        {" "}Se sentir dor, pare e fale com o professor.
      </p>
      {papel === "aluno" && <ChamarProfessor slug={slug} exercicio={id} />}
      <section>
        <h2>Mais em {exercicio.grupo.toLowerCase()}</h2>
        <ul className="vitrine">{outros.map((e) => <li key={e.id}><Link href={`${base}/${e.id}`} prefetch={false}><Foto id={e.id} tam={132} /><span>{e.nome}</span></Link></li>)}</ul>
      </section>
    </Moldura>
  );
}
