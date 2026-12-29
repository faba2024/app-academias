import type { Metadata } from "next";
import { acesso, conviteDa, membrosDa } from "@/lib/dados";
import { linkDaEquipe } from "@/lib/site";
import { Divulga } from "@/app/divulga";
import { Iniciais } from "@/app/foto";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { cadastrar, mudarAtivo, novaSenha, trocarConvite } from "../acoes";
import { Pessoa } from "../campos";

export const metadata: Metadata = { title: "Equipe" };
export default async function Equipe() {
  const { academia, papel } = await acesso("dono");
  const professores = (await membrosDa(academia.id)).filter((m) => m.papel === "professor");
  return (
    <Moldura papel={papel} largo titulo="Equipe" texto="Professores montam treinos, fazem avaliação física e atendem os chamados. Eles não veem telefone nem mensalidade.">
      <div className="colunas">
        <section>
          <h2>Professores</h2>
          {professores.length ? <ul className="lista">{professores.map((p) => (
            <li key={p.id} className="solta">
              <div className="gente-topo"><Iniciais nome={p.nome} /><strong>{p.nome}<small className="suave">{p.ativo ? "Professor" : "Sem acesso"}</small></strong></div>
              <div className="fila">
                {p.ativo && <BotaoAcao acao={novaSenha.bind(null, p.id)} nome="Nova senha" confirma={`A senha atual de ${p.nome} deixa de valer.`} />}
                <BotaoAcao acao={mudarAtivo.bind(null, p.id, !p.ativo)} nome={p.ativo ? "Tirar acesso" : "Devolver acesso"} confirma={p.ativo ? `${p.nome} não entra mais no app.` : undefined} />
              </div>
            </li>
          ))}</ul> : <p className="suave">Nenhum professor cadastrado.</p>}
        </section>
        <section><h2>Link para os professores</h2>
        <p className="suave">O professor abre, cria a conta com nome e senha e já entra. Mande só para quem é da equipe: quem tem o link vê os alunos e as avaliações físicas.</p>
        <div className="fila"><BotaoAcao acao={trocarConvite} nome="Trocar o link" confirma="O link atual para de valer. Quem já tem conta continua entrando." /></div>
        <Divulga link={await linkDaEquipe(await conviteDa(academia.id))} equipe /></section>
      </div>
      <section className="painel"><h2>Cadastrar por e-mail</h2><p className="suave">Se preferir, crie você o acesso. O app gera a senha.</p><Formulario acao={cadastrar.bind(null, "professor")} botao="Cadastrar" limparAoSalvar><Pessoa /></Formulario></section>
    </Moldura>
  );
}
