import type { Metadata } from "next";
import Link from "next/link";
import { acesso, eu, fichasDa, mensalidadesDa, objetivoDo, pagamentosDo, preferenciasDo } from "@/lib/dados";
import { diaMes, nomeMes, reais } from "@/lib/formato";
import { comoEntra, entraPorNome } from "@/lib/login";
import { sair, trocarSenha } from "@/app/acoes";
import { Iniciais } from "@/app/foto";
import { Moldura } from "@/app/moldura";
import { noAppDaLoja } from "@/lib/site";
import { excluirConta } from "../acoes-aluno";
import { Formulario } from "@/app/pecas";
import { EscolheObjetivo } from "../programas/objetivo";
import { Meta } from "./meta";

export const metadata: Metadata = { title: "Perfil" };
const PAPEL = { dono: "Dono da academia", professor: "Professor", aluno: "Aluno" };
export default async function Conta({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, nome, membro } = await acesso((await params).slug), aluno = papel === "aluno", loja = await noAppDaLoja();
  const [{ email }, mensalidades, fichas, pagamentos, pref, objetivo] = await Promise.all([eu(), aluno ? mensalidadesDa(academia.id) : null, aluno ? fichasDa(academia.id) : null, aluno ? pagamentosDo(membro) : [], aluno ? preferenciasDo(membro) : null, aluno ? objetivoDo(membro) : null]);
  const m = mensalidades?.get(membro), f = fichas?.get(membro);
  return (
    <Moldura academia={academia} papel={papel}>
      <div className="pessoa"><Iniciais nome={nome} /><div><h1>{nome}</h1><p className="suave">{PAPEL[papel]}{entraPorNome(email) ? `. Entra com o nome ${comoEntra(email)}` : `. ${email}`}</p></div></div>
      {aluno && <section><h2>Para o professor</h2><p className="suave">Ajuda a montar o treino certo para você.</p><EscolheObjetivo slug={academia.slug} atual={objetivo} /></section>}
      {pref && <section><h2>Meta da semana</h2><p className="suave">Quantos dias você quer treinar por semana?</p><Meta slug={academia.slug} atual={pref.meta_semanal} /></section>}
      {aluno && <section><h2>Peso e altura</h2><p className="suave">Opcional, para acompanhar sua evolução. Só você vê.</p><Link className="botao simples" href={`/a/${academia.slug}/medidas`}>Abrir</Link></section>}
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
        <p>Deixe o app da {academia.nome} com ícone na tela do celular.</p>
        <Link className="botao simples" href={`/baixar/${academia.slug}${papel === "aluno" ? "" : "/equipe"}`}>Ver como instalar</Link>
      </section>}
      <section>
        <h2>Trocar a senha</h2>
        <Formulario acao={trocarSenha} botao="Trocar senha" limparAoSalvar>
          <label className="campo">Senha atual<input name="atual" type="password" autoComplete="current-password" required /></label>
          <label className="campo">Nova senha<input name="nova" type="password" autoComplete="new-password" minLength={8} required /></label>
        </Formulario>
      </section>
      <form action={sair}><input type="hidden" name="slug" value={academia.slug} /><button className="botao simples">Sair do app</button></form>
      {aluno && <section id="excluir">
        <h2>Excluir minha conta</h2>
        <details className="excluir"><summary>Quero excluir minha conta</summary>
          <p>Apaga seu login, seus treinos, séries, medidas e tudo o que você anotou. Não dá para voltar atrás. Se houve pagamento, a academia guarda só o valor e a data, sem seu nome. A exclusão não cancela seu plano: para isso, fale com a recepção.</p>
          <Formulario acao={excluirConta.bind(null, academia.slug)} botao="Excluir de vez" simples>
            <label className="campo">Sua senha, para confirmar<input name="senha" type="password" autoComplete="current-password" required /></label>
          </Formulario>
        </details>
      </section>}
      <p className="suave nota"><Link href="/privacidade">Privacidade</Link> e <Link href="/ajuda">ajuda</Link></p>
    </Moldura>
  );
}
