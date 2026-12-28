import type { Metadata } from "next";
import { acesso, atividadesDo } from "@/lib/dados";
import { diaMes, hoje, plural } from "@/lib/formato";
import { ATIVIDADES, nomeAtividade } from "@/lib/programas";
import { soma } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { anotarAtividade, apagarAtividade } from "../acoes-aluno";

export const metadata: Metadata = { title: "Outras atividades" };
export default async function Atividades({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno"), dia = hoje();
  const lista = await atividadesDo(membro), mes = lista.filter((a) => a.dia > soma(dia, -30)), km = mes.reduce((t, a) => t + (a.km ?? 0), 0);
  return (
    <Moldura academia={academia} papel={papel} largo>
      <div className="abre"><h1>Outras atividades</h1><p className="suave">Correu, pedalou, jogou bola? Anote aqui e conte na meta da semana. Só você vê.</p></div>
      <div className="colunas">
        <section className="painel"><h2>Anotar atividade</h2>
          <Formulario acao={anotarAtividade.bind(null, academia.slug)} botao="Anotar" limparAoSalvar>
            <fieldset><legend>O que você fez?</legend><div className="opcoes">{Object.entries(ATIVIDADES).map(([id, nome], n) => <label key={id} className="opcao"><input type="radio" name="tipo" value={id} defaultChecked={!n} />{nome}</label>)}</div></fieldset>
            <div className="lado"><label className="campo">Minutos<input name="minutos" inputMode="numeric" required placeholder="30" autoComplete="off" /></label><label className="campo">Km (opcional)<input name="km" inputMode="decimal" placeholder="5,2" autoComplete="off" /></label></div>
            <label className="campo">Dia<input name="dia" type="date" required defaultValue={dia} max={dia} min={soma(dia, -30)} /></label>
          </Formulario>
        </section>
        <div className="casa-lado">
          {mes.length > 0 && <dl className="placar"><div><dt>em 30 dias</dt><dd>{mes.length}</dd></div><div><dt>minutos</dt><dd>{mes.reduce((t, a) => t + a.minutos, 0)}</dd></div>{km > 0 && <div><dt>km</dt><dd>{km.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</dd></div>}</dl>}
          <section><h2>Anotadas</h2>
            {lista.length ? <ul className="lista">{lista.slice(0, 30).map((a) => <li key={a.id}><span><b>{nomeAtividade(a.tipo)}</b><small className="suave">{[diaMes(a.dia), plural(a.minutos, "minuto", "minutos"), a.km ? `${a.km.toLocaleString("pt-BR")} km` : null].filter(Boolean).join(", ")}</small></span><BotaoAcao acao={apagarAtividade.bind(null, academia.slug, a.id)} nome="Apagar" confirma="Apagar?" /></li>)}</ul> : <p className="suave">Nada anotado ainda.</p>}
          </section>
        </div>
      </div>
    </Moldura>
  );
}
