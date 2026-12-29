import type { Metadata } from "next";
import Link from "next/link";
import { contato, Publica } from "../publica";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacidade" };
export default function Privacidade() {
  const email = contato();
  return (
    <Publica titulo="Privacidade">
      <p>Este é o app da Academia Império para treinos, avaliação física e contato com o professor. Atualizado em 29 de dezembro de 2026.</p>
      <section><h2>O que guardamos</h2><ul>
        <li><b>Para criar a conta:</b> nome, data de nascimento e senha. A senha fica embaralhada e ninguém consegue ler.</li>
        <li><b>Do treino:</b> treinos, séries, cargas, exercícios favoritos, objetivo, o que você achou do treino e pedidos de ajuda ao professor.</li>
        <li><b>Se você quiser:</b> peso, altura, água e outras atividades. Peso e altura são só para maiores de 18 anos.</li>
        <li><b>Se você autorizar a avaliação física:</b> peso, altura, percentual de gordura, medidas do corpo e o recado do professor. Só para maiores de 18 anos.</li>
        <li><b>Se você escrever para a ajuda:</b> nome, contato e mensagem, vistos só pelo dono da academia.</li>
        <li><b>A academia pode anotar:</b> telefone, mensalidade e pagamentos.</li>
      </ul></section>
      <section><h2>Quem vê</h2><ul>
        <li><b>Só você:</b> o peso e a altura que você anota, água e outras atividades.</li>
        <li><b>Você e os professores:</b> sua avaliação física. O dono da academia não vê.</li>
        <li><b>A equipe da academia:</b> nome, data de nascimento, treinos, objetivo e o que você achou de cada treino.</li>
        <li><b>Só o dono da academia:</b> telefone e pagamentos.</li>
        <li><b>Os colegas:</b> nada. Se você escolher entrar no ranking, eles veem seu primeiro nome, a inicial do sobrenome e os dias treinados. Menor de idade não entra no ranking.</li>
      </ul></section>
      <section><h2>O que não fazemos</h2><p>Não vendemos dados, não mostramos anúncios e não seguimos você em outros apps ou sites. O app não usa sua localização, sua câmera nem seus contatos.</p></section>
      <section><h2>Onde fica</h2><p>Os dados ficam em servidores contratados da Supabase e da Vercel, com conexão protegida, usados só para o app funcionar. Os lembretes de treino ficam guardados no seu celular.</p></section>
      <section><h2>Mudar de ideia sobre a avaliação</h2><p>Em Evolução, Avaliação física, toque em Retirar autorização. Os professores param de ver na hora. No mesmo lugar você apaga tudo o que foi medido.</p></section>
      <section><h2>Excluir sua conta</h2><p>No app, abra Perfil e toque em Excluir minha conta. Seus treinos, medidas, avaliações e dados pessoais são apagados na hora e não voltam. Se houve pagamento, a academia continua com o valor e a data, sem o seu nome.</p><p>Se a academia tirou seu acesso, peça a exclusão na recepção.</p></section>
      <section><h2>Seus direitos</h2><p>Pela Lei Geral de Proteção de Dados, você pode pedir para ver, corrigir ou apagar seus dados. Fale com a recepção, <Link href="/ajuda#contato">mande uma mensagem</Link>{email ? <> ou escreva para <a href={`mailto:${email}`}>{email}</a></> : ""}.</p></section>
      <p><Link href="/ajuda">Ver a ajuda</Link></p>
    </Publica>
  );
}
