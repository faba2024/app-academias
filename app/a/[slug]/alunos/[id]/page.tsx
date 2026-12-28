import type { Metadata } from "next";
import Link from "next/link";
import { acesso, alunoDa, evolucaoDo, fichasDa, mensalidadesDa, pagamentosDo, treinosDo } from "@/lib/dados";
import { EXERCICIOS } from "@/lib/exercicios";
import { diaMes, hoje, nomeMes, plural, reais } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { anotarPagamento, arquivarTreino, desfazerPagamento, mudarAtivo, novaSenha, salvarFicha } from "../../acoes";
import { Mensalidade } from "../../campos";
import { Evolucao } from "../../evolucao";

export const metadata: Metadata = { title: "Aluno" };
export default async function PaginaAluno({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params, { academia, papel } = await acesso(slug, "professor", "dono"), dono = papel === "dono";
  const aluno = await alunoDa(academia.id, id), base = `/a/${slug}/alunos`;
  const [treinos, pontos, fichas, mensalidades, pagamentos] = await Promise.all([treinosDo(id), evolucaoDo(id), dono ? fichasDa(academia.id) : null, dono ? mensalidadesDa(academia.id) : null, dono ? pagamentosDo(id) : []]);
  const m = mensalidades?.get(id), mes = m?.primeiro_aberto;
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>Todos os alunos</Link>
      <div className="abre-lado"><div className="abre"><h1>{aluno.nome}</h1>{!aluno.ativo && <p className="suave">Sem acesso ao app. O histórico continua guardado.</p>}</div>
        <Link className="botao" href={`${base}/${id}/treino`}>Montar treino</Link></div>
      <div className="colunas">
        <section>
          <h2>Treinos</h2>
          {treinos.length ? <ul className="lista">{treinos.map((t) => (
            <li key={t.id} className="solta">
              <strong>{t.nome}<small className="suave">{t.itens.map((i) => EXERCICIOS.find((e) => e.id === i.exercicio)?.nome ?? i.exercicio).join(", ")}</small></strong>
              <div className="fila"><Link className="botao simples" href={`${base}/${id}/treino?t=${t.id}`} aria-label={`Editar ${t.nome}`}>Editar</Link>
                <BotaoAcao acao={arquivarTreino.bind(null, slug, t.id)} nome="Tirar" confirma="O treino sai do app do aluno. O histórico fica." /></div>
            </li>
          ))}</ul> : <p className="suave">Nenhum treino montado.</p>}
          {dono && (
            <>
              <h2 className="outro">Mensalidade</h2>
              {m ? (
                <>
                  <p>{m.vencido_desde ? <><b className="selo">Atrasado</b> {plural(Number(m.abertos), "mês em aberto", "meses em aberto")}, desde {diaMes(m.vencido_desde)}.</> : "Em dia."}</p>
                  {mes ? <BotaoAcao cheio acao={anotarPagamento.bind(null, slug, id, mes)} nome={`Recebi ${reais(m.valor_centavos)} de ${nomeMes(mes)}`} /> : m.pago_no_mes && <p className="suave">O mês de {nomeMes(hoje())} está pago.</p>}
                </>
              ) : <p className="suave">Preencha o valor no cadastro para acompanhar.</p>}
              {pagamentos.length > 0 && <ul className="lista">{pagamentos.map((p, n) => (
                <li key={p.id}><span>{nomeMes(p.referencia)}<small className="suave">{reais(p.valor_centavos)}, recebido em {diaMes(p.pago_em)}</small></span>
                  {n === 0 && <BotaoAcao acao={desfazerPagamento.bind(null, slug, p.id)} nome="Desfazer" confirma="Apagar este recebimento?" />}</li>
              ))}</ul>}
            </>
          )}
        </section>
        <section>
          <h2>Evolução</h2><Evolucao pontos={pontos} />
          {dono && (
            <>
              <h2 className="outro">Cadastro</h2>
              <Formulario acao={salvarFicha.bind(null, slug, id)} botao="Salvar cadastro">
                <label className="campo">Nome<input name="nome" required minLength={2} maxLength={80} defaultValue={aluno.nome} /></label><Mensalidade ficha={fichas?.get(id)} />
              </Formulario>
              <h2 className="outro">Acesso ao app</h2>
              <div className="fila">
                {aluno.ativo && <BotaoAcao acao={novaSenha.bind(null, slug, id)} nome="Gerar nova senha" confirma="A senha atual deixa de valer." />}
                <BotaoAcao acao={mudarAtivo.bind(null, slug, id, !aluno.ativo)} nome={aluno.ativo ? "Tirar acesso" : "Devolver acesso"} confirma={aluno.ativo ? "O aluno não entra mais no app e sai das cobranças. O histórico fica." : undefined} />
              </div>
            </>
          )}
        </section>
      </div>
    </Moldura>
  );
}
