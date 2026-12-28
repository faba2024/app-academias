import type { Metadata } from "next";
import { acesso, nascimentoDo, preferenciasDo, rankingDa, sessoesDo } from "@/lib/dados";
import { hoje, idade, nomeMes, plural } from "@/lib/formato";
import { soma } from "@/lib/treinos";
import { Iniciais } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { BotaoAcao } from "@/app/pecas";
import { mudarRanking } from "../acoes-aluno";

export const metadata: Metadata = { title: "Desafio do mês" };
export default async function Ranking({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno"), dia = hoje(), mes = dia.slice(0, 7);
  const [lista, sessoes, pref, nascimento] = await Promise.all([rankingDa(academia.id), sessoesDo(membro), preferenciasDo(membro), nascimentoDo(membro)]);
  const meus = new Set(sessoes.filter((s) => s.dia.startsWith(mes)).map((s) => s.dia)).size, meta = pref.meta_semanal * 4, menor = nascimento !== null && idade(nascimento) < 18;
  const [ano, m] = mes.split("-").map(Number), restam = Number(soma(new Date(Date.UTC(ano, m, 1)).toISOString().slice(0, 10), -1).slice(8)) - Number(dia.slice(8)), cabem = restam + (sessoes.some((s) => s.dia === dia) ? 0 : 1);
  return (
    <Moldura academia={academia} papel={papel}>
      <div className="abre"><h1>Desafio de {nomeMes(dia)}</h1><p className="suave">{meta} dias de treino no mês, pela sua meta de {pref.meta_semanal} por semana.</p></div>
      <section className="painel desafio"><p><b className="valor">{meus}</b> <span className="suave">de {meta} dias</span></p><i className="agua-barra" style={{ ["--p" as string]: `${Math.min(100, (meus / meta) * 100)}%` }} />
        <p>{meus >= meta ? "Desafio completo. Bom trabalho!" : meta - meus <= cabem ? `Faltam ${meta - meus}, e ${restam ? `o mês ainda tem ${plural(restam, "dia", "dias")}` : "hoje é o último dia do mês"}.` : `${restam ? `O mês ainda tem ${plural(restam, "dia", "dias")}` : "Hoje é o último dia do mês"}. Aproveite, porque logo começa um desafio novo.`}</p></section>
      {!menor && <section>
        <h2>Ranking da academia</h2>
        {lista.length ? <ol className="lista ranking">{lista.map((p, n) => <li key={n} className={p.eu ? "eu" : undefined}><b className="lugar">{1 + lista.filter((x) => x.dias > p.dias).length}</b><Iniciais nome={p.nome} /><span className="cresce">{p.nome}{p.eu ? " (você)" : ""}</span><b>{plural(p.dias, "dia", "dias")}</b></li>)}</ol>
          : <p className="suave"><Icone nome="trofeu" tam={20} /> Ninguém entrou ainda neste mês. Seja o primeiro.</p>}
        <p className="suave nota">{pref.no_ranking ? "Os colegas da academia veem seu primeiro nome, a inicial do sobrenome e quantos dias você treinou no mês." : "Você só aparece se quiser. Os colegas veriam seu primeiro nome, a inicial do sobrenome e quantos dias você treinou no mês."}</p>
        <BotaoAcao key={String(pref.no_ranking)} cheio={!pref.no_ranking} acao={mudarRanking.bind(null, academia.slug, !pref.no_ranking)} nome={pref.no_ranking ? "Sair do ranking" : "Participar do ranking"} />
      </section>}
    </Moldura>
  );
}
