import type { Metadata } from "next";
import Link from "next/link";
import { Porta } from "@/app/porta";

export const metadata: Metadata = { title: "Criar conta" };
export default function CriarConta() {
  return (
    <Porta curta titulo="Criar conta" texto="Quem é você na academia?">
      <nav className="quem" aria-label="Tipo de conta">
        <Link href="/cadastro"><strong>Sou aluno</strong><small>Nome, data de nascimento e senha. Já entra na hora.</small></Link>
        <Link href="/cadastro/equipe"><strong>Sou professor ou personal</strong><small>Nome, senha e o código da equipe, que o dono passa.</small></Link>
        <Link href="/entrar"><strong>Sou o dono</strong><small>Sua conta já está criada. Entre com seu e-mail e sua senha.</small></Link>
      </nav>
      <Link className="botao simples largo-todo" href="/entrar">Já tenho conta</Link>
    </Porta>
  );
}
