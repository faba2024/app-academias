import Link from "next/link";
import { comTreino, fichasDa, membrosDa, mensagensNovas, mensalidadesDa, movimentoDa, recebidoPorMes, ultimosTreinos, type Academia } from "@/lib/dados";
import { diaMes, diasDesde, hoje, nomeMes, plural, primeiro, reais, saudacao, zap } from "@/lib/formato";
import { soma } from "@/lib/treinos";
import { Capa, Iniciais } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { Barras } from "./evolucao/barras";
import { dataDeHoje, MovimentoSemanas, Numeros, treinaramHoje, TreinandoAgora } from "./hoje";
import { sumidos } from "./sumidos";

export async function InicioDono({ academia, nome }: { academia: Academia; nome: string }) {
  const dia = hoje();
  const [membros, mensalidades, fichas, ultimos, meses, movimento, tem, novas] = await Promise.all([
    membrosDa(academia.id), mensalidadesDa(academia.id), fichasDa(academia.id), ultimosTreinos(academia.id), recebidoPorMes(academia.id), movimentoDa(academia.id), comTreino(academia.id), mensagensNovas(),
  ]);
  const alunos = membros.filter((m) => m.papel === "aluno" && m.ativo);
  if (!alunos.length) return (
    <Moldura papel="dono" largo titulo={`${saudacao()}, ${primeiro(nome)}`} texto={dataDeHoje()}>
    <Capa nome="entrada" classe="principal" ja>
      <h2>Comece pelos alunos</h2><p>Mande o link para eles criarem o próprio cadastro, ou cadastre você no balcão. Depois, o professor monta o treino.</p>
      <Link className="botao" href="/divulgar">Mandar o link para os alunos</Link>
      <Link className="botao simples" href="/alunos/novo">Cadastrar aluno</Link>
      <Link className="botao simples" href="/equipe">Chamar os professores</Link>
    </Capa>
    </Moldura>
  );
  const atrasados = alunos.flatMap((a) => { const m = mensalidades.get(a.id); return m && m.vencido_desde ? [{ aluno: a, ...m, vencido_desde: m.vencido_desde }] : []; })
    .sort((a, b) => a.vencido_desde.localeCompare(b.vencido_desde));
  const devido = atrasados.reduce((s, a) => s + a.abertos * a.valor_centavos, 0), parados = sumidos(alunos, ultimos), semValor = alunos.filter((a) => !mensalidades.has(a.id)).length, semTreino = alunos.filter((a) => !tem.has(a.id)).length;
  // Quem está em dia e tem o próximo vencimento nos próximos 5 dias.
  const vencendo = alunos.flatMap((a) => {
    const m = mensalidades.get(a.id), f = fichas.get(a.id);
    if (!m || !f || m.vencido_desde) return [];
    const quando = Array.from({ length: 6 }, (_, i) => soma(dia, i)).find((d) => Number(d.slice(8)) === f.dia_vencimento);
    return quando && !(quando.slice(0, 7) === dia.slice(0, 7) && m.pago_no_mes) ? [{ aluno: a, quando, valor: m.valor_centavos }] : [];
  }).sort((a, b) => a.quando.localeCompare(b.quando));
  const contato = (id: string, rotulo: string, texto: string) => {
    const tel = fichas.get(id)?.telefone;
    return tel ? <a className="botao simples" target="_blank" rel="noreferrer" href={zap(tel, texto)}>{rotulo}</a> : <Link className="botao simples" href={`/alunos/${id}`}>Pôr telefone</Link>;
  };
  const linha = (a: { id: string; nome: string }, detalhe: string, botao: React.ReactNode) => (
    <li key={a.id}><Link href={`/alunos/${a.id}`}><Iniciais nome={a.nome} /><span>{a.nome}<small className="suave">{detalhe}</small></span></Link>{botao}</li>
  );
  const caixa = meses.at(-1)?.total ?? 0;
  return (
    <Moldura papel="dono" largo titulo={`${saudacao()}, ${primeiro(nome)}`} texto={dataDeHoje()} acao={<Link className="botao" href="/alunos/novo"><Icone nome="mais" tam={20} />Cadastrar aluno</Link>}
      faixa={<Numeros lista={[["treinaram hoje", treinaramHoje(movimento)], ["alunos ativos", alunos.length, "/alunos"], ["recebido no mês", reais(caixa)], ["em atraso", reais(devido)]]} />}>
    {(novas > 0 || semTreino > 0) && <ul className="lembretes">
      {novas > 0 && <li><Link href="/mensagens"><Icone nome="conversa" /><span>{plural(novas, "mensagem nova", "mensagens novas")}</span><Icone nome="vai" tam={20} /></Link></li>}
      {semTreino > 0 && <li><Link href="/alunos"><Icone nome="prancheta" /><span>{plural(semTreino, "aluno sem treino montado", "alunos sem treino montado")}</span><Icone nome="vai" tam={20} /></Link></li>}
    </ul>}
    <div className="casa igual">
      <div className="casa-lado">
        <TreinandoAgora movimento={movimento} membros={membros} />
        <section>
          <div className="titulo"><h2>Mensalidades atrasadas</h2>{atrasados.length > 0 && <b className="selo">{reais(devido)}</b>}</div>
          {atrasados.length ? <ul className="lista gente">{atrasados.map((a) => linha(a.aluno, `${plural(diasDesde(a.vencido_desde), "dia", "dias")}, ${reais(a.abertos * a.valor_centavos)}`,
            contato(a.aluno.id, "Cobrar", `Oi, ${primeiro(a.aluno.nome)}! Aqui é da ${academia.nome}. Sua mensalidade está em aberto desde ${diaMes(a.vencido_desde)}, no valor de ${reais(a.abertos * a.valor_centavos)}. Você consegue acertar esta semana? Se já pagou, me avise por aqui.`)))}</ul> : <p className="suave">Ninguém em atraso.</p>}
        </section>
        {vencendo.length > 0 && <section><h2>Vencem em 5 dias</h2><ul className="lista gente">{vencendo.map((v) => linha(v.aluno, `${v.quando === dia ? "Hoje" : `Dia ${diaMes(v.quando)}`}, ${reais(v.valor)}`,
          contato(v.aluno.id, "Lembrar", `Oi, ${primeiro(v.aluno.nome)}! Aqui é da ${academia.nome}. Passando para lembrar que sua mensalidade de ${reais(v.valor)} vence ${v.quando === dia ? "hoje" : `dia ${diaMes(v.quando)}`}. Até já!`)))}</ul></section>}
        <section>
          <h2>Sumiram há mais de 10 dias</h2>
          {parados.length ? <ul className="lista gente">{parados.map((s) => linha(s.aluno, s.nunca ? "Nunca marcou treino" : `Último treino há ${s.dias} dias`,
            contato(s.aluno.id, "Chamar", `Oi, ${primeiro(s.aluno.nome)}! Aqui é da ${academia.nome}. Sentimos sua falta por aqui. Está tudo bem? Se quiser ajustar o horário ou o treino, é só falar.`)))}</ul> : <p className="suave">Ninguém parado há mais de 10 dias.</p>}
        </section>
      </div>
      <div className="casa-lado">
      <section className="painel">
        <h2>Recebido por mês</h2>
        <Barras dados={meses.map((m) => ({ rotulo: nomeMes(m.mes).slice(0, 3), quando: `em ${nomeMes(m.mes)}`, valor: m.total, texto: reais(m.total) }))} />
        <p className="suave">{mensalidades.size - atrasados.length} de {plural(mensalidades.size, "aluno", "alunos")} em dia.{semValor > 0 && <> <Link href="/alunos">{plural(semValor, "aluno", "alunos")} sem mensalidade definida</Link></>}</p>
      </section>
      <MovimentoSemanas movimento={movimento} />
      </div>
    </div>
    </Moldura>
  );
}
