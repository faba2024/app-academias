import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { academiaDoConvite } from "@/lib/convite";
import { marcaDe } from "@/lib/dados";
import { linkDaEquipe, noEndereco } from "@/lib/site";
import { Instalavel } from "@/app/instalavel";
import { Formulario } from "@/app/pecas";
import { tema } from "@/app/tema";
import { criarCadastroEquipe } from "../acoes";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ c?: string | string[] }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const m = await marcaDe((await params).slug); return m ? { title: `Cadastro da equipe | ${m.nome}`, referrer: "no-referrer" } : {}; }

export default async function CadastroEquipe({ params, searchParams }: Props) {
  const m = (await marcaDe((await params).slug)) ?? notFound(), { c } = await searchParams, codigo = typeof c === "string" ? c : "", vale = await academiaDoConvite(m.slug, codigo);
  await noEndereco(await linkDaEquipe(m.slug, codigo));
  return (
    <div className="tela porta curta" style={tema(m)}>
      <Instalavel marca={m} equipe convite={vale ? codigo : undefined} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="porta-foto"><img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} /></div>
      <main className="porta-lado">
        <div className="abre">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {m.logo_url && <img className="porta-logo" src={m.logo_url} alt="" />}
          <h1>{vale ? "Criar meu login" : "Link vencido"}</h1>
          <p className="suave">{vale ? `Equipe ${m.nome}. Você vai entrar com seu nome e sua senha.` : "Este link de cadastro não vale mais. Peça o link novo para o dono da academia."}</p>
        </div>
        {vale && <Formulario acao={criarCadastroEquipe.bind(null, m.slug, codigo)} botao="Criar meu login">
          <label className="campo">Nome e sobrenome<input name="nome" required maxLength={60} autoComplete="name" autoCapitalize="words" /></label>
          <label className="campo">Senha<input name="senha" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /><small className="suave">8 letras ou números, no mínimo.</small></label>
        </Formulario>}
        <Link className="botao simples largo-todo" href={`/a/${m.slug}?equipe=1`} prefetch={false}>Já tenho cadastro</Link>
      </main>
    </div>
  );
}
