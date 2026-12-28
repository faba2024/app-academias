import type { Metadata } from "next";
import Link from "next/link";
import { acesso, objetivoDo } from "@/lib/dados";
import { plural } from "@/lib/formato";
import { itensDe, paraVoce, PROGRAMAS } from "@/lib/programas";
import { minutosDe } from "@/lib/treinos";
import { Capa } from "@/app/foto";
import { Moldura } from "@/app/moldura";
import { EscolheObjetivo } from "./objetivo";

export const metadata: Metadata = { title: "Treinos prontos" };
export default async function Programas({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno"), base = `/a/${academia.slug}`, o = await objetivoDo(membro);
  const bons = PROGRAMAS.filter((p) => paraVoce(p, o)), outros = PROGRAMAS.filter((p) => !bons.includes(p));
  const lista = (l: typeof PROGRAMAS) => <ul className="cartazes">{l.map((p) => { const min = p.treinos.map((t) => minutosDe(itensDe(t.exercicios))); return (
    <li key={p.id}><Link href={`${base}/programas/${p.id}`}><Capa nome={p.capa} classe="cartaz"><p className="capa-olho">{plural(p.treinos.length, "treino", "treinos")}, {Math.min(...min) === Math.max(...min) ? "" : `de ${Math.min(...min)} a `}{Math.max(...min)} min</p><h3>{p.nome}</h3><p>{p.texto}</p></Capa></Link></li>); })}</ul>;
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={`${base}/treinos`}>Treinos</Link>
      <div className="abre"><h1>Treinos prontos</h1><p className="suave">Conte o que você busca e veja os que mais combinam. O professor também vê seu objetivo, para montar o seu treino.</p></div>
      <EscolheObjetivo slug={academia.slug} atual={o} />
      {bons.length > 0 && <section><h2>Combinam com você</h2>{lista(bons)}</section>}
      <section>{bons.length > 0 && <h2>Outros</h2>}{lista(outros)}</section>
      <p className="suave nota">São modelos gerais, ainda não revisados por um profissional de educação física. Mostre ao professor antes de começar, principalmente se você tem dor, lesão ou problema de saúde.</p>
    </Moldura>
  );
}
