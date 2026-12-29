import type { Metadata } from "next";
import Link from "next/link";
import { acesso, preferenciasDo, sessoesDo, treinosDo } from "@/lib/dados";
import { diaMes, diasDesde, hoje, plural } from "@/lib/formato";
import { capaDe, duracao, gruposDe, minutosDe, toneladas } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { Capa } from "@/app/foto";
import { Icone } from "@/app/icones";
import { proximoTreino } from "../proximo";

export const metadata: Metadata = { title: "Treinos" };
export default async function Treinos() {
  const { papel, membro } = await acesso("aluno");
  const [treinos, sessoes, pref] = await Promise.all([treinosDo(membro), sessoesDo(membro), preferenciasDo(membro)]), { treino, ultimo } = proximoTreino(treinos, sessoes, hoje(), pref.agenda);
  return (
    <Moldura papel={papel} largo titulo="Seus treinos" texto={treinos.length ? `${plural(treinos.length, "treino", "treinos")} na sua lista.` : undefined}>
      <div className="atalhos tres"><Link href="/programas"><Icone nome="prancheta" />Treinos prontos</Link><Link href="/treinos/novo"><Icone nome="mais" />Montar o meu</Link><Link href="/semana"><Icone nome="agenda" />Minha semana</Link></div>
      {treinos.length ? <ul className="cartazes">{treinos.map((t) => {
        const d = ultimo.get(t.id), n = d ? diasDesde(d) : null;
        return <li key={t.id}><Link href={`/treinos/${t.id}`}><Capa nome={capaDe(t.itens)} classe="cartaz" ja>
          <p className="capa-olho">{t.id === treino?.id ? "Próximo" : n === null ? "Ainda não feito" : n ? `Feito há ${plural(n, "dia", "dias")}` : "Feito hoje"}</p>
          <h2>{t.nome}</h2><p>{t.do_aluno ? "Criado por você. " : ""}{gruposDe(t.itens).join(", ")}. {plural(t.itens.length, "exercício", "exercícios")}, cerca de {minutosDe(t.itens)} min</p>
        </Capa></Link></li>;
      })}</ul> : <p className="suave">Seu professor ainda não montou o seu treino. Enquanto isso, escolha um treino pronto ou monte o seu.</p>}
      {sessoes.length > 0 && <section><div className="titulo"><h2>Últimos treinos feitos</h2><Link href="/evolucao">Ver histórico</Link></div>
        <ul className="lista">{sessoes.slice(0, 5).map((s) => <li key={s.dia + s.treino_id}><span><b>{s.treino ?? "Treino"}</b><small className="suave">{[diaMes(s.dia), plural(s.series, "série", "séries"), duracao(s)].filter(Boolean).join(", ")}</small></span><b>{toneladas(s.quilos)}</b></li>)}</ul></section>}
    </Moldura>
  );
}
