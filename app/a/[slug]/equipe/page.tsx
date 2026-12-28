import type { Metadata } from "next";
import { conviteDa } from "@/lib/convite";
import { acesso, membrosDa } from "@/lib/dados";
import { Divulga } from "@/app/divulga";
import { Iniciais } from "@/app/foto";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { abrirEquipe, cadastrar, mudarAtivo, novaSenha, trocarConvite } from "../acoes";
import { Pessoa } from "../campos";

export const metadata: Metadata = { title: "Equipe" };
export default async function Equipe({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug, "dono"), s = academia.slug;
  const professores = (await membrosDa(academia.id)).filter((m) => m.papel === "professor");
  const { aberto, codigo } = await conviteDa(academia.id);
  return (
    <Moldura academia={academia} papel={papel} largo>
      <div className="abre"><h1>Equipe</h1><p className="suave">Cada professor ou personal cria a própria conta no app da equipe. Eles montam treinos e atendem os chamados. Eles não veem telefone nem mensalidade dos alunos.</p></div>
      <div className="colunas">
        <section>
          <h2>Professores</h2>
          {professores.length ? <ul className="lista">{professores.map((p) => (
            <li key={p.id} className="solta">
              <div className="gente-topo"><Iniciais nome={p.nome} /><strong>{p.nome}<small className="suave">{p.ativo ? "Professor" : "Sem acesso"}</small></strong></div>
              <div className="fila">
                {p.ativo && <BotaoAcao acao={novaSenha.bind(null, s, p.id)} nome="Nova senha" confirma={`A senha atual de ${p.nome} deixa de valer.`} />}
                <BotaoAcao acao={mudarAtivo.bind(null, s, p.id, !p.ativo)} nome={p.ativo ? "Tirar acesso" : "Devolver acesso"} confirma={p.ativo ? `${p.nome} não entra mais no app.` : undefined} />
              </div>
            </li>
          ))}</ul> : <p className="suave">Nenhum professor cadastrado.</p>}
        </section>
        <section className="painel"><h2>Cadastrar por e-mail</h2><p className="suave">Se preferir, crie você o acesso. O app gera a senha.</p><Formulario acao={cadastrar.bind(null, s, "professor")} botao="Cadastrar" limparAoSalvar><Pessoa /></Formulario></section>
      </div>
      <section><h2>Criação de conta da equipe</h2>
        <p className="suave">{aberto ? "Aberta. Qualquer pessoa que abrir o app da equipe cria a conta e já entra, vendo nome, idade e treinos dos alunos. Confira a lista acima e tire o acesso de quem não é da academia." : "Fechada. Só cria conta quem abrir o link abaixo, que tem um código."}</p>
        <div className="fila"><BotaoAcao acao={abrirEquipe.bind(null, s, !aberto)} nome={aberto ? "Fechar criação de conta" : "Abrir para todos"} confirma={aberto ? "Só o link com código vai criar conta. Quem já tem conta continua entrando." : "Qualquer pessoa vai poder criar conta na equipe."} />
          {!aberto && <BotaoAcao acao={trocarConvite.bind(null, s)} nome="Trocar o link" confirma="O link e o QR Code atuais param de valer. Quem já tem conta continua entrando." />}</div>
        <Divulga slug={s} nome={academia.nome} equipe convite={codigo} /></section>
    </Moldura>
  );
}
