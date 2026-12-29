import type { Metadata } from "next";
import Link from "next/link";
import { Formulario } from "../pecas";
import { contato, Publica } from "../publica";
import { enviarAjuda } from "./acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ajuda" };
export default function Ajuda() {
  const email = contato();
  return (
    <Publica titulo="Ajuda">
      <section><h2>Não consigo entrar</h2><p>Use o nome e sobrenome do cadastro, do jeito que você escreveu, ou o e-mail que a recepção cadastrou.</p></section>
      <section><h2>Esqueci a senha</h2><p>Peça uma nova na recepção. Você troca por uma sua ao entrar.</p></section>
      <section><h2>Não tenho treino</h2><p>Abra Treinos e escolha um treino pronto, monte o seu ou peça para o professor.</p></section>
      <section><h2>Quero fazer avaliação física</h2><p>Abra Evolução, Avaliação física, e autorize. Depois combine o dia com o professor. O resultado aparece no mesmo lugar.</p></section>
      <section><h2>Quero parar os lembretes</h2><p>No app, abra Treinos, Minha semana e desligue o lembrete.</p></section>
      <section><h2>Quero excluir minha conta</h2><p>Abra Perfil e toque em Excluir minha conta, no fim da tela.</p></section>
      <section><h2>Dor ou mal-estar</h2><p>Pare o exercício e chame o professor. O app não substitui um profissional de saúde.</p></section>
      <section id="contato"><h2>Falar com a gente</h2>
        <p>Para problemas no app ou pedidos sobre seus dados. Para treino e mensalidade, fale com a recepção.</p>
        <Formulario acao={enviarAjuda} botao="Enviar mensagem" limparAoSalvar>
          <label className="campo">Seu nome<input name="nome" required maxLength={80} autoComplete="name" /></label>
          <label className="campo">E-mail ou telefone com DDD<input name="contato" required maxLength={120} autoCapitalize="none" /></label>
          <label className="campo">O que aconteceu?<textarea name="texto" required rows={5} maxLength={1000} /></label>
          <label className="so-robo" aria-hidden="true">Site<input name="site" tabIndex={-1} autoComplete="off" /></label>
          <p className="suave nota">Usamos seu contato só para responder.</p>
        </Formulario>
        {email && <p>Se preferir, escreva para <a href={`mailto:${email}`}>{email}</a>.</p>}
      </section>
      <p><Link href="/privacidade">Ver a privacidade</Link></p>
    </Publica>
  );
}
