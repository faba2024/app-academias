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
    <Porta curta titulo={vale ? "Criar conta da equipe" : "Este link não vale mais"} texto={vale ? "Para professores e personais. Você vai entrar com seu nome e sua senha." : "Peça o link novo para o dono da academia."}>
      {vale && <Formulario acao={criarCadastroEquipe.bind(null, String(c))} botao="Criar conta">
        <label className="campo">Nome e sobrenome<input name="nome" required maxLength={60} autoComplete="name" autoCapitalize="words" /></label>
        <label className="campo">Senha<input name="senha" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /><small className="suave">8 letras ou números, no mínimo.</small></label>
      </Formulario>}
      <Link className="botao simples largo-todo" href="/entrar">Já tenho conta</Link>
    </Porta>
  );
}
