import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acesso } from "@/lib/dados";
import { plural } from "@/lib/formato";
import { itensDe, PROGRAMAS } from "@/lib/programas";
import { minutosDe, nomeDe } from "@/lib/treinos";
import { Capa, Foto } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { BotaoAcao } from "@/app/pecas";
import { usarPrograma } from "../../acoes-aluno";

export const metadata: Metadata = { title: "Treino pronto" };
export default async function UmPrograma({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params, { academia, papel } = await acesso(slug, "aluno"), base = `/a/${academia.slug}`, p = PROGRAMAS.find((x) => x.id === id) ?? notFound();
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={`${base}/programas`}>Treinos prontos</Link>
      <div className="duas">
        <div className="casa-lado">
          <Capa nome={p.capa} classe="cartaz alto" ja><p className="capa-olho">{plural(p.treinos.length, "treino", "treinos")}</p><h1>{p.nome}</h1><p>{p.texto}</p></Capa>
          <BotaoAcao cheio acao={usarPrograma.bind(null, slug, p.id)} nome="Usar este treino" />
          <p className="suave nota">Entra em Treinos, e você pode mudar o que quiser. É um modelo geral, ainda não revisado por um profissional de educação física. Mostre ao professor antes de começar, e pare se sentir dor.</p>
        </div>
        <div className="casa-lado">{p.treinos.map((t) => { const itens = itensDe(t.exercicios); return (
          <section key={t.nome}><h2>{t.nome}</h2><p className="suave">Cerca de {minutosDe(itens)} min</p>
            <ol className="lista passo">{itens.map((i) => <li key={i.exercicio}><Link href={`${base}/exercicios/${i.exercicio}`} prefetch={false}><Foto id={i.exercicio} tam={60} /><span>{nomeDe(i.exercicio)}<small className="suave">{i.series > 1 ? `${i.series} séries de ` : ""}{i.reps}</small></span><Icone nome="vai" tam={20} /></Link></li>)}</ol></section>); })}</div>
      </div>
    </Moldura>
  );
}
