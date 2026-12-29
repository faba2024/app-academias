import type { Metadata } from "next";
import Link from "next/link";
import { equipePara } from "@/lib/imperio";
import { Formulario } from "@/app/pecas";
import { Porta } from "@/app/porta";
import { criarCadastroEquipe } from "../acoes";

export const dynamic = "force-dynamic";
// O endereço leva o código: ele não pode ir para outro site quando a pessoa toca em um link.
export const metadata: Metadata = { title: "Criar conta na equipe", referrer: "no-referrer" };
export default async function CadastroEquipe({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  const { c } = await searchParams, vale = (await equipePara(c)) !== null;
  return (
    <Porta curta titulo="Criar conta da equipe" texto="Para professores e personais. Você vai entrar com seu nome e sua senha.">
      {c && !vale && <p className="erro" role="alert">Este link não vale mais. Peça o código novo para o dono da academia.</p>}
      <Formulario acao={criarCadastroEquipe} botao="Criar conta">
        <label className="campo">Nome e sobrenome<input name="nome" required maxLength={60} autoComplete="name" autoCapitalize="words" /></label>
        <label className="campo">Senha<input name="senha" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /><small className="suave">8 letras ou números, no mínimo.</small></label>
        {vale ? <input type="hidden" name="codigo" value={String(c)} />
          : <label className="campo">Código da equipe<input name="codigo" required maxLength={12} autoComplete="off" autoCapitalize="characters" spellCheck={false} /><small className="suave">O dono vê o código no app dele, em Equipe.</small></label>}
      </Formulario>
      <Link className="botao simples largo-todo" href="/entrar">Já tenho conta</Link>
    </Porta>
  );
}
