import Link from "next/link";
import { certo, fichasDa, membrosDa, mensalidadesDa, ultimosTreinos, type Academia } from "@/lib/dados";
import { supabase } from "@/lib/supabase";
import { diaMes, diasDesde, hoje, nomeMes, plural, primeiro, reais, zap } from "@/lib/formato";
import { sumidos } from "./sumidos";

export async function InicioDono({ academia }: { academia: Academia }) {
  const sb = await supabase(), base = `/a/${academia.slug}`;
  const [membros, mensalidades, fichas, ultimos, soma] = await Promise.all([
    membrosDa(academia.id), mensalidadesDa(academia.id), fichasDa(academia.id), ultimosTreinos(academia.id), sb.rpc("recebido_no_mes", { p_academia: academia.id }),
  ]);
  const alunos = membros.filter((m) => m.papel === "aluno" && m.ativo), recebido = Number(certo(soma));
  const atrasados = alunos.flatMap((a) => { const m = mensalidades.get(a.id); return m && m.vencido_desde ? [{ aluno: a, ...m, vencido_desde: m.vencido_desde }] : []; })
    .sort((a, b) => a.vencido_desde.localeCompare(b.vencido_desde));
  const devido = atrasados.reduce((s, a) => s + a.abertos * a.valor_centavos, 0), parados = sumidos(alunos, ultimos), semValor = alunos.length - mensalidades.size;
  const contato = (id: string, rotulo: string, texto: string) => {
    const tel = fichas.get(id)?.telefone;
    return tel ? <a className="botao simples" target="_blank" rel="noreferrer" href={zap(tel, texto)}>{rotulo}</a> : <Link className="botao simples" href={`${base}/alunos/${id}`}>Pôr telefone</Link>;
  };
  if (!alunos.length) return (
    <><div className="abre"><h1>Comece pelos alunos</h1><p className="suave">Cadastre o primeiro aluno e entregue a senha dele no balcão. Depois, o professor monta o treino.</p></div>
      <div className="fila"><Link className="botao" href={`${base}/alunos/novo`}>Cadastrar aluno</Link><Link className="botao simples" href={`${base}/equipe`}>Cadastrar professor</Link></div></>
  );
  return (
    <>
      <div className="resumo">
      <div className="abre">
        <p className="suave">Recebido em {nomeMes(hoje())}</p>
        <h1 className="valor">{reais(recebido)}</h1>
        <p>{mensalidades.size - atrasados.length} de {plural(mensalidades.size, "aluno", "alunos")} em dia{semValor > 0 && <>. <Link href={`${base}/alunos`}>{plural(semValor, "aluno", "alunos")} sem mensalidade definida</Link></>}</p>
      </div>
      {atrasados.length > 0 && <div className="bloco"><p>Em atraso, {plural(atrasados.length, "aluno", "alunos")}</p><strong className="valor">{reais(devido)}</strong></div>}
      </div>
      <div className="colunas">
        <section>
          <h2>Mensalidades atrasadas</h2>
          {atrasados.length ? <ul className="lista">{atrasados.map((a) => (
            <li key={a.aluno.id}>
              <Link href={`${base}/alunos/${a.aluno.id}`}><span>{a.aluno.nome}<small className="suave">{plural(diasDesde(a.vencido_desde), "dia", "dias")}, {reais(a.abertos * a.valor_centavos)}</small></span></Link>
              {contato(a.aluno.id, "Cobrar", `Oi, ${primeiro(a.aluno.nome)}! Aqui é da ${academia.nome}. Sua mensalidade está em aberto desde ${diaMes(a.vencido_desde)}, no valor de ${reais(a.abertos * a.valor_centavos)}. Você consegue acertar esta semana? Se já pagou, me avise por aqui.`)}
            </li>
          ))}</ul> : <p className="suave">Ninguém em atraso.</p>}
        </section>
        <section>
          <h2>Sumiram há mais de 10 dias</h2>
          {parados.length ? <ul className="lista">{parados.map((s) => (
            <li key={s.aluno.id}>
              <Link href={`${base}/alunos/${s.aluno.id}`}><span>{s.aluno.nome}<small className="suave">{s.nunca ? "Nunca marcou treino" : `Último treino há ${s.dias} dias`}</small></span></Link>
              {contato(s.aluno.id, "Chamar", `Oi, ${primeiro(s.aluno.nome)}! Aqui é da ${academia.nome}. Sentimos sua falta por aqui. Está tudo bem? Se quiser ajustar o horário ou o treino, é só falar.`)}
            </li>
          ))}</ul> : <p className="suave">Todos treinaram nos últimos 10 dias.</p>}
        </section>
      </div>
      <div className="aviso"><p><strong>Avisos para os alunos</strong><br /><span className="suave">Feriado, horário novo ou evento aparecem no início do app deles.</span></p><Link className="botao simples" href={`${base}/avisos`}>Ver avisos</Link></div>
    </>
  );
}
