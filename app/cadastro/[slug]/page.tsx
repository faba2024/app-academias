import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marcaDe } from "@/lib/dados";
import { hoje } from "@/lib/formato";
import { Instalavel } from "@/app/instalavel";
import { Formulario } from "@/app/pecas";
import { tema } from "@/app/tema";
import { criarCadastro } from "./acoes";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const m = await marcaDe((await params).slug); return m ? { title: `Criar cadastro | ${m.nome}` } : {}; }

export default async function Cadastro({ params }: Props) {
  const m = (await marcaDe((await params).slug)) ?? notFound();
  return (
    <div className="tela porta curta" style={tema(m)}>
      <Instalavel marca={m} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="porta-foto"><img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} /></div>
      <main className="porta-lado">
        <div className="abre">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {m.logo_url && <img className="porta-logo" src={m.logo_url} alt="" />}
          <h1>Criar cadastro</h1><p className="suave">{m.nome}. Você vai entrar com seu nome e sua senha.</p>
        </div>
        <Formulario acao={criarCadastro.bind(null, m.slug)} botao="Criar cadastro">
          <label className="campo">Nome e sobrenome<input name="nome" required maxLength={60} autoComplete="name" autoCapitalize="words" /></label>
          <label className="campo">Data de nascimento<input name="nascimento" type="date" required min="1900-01-01" max={hoje()} autoComplete="bday" /></label>
          <label className="campo">Senha<input name="senha" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /><small className="suave">8 letras ou números, no mínimo.</small></label>
          <p className="suave nota">A equipe da academia vê seu nome e sua data de nascimento. <Link href="/privacidade">Ver a privacidade</Link>.</p>
        </Formulario>
        <Link className="botao simples largo-todo" href={`/a/${m.slug}`} prefetch={false}>Já tenho cadastro</Link>
      </main>
    </div>
  );
}
