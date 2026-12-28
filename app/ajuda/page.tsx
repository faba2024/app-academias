import type { Metadata } from "next";
import Link from "next/link";
import { contato, Publica } from "../publica";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ajuda" };
export default function Ajuda() {
  const email = contato();
  return (
    <Publica titulo="Ajuda">
      <section><h2>Não acho minha academia</h2><p>Só aparecem academias que usam este sistema. Pergunte na recepção como o nome está escrito no app.</p></section>
      <section><h2>Esqueci a senha</h2><p>Peça uma nova na recepção. Você troca por uma sua ao entrar.</p></section>
      <section><h2>Não tenho treino</h2><p>Abra Treinos e escolha um treino pronto, monte o seu ou peça para o professor.</p></section>
      <section><h2>Quero parar os lembretes</h2><p>No app, abra Treinos, Minha semana e desligue o lembrete.</p></section>
      <section><h2>Quero excluir minha conta</h2><p>Abra Perfil e toque em Excluir minha conta, no fim da tela.</p></section>
      <section><h2>Dor ou mal-estar</h2><p>Pare o exercício e chame o professor. O app não substitui um profissional de saúde.</p></section>
      {email && <section><h2>Falar com a gente</h2><p>Escreva para <a href={`mailto:${email}`}>{email}</a>.</p></section>}
      <p><Link href="/privacidade">Ver a privacidade</Link></p>
    </Publica>
  );
}
