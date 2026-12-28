import type { Metadata } from "next";
import Link from "next/link";
import { acesso, alunoDa, avaliacoesDo, evolucaoDo, fichasDa, mensalidadesDa, nascimentoDo, objetivoDo, pagamentosDo, sessoesDo, treinosDo } from "@/lib/dados";
import { diaMes, diasDesde, hoje, idade, nomeMes, plural, primeiro, reais, zap } from "@/lib/formato";
import { ESFORCO, NIVEIS, OBJETIVOS } from "@/lib/programas";
import { capaDe, duracao, minutosDe, nomeDe, soma, toneladas } from "@/lib/treinos";
import { Capa, Iniciais } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { anotarPagamento, arquivarTreino, desfazerPagamento, mudarAtivo, novaSenha, salvarFicha } from "../../acoes";
import { Mensalidade } from "../../campos";
import { Evolucao } from "../../evolucao";

export const metadata: Metadata = { title: "Aluno" };
export default async function PaginaAluno({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params, { academia, papel } = await acesso(slug, "professor", "dono"), dono = papel === "dono";
  const aluno = await alunoDa(academia.id, id), base = `/a/${slug}/alunos`;
  const [treinos, pontos, sessoes, fichas, mensalidades, pagamentos, nascimento, objetivo, avaliacoes] = await Promise.all([treinosDo(id), evolucaoDo(id), sessoesDo(id), dono ? fichasDa(academia.id) : null, dono ? mensalidadesDa(academia.id) : null, dono ? pagamentosDo(id) : [], nascimentoDo(id), objetivoDo(id), avaliacoesDo(id)]);
  const m = mensalidades?.get(id), mes = m?.primeiro_aberto, tel = fichas?.get(id)?.telefone, trinta = sessoes.filter((s) => s.dia > soma(hoje(), -30)), sem = sessoes.length ? diasDesde(sessoes[0].dia) : null;
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>Todos os alunos</Link>
      <div className="abre-lado">
        <div className="pessoa"><Iniciais nome={aluno.nome} /><div><h1>{aluno.nome}</h1><p className="suave">{aluno.ativo ? `Aluno desde ${nomeMes(aluno.criado_em)} de ${aluno.criado_em.slice(0, 4)}${nascimento ? `, ${idade(nascimento)} anos` : ""}` : "Sem acesso ao app. O histórico continua guardado."}</p></div></div>
        <div className="fila"><Link className="botao" href={`${base}/${id}/treino`}><Icone nome="mais" tam={20} />Montar treino</Link>
          {tel && <a className="botao simples" target="_blank" rel="noreferrer" href={zap(tel, `Oi, ${primeiro(aluno.nome)}! Aqui é da ${academia.nome}.`)}><Icone nome="conversa" tam={20} />WhatsApp</a>}</div>
      </div>
      {objetivo && <p className="recado"><strong>Objetivo do aluno:</strong> {OBJETIVOS[objetivo.objetivo].toLowerCase()}. Experiência: {NIVEIS[objetivo.nivel].toLowerCase()}.</p>}
      <dl className="placar">
        <div><dt>último treino</dt><dd>{sem === null ? "Nenhum" : sem === 0 ? "Hoje" : sem === 1 ? "Ontem" : `${sem} dias`}</dd></div>
        <div><dt>treinos em 30 dias</dt><dd>{new Set(trinta.map((s) => s.dia)).size}</dd></div>
        <div><dt>levantados em 30 dias</dt><dd>{toneladas(trinta.reduce((t, s) => t + s.quilos, 0))}</dd></div>
      </dl>
      <div className="colunas">
        <div className="casa-lado">
          <section>
            <h2>Treinos</h2>
            {treinos.length ? <ul className="fichas">{treinos.map((t) => (
              <li key={t.id}>
                <Capa nome={capaDe(t.itens)} classe="cartaz"><p className="capa-olho">{t.do_aluno ? "Criado pelo aluno. " : ""}{plural(t.itens.length, "exercício", "exercícios")}, cerca de {minutosDe(t.itens)} min</p><h3>{t.nome}</h3><p>{t.itens.map((i) => nomeDe(i.exercicio)).join(", ")}</p></Capa>
                <div className="fila"><Link className="botao simples" href={`${base}/${id}/treino?t=${t.id}`} aria-label={`Editar ${t.nome}`}>Editar</Link>
                  <BotaoAcao acao={arquivarTreino.bind(null, slug, t.id)} nome="Tirar" confirma="O treino sai do app do aluno. O histórico fica." /></div>
              </li>
            ))}</ul> : <p className="suave">Nenhum treino montado.</p>}
          </section>
          {sessoes.length > 0 && <section><h2>Últimos treinos</h2><ul className="lista">{sessoes.slice(0, 5).map((s) => <li key={s.dia + s.treino_id}><span><b>{s.treino ?? "Treino"}</b><small className="suave">{[diaMes(s.dia), plural(s.series, "série", "séries"), duracao(s)].filter(Boolean).join(", ")}</small></span><b>{toneladas(s.quilos)}</b></li>)}</ul></section>}
          {avaliacoes.length > 0 && <section><h2>O que o aluno achou</h2><ul className="lista">{avaliacoes.map((v) => <li key={v.dia + v.treino_id}><span><b>{ESFORCO[v.esforco - 1]}</b><small className="suave">{diaMes(v.dia)}, {treinos.find((t) => t.id === v.treino_id)?.nome ?? "treino antigo"}</small>{v.comentario && <span className="fala">{v.comentario}</span>}</span></li>)}</ul></section>}
          {!dono && <section><h2>Cargas por exercício</h2><Evolucao pontos={pontos} /></section>}
        </div>
        {dono && <div className="casa-lado">
          <section className="painel">
            <div className="titulo"><h2>Mensalidade</h2>{m && <b className={m.vencido_desde ? "selo" : "suave"}>{m.vencido_desde ? "Atrasado" : "Em dia"}</b>}</div>
            {m ? (
              <>
                {m.vencido_desde && <p>{plural(Number(m.abertos), "mês em aberto", "meses em aberto")}, desde {diaMes(m.vencido_desde)}.</p>}
                {mes ? <BotaoAcao cheio acao={anotarPagamento.bind(null, slug, id, mes)} nome={`Recebi ${reais(m.valor_centavos)} de ${nomeMes(mes)}`} /> : m.pago_no_mes && <p className="suave">O mês de {nomeMes(hoje())} está pago.</p>}
              </>
            ) : <p className="suave">Preencha o valor no cadastro para acompanhar.</p>}
            {pagamentos.length > 0 && <ul className="lista">{pagamentos.map((p, n) => (
              <li key={p.id}><span className="maiuscula">{nomeMes(p.referencia)}<small className="suave">{reais(p.valor_centavos)}, recebido em {diaMes(p.pago_em)}</small></span>
                {n === 0 && <BotaoAcao acao={desfazerPagamento.bind(null, slug, p.id)} nome="Desfazer" confirma="Apagar este recebimento?" />}</li>
            ))}</ul>}
          </section>
          <section>
            <h2>Cadastro</h2>
            <Formulario acao={salvarFicha.bind(null, slug, id)} botao="Salvar cadastro">
              <label className="campo">Nome<input name="nome" required minLength={2} maxLength={80} defaultValue={aluno.nome} /></label><Mensalidade ficha={fichas?.get(id)} />
            </Formulario>
          </section>
          <section>
            <h2>Acesso ao app</h2>
            <div className="fila">
              {aluno.ativo && <BotaoAcao acao={novaSenha.bind(null, slug, id)} nome="Gerar nova senha" confirma="A senha atual deixa de valer." />}
              <BotaoAcao acao={mudarAtivo.bind(null, slug, id, !aluno.ativo)} nome={aluno.ativo ? "Tirar acesso" : "Devolver acesso"} confirma={aluno.ativo ? "O aluno não entra mais no app e sai das cobranças. O histórico fica." : undefined} />
            </div>
          </section>
        </div>}
      </div>
      {dono && <section><h2>Cargas por exercício</h2><Evolucao pontos={pontos} /></section>}
    </Moldura>
  );
}
