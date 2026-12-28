import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { conviteDa } from "@/lib/convite";
import { todasAcademias } from "@/lib/dados";
import { Divulga } from "@/app/divulga";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { Pessoa } from "@/app/a/[slug]/campos";
import { criarDono, mudarSituacao, novaSenhaDono } from "../acoes";
import { Marca } from "../marca";

export const metadata: Metadata = { title: "Academia" };
export default async function UmaAcademia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, { academias, donos } = await todasAcademias();
  const a = academias.find((x) => x.slug === slug) ?? notFound(), seus = donos.filter((d) => d.academia_id === a.id), ativa = a.situacao === "ativa";
  if (a.situacao === "removida") return (
    <Moldura largo>
      <Link className="voltar" href="/sistema">Todas as academias</Link>
      <div className="abre-lado"><div className="abre"><h1>{a.nome}</h1><p className="suave">Removida. Ninguém dela entra e o link parou de abrir. Os dados continuam guardados.</p></div>
        <BotaoAcao acao={mudarSituacao.bind(null, a.id, "ativa")} nome="Trazer de volta" cheio /></div>
    </Moldura>
  );
  const { id, situacao, ...marca } = a;
  return (
    <Moldura largo>
      <Link className="voltar" href="/sistema">Todas as academias</Link>
      <div className="abre-lado"><div className="abre"><h1>{a.nome}</h1><p className="suave">{situacao === "ativa" ? `Ativa em /a/${slug}` : "Bloqueada. Ninguém dela entra, mas os dados continuam guardados."}</p></div>
        <BotaoAcao acao={mudarSituacao.bind(null, id, ativa ? "bloqueada" : "ativa")} nome={ativa ? "Bloquear acesso" : "Liberar acesso"} confirma={ativa ? "Todos da academia ficam sem entrar." : undefined} cheio={!ativa} /></div>
      <section>
        <h2>Quem manda na academia</h2>
        {seus.length > 0 && <ul className="lista">{seus.map((d) => <li key={d.id} className="solta"><strong>{d.nome}</strong><BotaoAcao acao={novaSenhaDono.bind(null, d.id, slug)} nome="Gerar nova senha" confirma="A senha atual deixa de valer." /></li>)}</ul>}
        <h2 className="outro">{seus.length ? "Cadastrar outro dono" : "Cadastrar o dono"}</h2>
        <Formulario acao={criarDono.bind(null, id, slug)} botao="Criar acesso do dono" limparAoSalvar><Pessoa /></Formulario>
      </section>
      <section><h2 className="some-no-papel">App dos alunos</h2><p className="suave some-no-papel">É este link que a academia entrega para os alunos dela.</p><Divulga slug={slug} nome={a.nome} /></section>
      <section className="some-no-papel"><h2>App da equipe</h2><p className="suave">Cada professor ou personal abre este link, cria a conta e já entra. O dono usa o login criado acima.</p><Divulga slug={slug} nome={a.nome} equipe convite={(await conviteDa(id)).codigo} /></section>
      <section><h2>Logo e cores</h2><Marca id={id} inicial={marca} /></section>
      <section className="some-no-papel"><h2>Remover academia</h2><p className="suave">Ela sai da sua lista, ninguém dela entra e o link para de abrir. Os dados ficam guardados, e você pode trazer de volta.</p>
        <BotaoAcao acao={mudarSituacao.bind(null, id, "removida")} nome="Remover academia" confirma={`Remover ${a.nome}?`} /></section>
    </Moldura>
  );
}
