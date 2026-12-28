import type { Metadata } from "next";
import Link from "next/link";
import { todasAcademias } from "@/lib/dados";
import { plural } from "@/lib/formato";
import { LOGIN_INICIAL } from "@/lib/login";
import { supabase } from "@/lib/supabase";
import { Moldura } from "../moldura";

export const metadata: Metadata = { title: "Academias" };
export default async function Sistema() {
  const { academias: todas, donos, contas } = await todasAcademias();
  const inicial = (await (await supabase()).auth.getUser()).data.user?.email === LOGIN_INICIAL;
  const novas = (await (await supabase()).from("mensagens_ajuda").select("id", { count: "exact", head: true }).is("respondida_em", null)).count ?? 0;
  const academias = todas.filter((a) => a.situacao !== "removida"), removidas = todas.filter((a) => a.situacao === "removida");
  const alunos = academias.reduce((s, a) => s + Number(contas.get(a.id)?.alunos ?? 0), 0), bloqueadas = academias.filter((a) => a.situacao === "bloqueada").length;
  return (
    <Moldura largo>
      {inicial && <section className="painel"><h2>Crie o seu login</h2><p className="suave">Você ainda usa o login de teste. Escolha seu e-mail e sua senha antes de cadastrar uma academia de verdade.</p><Link className="botao" href="/sistema/login">Criar meu login</Link></section>}
      <div className="abre-lado"><div className="abre"><h1>{plural(academias.length, "academia", "academias")}</h1><p className="suave">{plural(alunos, "aluno ativo", "alunos ativos")} no total{bloqueadas ? `, ${plural(bloqueadas, "academia bloqueada", "academias bloqueadas")}` : ""}.</p></div>
        <Link className="botao" href="/sistema/nova">Cadastrar academia</Link></div>
      {academias.length ? <ul className="lista academias">{academias.map((a) => {
        const nomes = donos.filter((d) => d.academia_id === a.id && d.ativo).map((d) => d.nome).join(", "), c = contas.get(a.id);
        return (
          <li key={a.id}><Link href={`/sistema/${a.slug}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <i style={{ background: a.cor_fundo, borderRadius: Math.min(a.cantos, 16) }}>{a.logo_url ? <img src={a.logo_url} alt="" /> : <b style={{ background: a.cor_destaque }} />}</i>
            <span>{a.nome}<small className="suave">{nomes ? `Dono: ${nomes}` : "Falta cadastrar o dono"}</small></span>
            <span className="suave numeros">{plural(Number(c?.alunos ?? 0), "aluno", "alunos")}, {plural(Number(c?.professores ?? 0), "professor", "professores")}</span>
            <b className={a.situacao === "ativa" ? "suave" : "selo"}>{a.situacao === "ativa" ? "Ativa" : "Bloqueada"}</b>
          </Link></li>
        );
      })}</ul> : <p className="suave">Nenhuma academia ainda. Cadastre a primeira com logo e cores.</p>}
      {removidas.length > 0 && <section><h2>Removidas</h2><ul className="lista">{removidas.map((a) => <li key={a.id}><Link href={`/sistema/${a.slug}`}>{a.nome}<span className="suave">Ver e trazer de volta</span></Link></li>)}</ul></section>}
      <section><h2>Mensagens</h2><p className="suave">{novas ? `${plural(novas, "mensagem espera", "mensagens esperam")} resposta.` : "Nenhuma mensagem esperando resposta."}</p><Link className={novas ? "botao" : "botao simples"} href="/sistema/mensagens">Ver mensagens</Link></section>
      {!inicial && <section><h2>Meu login</h2><p className="suave">O e-mail e a senha que você usa neste app.</p><Link className="botao simples" href="/sistema/login">Trocar e-mail ou senha</Link></section>}
      <section><h2>Este app no seu celular</h2><p className="suave">Instale na tela inicial para criar e remover academias de onde estiver.</p><Link className="botao simples" href="/painel">Instalar no celular</Link></section>
    </Moldura>
  );
}
