import type { Metadata } from "next";
import { acesso, eu, fichasDa, mensalidadesDa, pagamentosDo } from "@/lib/dados";
import { diaMes, nomeMes, reais } from "@/lib/formato";
import { sair, trocarSenha } from "@/app/acoes";
import { Moldura } from "@/app/moldura";
import { Formulario } from "@/app/pecas";

export const metadata: Metadata = { title: "Conta" };
const PAPEL = { dono: "Dono da academia", professor: "Professor", aluno: "Aluno" };
export default async function Conta({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, nome, membro } = await acesso((await params).slug), aluno = papel === "aluno";
  const [{ email }, mensalidades, fichas, pagamentos] = await Promise.all([eu(), aluno ? mensalidadesDa(academia.id) : null, aluno ? fichasDa(academia.id) : null, aluno ? pagamentosDo(membro) : []]);
  const m = mensalidades?.get(membro), f = fichas?.get(membro);
  return (
    <Moldura academia={academia} papel={papel}>
      <div className="abre"><h1>{nome}</h1><p className="suave">{PAPEL[papel]}. {email}</p></div>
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
      <section>
        <h2>Instalar no celular</h2>
        <p><strong>iPhone:</strong> no Safari, toque em Compartilhar e em Adicionar à Tela de Início.</p>
        <p><strong>Android:</strong> no Chrome, toque nos três pontos e em Adicionar à tela inicial.</p>
      </section>
      <section>
        <h2>Trocar a senha</h2>
        <Formulario acao={trocarSenha} botao="Trocar senha" limparAoSalvar>
          <label className="campo">Senha atual<input name="atual" type="password" autoComplete="current-password" required /></label>
          <label className="campo">Nova senha<input name="nova" type="password" autoComplete="new-password" minLength={8} required /></label>
        </Formulario>
      </section>
      <form action={sair}><input type="hidden" name="slug" value={academia.slug} /><button className="botao simples">Sair do app</button></form>
    </Moldura>
  );
}
