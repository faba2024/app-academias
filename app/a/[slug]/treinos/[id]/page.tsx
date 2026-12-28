import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acesso, evolucaoDo, sessoesDo, treinosDo } from "@/lib/dados";
import { diaMes, hoje, plural, quilos } from "@/lib/formato";
import { capaDe, minutosDe, nomeDe, seriesDe } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { Capa, Foto } from "@/app/foto";
import { Icone } from "@/app/icones";

export const metadata: Metadata = { title: "Treino" };
export default async function UmTreino({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params, { academia, papel, membro } = await acesso(slug, "aluno"), base = `/a/${academia.slug}`;
  const [treinos, sessoes, pontos] = await Promise.all([treinosDo(membro), sessoesDo(membro), evolucaoDo(membro)]), t = treinos.find((x) => x.id === id) ?? notFound();
  const ultima = sessoes.find((s) => s.treino_id === id), feitas = ultima?.dia === hoje() ? ultima.series : 0;
  const carga = new Map(pontos.filter((p) => p.carga !== null && Number(p.carga) > 0).map((p) => [p.exercicio, Number(p.carga)]));
  return (
    <Moldura academia={academia} papel={papel} largo>
      <div className="duas">
        <Capa nome={capaDe(t.itens)} classe="principal" ja>
          <p className="capa-olho">Montado por {t.montado_por}</p><h1>{t.nome}</h1>
          <p>{ultima ? feitas ? "Você já começou hoje." : `Última vez em ${diaMes(ultima.dia)}.` : "Primeira vez neste treino."}</p>
          <Link className="botao" href={`${base}/treinos/${id}/fazer`}><Icone nome="play" tam={20} />{feitas >= seriesDe(t.itens) ? "Rever treino" : feitas ? "Continuar treino" : "Começar treino"}</Link>
        </Capa>
        <div className="casa-lado">
          <dl className="placar"><div><dt>exercícios</dt><dd>{t.itens.length}</dd></div><div><dt>séries</dt><dd>{seriesDe(t.itens)}</dd></div><div><dt>minutos</dt><dd>{minutosDe(t.itens)}</dd></div></dl>
          <section><h2>Exercícios</h2><ol className="lista passo">{t.itens.map((i) => { const c = carga.get(i.exercicio) ?? (i.carga === null ? null : Number(i.carga)); return (
            <li key={i.id}><Link href={`${base}/exercicios/${i.exercicio}`}><Foto id={i.exercicio} tam={76} /><span>{nomeDe(i.exercicio)}<small className="suave">{plural(i.series, "série", "séries")} de {i.reps}{c ? `, ${quilos(c)}` : ""}</small></span><Icone nome="vai" tam={20} /></Link></li>); })}</ol></section>
        </div>
      </div>
    </Moldura>
  );
}
