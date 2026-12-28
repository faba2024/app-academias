import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acesso, evolucaoDo, preferenciasDo, seriesDoExercicio } from "@/lib/dados";
import { diaMes, quilos } from "@/lib/formato";
import { APROVACOES, EXERCICIOS, PASTA_4D } from "@/lib/exercicios";
import { Moldura } from "@/app/moldura";
import { Foto } from "@/app/foto";
import { ChamarProfessor } from "@/app/chamados";
import { maxima, unidade } from "@/lib/unidade";
import { Linha } from "../../linha";
import { Favorito } from "../favorito";
import { Instrutor } from "./instrutor";

type Props = { params: Promise<{ slug: string; id: string }> };
const acha = (id: string) => EXERCICIOS.find((e) => e.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: acha((await params).id)?.nome ?? "Exercício" };
}

export default async function PaginaExercicio({ params }: Props) {
  const { slug, id } = await params;
  const { academia, papel, membro } = await acesso(slug), aluno = papel === "aluno";
  const exercicio = acha(id);
  if (!exercicio) notFound();
  const base = `/a/${academia.slug}/exercicios`, aprovacao = APROVACOES[id];
  const [series, reps, descanso] = exercicio.dose;
  const [pref, pontos, series_] = aluno ? await Promise.all([preferenciasDo(membro), evolucaoDo(membro), seriesDoExercicio(membro, id)]) : [null, [], []];
  const dias = [...new Set(series_.map((s) => s.dia))].slice(0, 5), estimada = Math.max(0, ...series_.map((s) => maxima(s.carga ?? 0, s.reps ?? 0) ?? 0)), un = unidade(String(exercicio.dose[1]));
  const minhas = pontos.filter((p) => p.exercicio === id && Number(p.carga) > 0), ultima = minhas.at(-1), maior = Math.max(0, ...minhas.map((p) => Number(p.carga)));
  const outros = EXERCICIOS.filter((e) => e.grupo === exercicio.grupo && e.id !== id);
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>Todos os exercícios</Link>
      <Instrutor key={id} exercicio={exercicio} pasta={PASTA_4D} destaque={academia.cor_destaque}>
        <div className="abre">
          <div className="titulo"><h1>{exercicio.nome}</h1>{pref && <Favorito slug={slug} id={id} nome={exercicio.nome} sim={pref.favoritos.includes(id)} />}</div>
          <p className="suave">{exercicio.nome.startsWith(exercicio.aparelho) ? "" : `${exercicio.aparelho}. `}Trabalha: {exercicio.trabalha.toLowerCase()}.</p>
        </div>
        <dl className="nums">
          {exercicio.ciclo ? <div><dt>por treino</dt><dd>{reps}</dd></div> : <>
            <div><dt>séries</dt><dd>{series}</dd></div>
            <div><dt>{exercicio.tempo ? "por série" : "repetições"}</dt><dd>{reps}</dd></div>
            <div><dt>descanso</dt><dd>{descanso}</dd></div>
          </>}
        </dl>
        {ultima && <p className="recado">Sua última carga foi <strong>{quilos(Number(ultima.carga))}</strong>, em {diaMes(ultima.dia)}. A maior foi <strong>{quilos(maior)}</strong>.</p>}
      </Instrutor>
      <p className="suave nota">
        Séries, repetições e tempos são exemplos. Quem define o seu treino é o professor.{" "}
        {aprovacao
          ? `Exercício revisado por ${aprovacao.aprovado_por} em ${aprovacao.aprovado_em.split("-").reverse().join("/")}.`
          : "Este exercício ainda não foi revisado por um profissional de educação física."}
        {" "}Se sentir dor, pare e fale com o professor.
      </p>
      {dias.length > 0 && <section><h2>Seu histórico</h2>
        {minhas.length > 1 && <Linha nome={exercicio.nome} pontos={minhas.map((p) => ({ dia: p.dia, carga: Number(p.carga) }))} />}
        {estimada > 0 && un === "reps" && <p>Carga máxima estimada: <b>{quilos(estimada)}</b>. <span className="suave">É uma conta feita pelas suas séries, não um peso para tentar sozinho.</span></p>}
        <ul className="lista">{dias.map((d) => <li key={d}><b>{diaMes(d)}</b><span className="direita">{series_.filter((s) => s.dia === d).map((s) => `${s.reps ?? "?"}${un === "reps" ? "" : ` ${un}`}${s.carga ? ` × ${quilos(s.carga)}` : ""}`).join(", ")}</span></li>)}</ul></section>}
      {aluno && <ChamarProfessor slug={slug} exercicio={id} />}
      <section>
        <h2>Mais em {exercicio.grupo.toLowerCase()}</h2>
        <ul className="vitrine">{outros.map((e) => <li key={e.id}><Link href={`${base}/${e.id}`} prefetch={false}><Foto id={e.id} tam={300} /><span>{e.nome}</span></Link></li>)}</ul>
      </section>
    </Moldura>
  );
}
