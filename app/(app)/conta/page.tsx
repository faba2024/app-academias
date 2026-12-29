import type { Metadata } from "next";
import Link from "next/link";
import { acesso, eu, fichasDa, mensalidadesDa, objetivoDo, pagamentosDo, preferenciasDo } from "@/lib/dados";
import { diaMes, nomeMes, reais } from "@/lib/formato";
import { comoEntra, entraPorNome } from "@/lib/login";
import { sair, trocarSenha } from "@/app/acoes";
import { Moldura } from "@/app/moldura";
import { noAppDaLoja } from "@/lib/site";
import { mudarMeuNome } from "../acoes";
import { excluirConta } from "../acoes-aluno";
import { Formulario } from "@/app/pecas";
import { EscolheObjetivo } from "../programas/objetivo";
import { Meta } from "./meta";

export const metadata: Metadata = { title: "Perfil" };
const PAPEL = { dono: "Dono da academia", professor: "Professor", aluno: "Aluno" };
export default async function Conta() {
  const { academia, papel, nome, membro } = await acesso(), aluno = papel === "aluno", loja = await noAppDaLoja();
  const [{ email }, mensalidades, fichas, pagamentos, pref, objetivo] = await Promise.all([eu(), aluno ? mensalidadesDa(academia.id) : null, aluno ? fichasDa(academia.id) : null, aluno ? pagamentosDo(membro) : [], aluno ? preferenciasDo(membro) : null, aluno ? objetivoDo(membro) : null]);
  const m = mensalidades?.get(membro), f = fichas?.get(membro);
  return (
    <Moldura papel={papel} titulo={nome} texto={`${PAPEL[papel]}. Entra com ${entraPorNome(email) ? `o nome ${comoEntra(email)}` : email}.`}>
      {!aluno && <section><h2>Seu nome no app</h2><Formulario acao={mudarMeuNome} botao="Salvar nome" simples><label className="campo">Nome<input name="nome" required minLength={2} maxLength={80} defaultValue={nome} autoComplete="name" /></label></Formulario></section>}
      {aluno && <section><h2>Para o professor</h2><p className="suave">Ajuda a montar o treino certo para você.</p><EscolheObjetivo atual={objetivo} /></section>}
      {pref && <section><h2>Meta da semana</h2><p className="suave">Quantos dias você quer treinar por semana?</p><Meta atual={pref.meta_semanal} /></section>}
      {aluno && <section><h2>Seu corpo</h2><p className="suave">Avaliação feita pelo professor e o peso que você anota.</p><div className="fila"><Link className="botao simples" href="/evolucao/avaliacao">Avaliação física</Link><Link className="botao simples" href="/medidas">Meu peso</Link></div></section>}
      {m && f && (
        <section>
          <h2>Mensalidade</h2>
          <dl className="dados">
            <div><dt>Valor</dt><dd>{reais(m.valor_centavos)}</dd></div><div><dt>Vence todo dia</dt><dd>{f.dia_vencimento}</dd></div>
            <div><dt>Situação</dt><dd>{m.vencido_desde ? `Em aberto desde ${diaMes(m.vencido_desde)}` : "Em dia"}</dd></div>
          </dl>
          {pagamentos.length > 0 && <ul className="lista">{pagamentos.map((p) => <li key={p.id}><span>Mês de {nomeMes(p.referencia)}</span><span className="suave">Pago em {diaMes(p.pago_em)}</span></li>)}</ul>}
        </section>
      )}
      {!loja && <section>
        <h2>Instalar no celular</h2>
        <p>Deixe o app com ícone na tela do celular.</p>
        <Link className="botao simples" href="/baixar">Ver como instalar</Link>
      </section>}
      <section>
        <h2>Trocar a senha</h2>
        <Formulario acao={trocarSenha} botao="Trocar senha" limparAoSalvar>
          <label className="campo">Senha atual<input name="atual" type="password" autoComplete="current-password" required /></label>
          <label className="campo">Nova senha<input name="nova" type="password" autoComplete="new-password" minLength={8} required /></label>
        </Formulario>
      </section>
      <form action={sair}><button className="botao simples">Sair do app</button></form>
      {aluno && <section id="excluir">
        <h2>Excluir minha conta</h2>
        <details className="excluir"><summary>Quero excluir minha conta</summary>
          <p>Apaga seu login, seus treinos, séries, medidas, avaliações físicas e tudo o que você anotou. Não dá para voltar atrás. Se houve pagamento, a academia guarda só o valor e a data, sem seu nome. A exclusão não cancela seu plano: para isso, fale com a recepção.</p>
          <Formulario acao={excluirConta} botao="Excluir de vez" simples>
            <label className="campo">Sua senha, para confirmar<input name="senha" type="password" autoComplete="current-password" required /></label>
          </Formulario>
        </details>
      </section>}
      <p className="suave nota"><Link href="/privacidade">Privacidade</Link> e <Link href="/ajuda">ajuda</Link></p>
    </Moldura>
  );
}
