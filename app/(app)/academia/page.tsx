import type { Metadata } from "next";
import Link from "next/link";
import { acesso, avisosDa, informacoesDa, mensagensNovas } from "@/lib/dados";
import { diaMes, plural, zap } from "@/lib/formato";
import { NOME } from "@/lib/marca";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { Formulario } from "@/app/pecas";
import { salvarInformacoes } from "../acoes";

export const metadata: Metadata = { title: "Academia" };
export default async function PaginaAcademia() {
  const { academia, papel } = await acesso(), dono = papel === "dono";
  const [i, avisos, novas] = await Promise.all([informacoesDa(academia.id), avisosDa(academia.id), dono ? mensagensNovas() : 0]);
  const horarios = [["Segunda a sexta", i?.semana], ["Sábado", i?.sabado], ["Domingo", i?.domingo]].filter(([, h]) => h), vazio = !horarios.length && !i?.endereco && !i?.whatsapp && !i?.instagram;
  const ver = (
    <section className={dono ? "painel" : undefined}>
      <h2>{dono ? "O que os alunos veem" : "Horários e contato"}</h2>
      {vazio ? <p className="suave">{dono ? "Preencha horários e contato para os alunos verem horário, endereço e contato." : "A academia ainda não preencheu os horários. Pergunte na recepção."}</p> : <>
        {horarios.length > 0 && <dl className="dados">{horarios.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>}
        {i?.endereco && <p>{i.endereco}</p>}
        <div className="fila">
          {i?.whatsapp && <a className="botao" target="_blank" rel="noreferrer" href={zap(i.whatsapp, "Oi! Vim pelo app.")}><Icone nome="conversa" tam={20} />WhatsApp</a>}
          {i?.endereco && <a className="botao simples" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${NOME}, ${i.endereco}`)}`}>Como chegar</a>}
          {i?.instagram && <a className="botao simples" target="_blank" rel="noreferrer" href={`https://www.instagram.com/${i.instagram}/`}>@{i.instagram}</a>}
        </div>
      </>}
    </section>
  );
  if (!dono) return (
    <Moldura papel={papel} titulo={NOME}>{ver}
      <section><h2>Avisos</h2>{avisos.length ? <ul className="lista">{avisos.map((a) => <li key={a.id} className="solta"><div><strong>{a.titulo}</strong>{a.texto && <p>{a.texto}</p>}</div></li>)}</ul> : <p className="suave">Nenhum aviso agora.</p>}</section>
    </Moldura>
  );
  return (
    <Moldura papel={papel} largo titulo={NOME} texto="Divulgação, avisos e o que os alunos veem sobre a academia.">
      <div className="atalhos quatro">
        <Link href="/divulgar"><Icone nome="celular" /><span>Link do app<small>Para mandar aos alunos</small></span></Link>
        <Link href="/avisos"><Icone nome="aviso" /><span>Avisos<small>{avisos.length ? `${plural(avisos.length, "no ar", "no ar")}, desde ${diaMes(avisos[0].criado_em.slice(0, 10))}` : "Nenhum no ar"}</small></span></Link>
        <Link href="/exercicios/qr"><Icone nome="qr" /><span>QR Codes<small>Para colar nos aparelhos</small></span></Link>
        <Link href="/mensagens"><Icone nome="conversa" /><span>Mensagens<small>{novas ? plural(novas, "nova", "novas") : "Nenhuma nova"}</small></span></Link>
      </div>
      <div className="colunas">
        <section><h2>Horários e contato</h2>
          <Formulario acao={salvarInformacoes} botao="Salvar">
            <label className="campo">Segunda a sexta<input name="semana" maxLength={60} defaultValue={i?.semana} placeholder="5h às 22h" /></label>
            <div className="lado meio"><label className="campo">Sábado<input name="sabado" maxLength={60} defaultValue={i?.sabado} placeholder="7h às 12h" /></label><label className="campo">Domingo<input name="domingo" maxLength={60} defaultValue={i?.domingo} placeholder="Fechado" /></label></div>
            <label className="campo">Endereço<input name="endereco" maxLength={160} defaultValue={i?.endereco} autoComplete="off" /></label>
            <label className="campo">WhatsApp com DDD<input name="whatsapp" type="tel" inputMode="tel" defaultValue={i?.whatsapp ?? ""} autoComplete="off" /></label>
            <label className="campo">Instagram<input name="instagram" maxLength={80} defaultValue={i?.instagram} placeholder="@nomedaacademia" autoCapitalize="none" autoComplete="off" /></label>
          </Formulario></section>
        {ver}
      </div>
    </Moldura>
  );
}
