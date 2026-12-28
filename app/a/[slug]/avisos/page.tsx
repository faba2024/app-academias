import type { Metadata } from "next";
import Link from "next/link";
import { acesso, avisosDa } from "@/lib/dados";
import { diaMes, hoje } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { criarAviso, tirarAviso } from "../acoes";

export const metadata: Metadata = { title: "Avisos" };
export default async function Avisos({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug, "dono"), avisos = await avisosDa(academia.id);
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={`/a/${academia.slug}`}>Início</Link>
      <h1>Avisos</h1>
      <div className="colunas">
        <section className="painel"><h2>Publicar aviso</h2>
          <Formulario acao={criarAviso.bind(null, academia.slug)} botao="Publicar" limparAoSalvar>
            <label className="campo">Título<input name="titulo" maxLength={80} required /></label>
            <label className="campo">Texto<textarea name="texto" maxLength={500} rows={4} /></label>
            <label className="campo">Mostrar até<input name="ate" type="date" min={hoje()} /><small className="suave">Sem data, o aviso fica até você tirar.</small></label>
          </Formulario></section>
        <section><h2>No ar agora</h2>
          {avisos.length ? <ul className="lista">{avisos.map((a) => <li key={a.id} className="solta"><div><strong>{a.titulo}</strong>{a.texto && <p>{a.texto}</p>}<small className="suave">{a.ate ? `Até ${diaMes(a.ate)}` : "Sem data para sair"}</small></div><BotaoAcao acao={tirarAviso.bind(null, academia.slug, a.id)} nome="Tirar aviso" /></li>)}</ul> : <p className="suave">Nenhum aviso no ar.</p>}</section>
      </div>
    </Moldura>
  );
}
