import type { Metadata } from "next";
import Link from "next/link";
import { configurado } from "@/lib/ambiente";
import { destinoSeguro } from "@/lib/destino";
import { Porta } from "../porta";
import { Formulario } from "./formulario";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Entrar" };
export default async function Entrar({ searchParams }: { searchParams: Promise<{ volta?: string | string[] }> }) {
  return (
    <Porta titulo="Entrar" texto="Aluno, professor e dono entram por aqui.">
      {configurado() ? <Formulario volta={destinoSeguro((await searchParams).volta)} /> : (
        <div role="alert"><h2>Falta configurar</h2><p>Preencha SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no arquivo .env.local e ligue o app de novo.</p></div>
      )}
      <Link className="botao simples largo-todo" href="/cadastro">Sou aluno, criar cadastro</Link>
      <p className="suave nota">Esqueceu a senha? Peça uma nova na recepção. É professor e ainda não tem conta? Abra o link que o dono mandou.</p>
    </Porta>
  );
}
