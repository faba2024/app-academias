import type { Metadata } from "next";
import { acesso, mensagens, type Mensagem } from "@/lib/dados";
import { NOME } from "@/lib/marca";
import { diaMes, primeiro, zap } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { BotaoAcao } from "@/app/pecas";
import { apagarMensagem, marcarRespondida } from "../acoes";

export const metadata: Metadata = { title: "Mensagens" };
const dia = (t: string) => diaMes(new Date(t).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }));

export default async function Mensagens() {
  const { papel } = await acesso("dono"), todas = await mensagens();
  const mostra = (m: Mensagem) => {
    const fone = m.contato.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""), oi = `Oi, ${primeiro(m.nome)}! Aqui é da ${NOME}. Recebi sua mensagem.`;
    return (
      <li key={m.id} className="painel mensagem">
        <div><h3>{m.nome}</h3><p className="suave">{dia(m.criado_em)}. {m.contato}</p></div>
        <p>{m.texto}</p>
        <div className="fila">
          {m.contato.includes("@") ? <a className="botao simples" href={`mailto:${encodeURIComponent(m.contato).replace("%40", "@")}?subject=${encodeURIComponent(`${NOME}: sua mensagem`)}&body=${encodeURIComponent(oi)}`}>Responder por e-mail</a>
            : <a className="botao simples" target="_blank" rel="noreferrer" href={zap(fone, oi)}>Responder no WhatsApp</a>}
          {!m.respondida_em && <BotaoAcao acao={marcarRespondida.bind(null, m.id)} nome="Já respondi" />}
          <BotaoAcao acao={apagarMensagem.bind(null, m.id)} nome="Apagar" confirma="Apagar de vez?" />
        </div>
      </li>
    );
  };
  const novas = todas.filter((m) => !m.respondida_em), velhas = todas.filter((m) => m.respondida_em);
  return (
    <Moldura papel={papel} largo volta={["/academia", "Academia"]} titulo="Mensagens" texto="Chegam pela página de ajuda do app.">
      {novas.length ? <ul className="mensagens">{novas.map(mostra)}</ul> : <p className="suave">Nenhuma mensagem esperando resposta.</p>}
      {velhas.length > 0 && <section><h2>Respondidas</h2><ul className="mensagens">{velhas.map(mostra)}</ul></section>}
    </Moldura>
  );
}
