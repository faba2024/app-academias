import type { Metadata } from "next";
import Link from "next/link";
import { certo, eu } from "@/lib/dados";
import { notFound } from "next/navigation";
import { diaMes, primeiro, zap } from "@/lib/formato";
import { supabase } from "@/lib/supabase";
import { Moldura } from "@/app/moldura";
import { BotaoAcao } from "@/app/pecas";
import { apagarMensagem, marcarRespondida } from "../acoes";

export const metadata: Metadata = { title: "Mensagens" };
type Mensagem = { id: string; nome: string; contato: string; texto: string; criado_em: string; respondida_em: string | null };
const dia = (t: string) => diaMes(new Date(t).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }));

export default async function Mensagens() {
  if (!(await eu()).donoSistema) notFound();
  const todas = certo(await (await supabase()).from("mensagens_ajuda").select("id,nome,contato,texto,criado_em,respondida_em").order("criado_em", { ascending: false }).limit(200)) as Mensagem[];
  const mostra = (m: Mensagem) => {
    const fone = m.contato.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""), oi = `Oi, ${primeiro(m.nome)}! Aqui é do Treino 4D. Recebi sua mensagem.`;
    return (
      <li key={m.id} className="painel mensagem">
        <div><h3>{m.nome}</h3><p className="suave">{dia(m.criado_em)}. {m.contato}</p></div>
        <p>{m.texto}</p>
        <div className="fila">
          {m.contato.includes("@") ? <a className="botao simples" href={`mailto:${encodeURIComponent(m.contato).replace("%40", "@")}?subject=${encodeURIComponent("Treino 4D: sua mensagem")}&body=${encodeURIComponent(oi)}`}>Responder por e-mail</a>
            : <a className="botao simples" target="_blank" rel="noreferrer" href={zap(fone, oi)}>Responder no WhatsApp</a>}
          {!m.respondida_em && <BotaoAcao acao={marcarRespondida.bind(null, m.id)} nome="Já respondi" />}
          <BotaoAcao acao={apagarMensagem.bind(null, m.id)} nome="Apagar" confirma="Apagar de vez?" />
        </div>
      </li>
    );
  };
  const novas = todas.filter((m) => !m.respondida_em), velhas = todas.filter((m) => m.respondida_em);
  return (
    <Moldura>
      <Link className="voltar" href="/sistema">Todas as academias</Link>
      <div className="abre"><h1>Mensagens</h1><p className="suave">Chegam pela página de ajuda do app.</p></div>
      {novas.length ? <ul className="mensagens">{novas.map(mostra)}</ul> : <p className="suave">Nenhuma mensagem esperando resposta.</p>}
      {velhas.length > 0 && <section><h2>Respondidas</h2><ul className="mensagens">{velhas.map(mostra)}</ul></section>}
    </Moldura>
  );
}
