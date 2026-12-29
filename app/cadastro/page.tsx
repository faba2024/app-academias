import type { Metadata } from "next";
import Link from "next/link";
import { hoje } from "@/lib/formato";
import { Formulario } from "@/app/pecas";
import { Porta } from "@/app/porta";
import { criarCadastro } from "./acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Criar cadastro" };
export default function Cadastro() {
  return (
    <Porta curta titulo="Criar cadastro" texto="Você vai entrar com seu nome e sua senha.">
      <Formulario acao={criarCadastro} botao="Criar cadastro">
        <label className="campo">Nome e sobrenome<input name="nome" required maxLength={60} autoComplete="name" autoCapitalize="words" /></label>
        <label className="campo">Data de nascimento<input name="nascimento" type="date" required min="1900-01-01" max={hoje()} autoComplete="bday" /></label>
        <label className="campo">Senha<input name="senha" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /><small className="suave">8 letras ou números, no mínimo.</small></label>
        <p className="suave nota">A equipe da academia vê seu nome e sua data de nascimento. <Link href="/privacidade">Ver a privacidade</Link>.</p>
      </Formulario>
      <Link className="botao simples largo-todo" href="/entrar">Já tenho cadastro</Link>
    </Porta>
  );
}
