import Link from "next/link";
import { aguaDo, atividadesDo, avisosDa, medidasDo, nascimentoDo, preferenciasDo, sessoesDo, treinosDo, type Academia } from "@/lib/dados";
import { diaMes, diasDesde, hoje, idade, plural, primeiro, saudacao } from "@/lib/formato";
import { capaDe, capaDoGrupo, diaDaSemana, gruposDe, minutosDe, segunda, sequencia, seriesDe, soma, toneladas } from "@/lib/treinos";
import { GRUPOS } from "@/lib/exercicios";
import { Capa } from "@/app/foto";
import { Icone } from "@/app/icones";
import { ChamarProfessor } from "@/app/chamados";
import { BotaoAcao } from "@/app/pecas";
import { pularMedidas } from "./acoes";
import { Agua } from "./agua/agua";
import { proximoTreino } from "./proximo";

const LETRAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
export async function InicioAluno({ academia, nome, membro }: { academia: Academia; nome: string; membro: string }) {
  const base = `/a/${academia.slug}`, dia = hoje();
  const [treinos, sessoes, pref, avisos, medidas, nascimento, agua, atividades] = await Promise.all([treinosDo(membro), sessoesDo(membro), preferenciasDo(membro), avisosDa(academia.id), medidasDo(membro), nascimentoDo(membro), aguaDo(membro), atividadesDo(membro)]);
  // Uma vez por mês, contando da última anotação ou do último "Agora não". Menor de idade não recebe a pergunta.
  const ultimaMedida = medidas.at(-1), lembrou = [ultimaMedida?.dia, pref.medidas_adiadas].filter((d) => d != null).sort().at(-1);
  const pedeMedida = (nascimento === null || idade(nascimento) >= 18) && (!lembrou || diasDesde(lembrou) >= 30);
  const dias = new Set([...sessoes, ...atividades].map((s) => s.dia)), inicio = segunda(dia), semana = LETRAS.map((l, i) => ({ l, d: soma(inicio, i) }));
  const feitos = semana.filter((s) => dias.has(s.d)).length, seguidas = sequencia(dias, pref.meta_semanal, dia);
  const { treino, ultimo, descanso } = proximoTreino(treinos, sessoes, dia, pref.agenda);
  const hojeFeitas = treino ? sessoes.find((s) => s.dia === dia && s.treino_id === treino.id)?.series ?? 0 : 0, total = treino ? seriesDe(treino.itens) : 0;
  const quando = treino && ultimo.get(treino.id), mes = sessoes.filter((s) => s.dia > soma(dia, -30));
  return (
    <div className="casa">
      <div className="oi">
        <div><h1>{saudacao()}, {primeiro(nome)}</h1>
          <p className="suave">{feitos >= pref.meta_semanal ? "Meta da semana batida." : feitos ? `Faltam ${pref.meta_semanal - feitos} para a meta da semana.` : "Vamos começar a semana?"}</p></div>
        {seguidas > 0 && <p className="chama"><Icone nome="chama" tam={22} /><b>{seguidas}</b><span>{seguidas === 1 ? "semana na meta" : "semanas na meta"}</span></p>}
      </div>
      <section className="semana" aria-label={`Semana: ${feitos} de ${pref.meta_semanal} treinos`}>
        <ol>{semana.map((s) => <li key={s.d} className={`${dias.has(s.d) ? "foi" : ""} ${s.d === dia ? "hoje" : ""}`}><span>{s.l}</span><i>{dias.has(s.d) ? <Icone nome="certo" tam={18} /> : Number(s.d.slice(8))}</i></li>)}</ol>
      </section>
      {treino ? (
        <Capa nome={capaDe(treino.itens)} classe="principal" ja>
          <p className="capa-olho">{hojeFeitas ? "Treino de hoje" : descanso ? "Hoje é descanso. Próximo treino" : pref.agenda[diaDaSemana(dia)] === treino.id ? "Treino de hoje" : quando ? `Próximo treino, feito há ${plural(diasDesde(quando), "dia", "dias")}` : "Próximo treino"}</p>
          <h2><Link className="cobre" href={`${base}/treinos/${treino.id}`}>{treino.nome}</Link></h2>
          <p>{plural(treino.itens.length, "exercício", "exercícios")}, cerca de {minutosDe(treino.itens)} min</p>
          <Link className="botao" href={`${base}/treinos/${treino.id}/fazer`}><Icone nome="play" tam={20} />{hojeFeitas >= total ? "Rever treino" : hojeFeitas ? `Continuar, ${hojeFeitas} de ${total} séries` : "Começar treino"}</Link>
        </Capa>
      ) : (
        <Capa nome="entrada" classe="principal" ja>
          <h2>Escolha seu primeiro treino</h2><p>O professor ainda não montou o seu. Comece por um treino pronto ou monte do seu jeito.</p>
          <Link className="botao" href={`${base}/programas`}>Ver treinos prontos</Link>
        </Capa>
      )}
      <div className="casa-lado">
        {pedeMedida && <section className="painel lembrete">
          <h2>{ultimaMedida ? "Hora de atualizar seu peso" : "Acompanhe seu peso"}</h2>
          <p className="suave">{ultimaMedida ? `A última anotação foi em ${diaMes(ultimaMedida.dia)}. Atualize para ver sua evolução do mês.` : "Anote peso e altura uma vez por mês e veja sua evolução junto com as cargas. É opcional, e só você vê."}</p>
          <div className="fila"><Link className="botao" href={`${base}/medidas`}>Anotar agora</Link><BotaoAcao acao={pularMedidas.bind(null, academia.slug)} nome="Agora não" /></div>
        </section>}
        <section className="painel"><div className="titulo"><h2>Água de hoje</h2><Link href={`${base}/agua`}>Abrir</Link></div><Agua slug={academia.slug} ml={agua.get(dia) ?? 0} meta={pref.agua_meta} /></section>
        {avisos.length > 0 && <section className="mural"><h2><Icone nome="aviso" />Avisos</h2>{avisos.slice(0, 3).map((a) => <article key={a.id}><strong>{a.titulo}</strong>{a.texto && <p>{a.texto}</p>}<small className="suave">{diaMes(new Date(a.criado_em).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }))}</small></article>)}</section>}
        <dl className="placar">
          <div><dt>treinos em 30 dias</dt><dd>{new Set(mes.map((s) => s.dia)).size}</dd></div>
          <div><dt>séries</dt><dd>{mes.reduce((s, x) => s + x.series, 0)}</dd></div>
          <div><dt>levantados</dt><dd>{toneladas(mes.reduce((s, x) => s + x.quilos, 0))}</dd></div>
        </dl>
        {treinos.length > 1 && (
          <section>
            <div className="titulo"><h2>Outros treinos</h2><Link href={`${base}/treinos`}>Ver todos</Link></div>
            <ul className="trilho">{treinos.filter((t) => t.id !== treino?.id).map((t) => <li key={t.id}><Link href={`${base}/treinos/${t.id}`}><Capa nome={capaDe(t.itens)} classe="media"><h3>{t.nome}</h3><p>{gruposDe(t.itens).slice(0, 2).join(" e ")}, {minutosDe(t.itens)} min</p></Capa></Link></li>)}</ul>
          </section>
        )}
        <section>
          <div className="titulo"><h2>Aprenda em 4D</h2><Link href={`${base}/exercicios`}>Ver tudo</Link></div>
          <ul className="trilho">{GRUPOS.map((g) => <li key={g} className="curto"><Link href={`${base}/exercicios?grupo=${encodeURIComponent(g)}`}><Capa nome={capaDoGrupo(g)} classe="pequena"><h3>{g}</h3></Capa></Link></li>)}</ul>
        </section>
        <section>
          <h2>Seu app</h2>
          <div className="atalhos">
            <Link href={`${base}/programas`}><Icone nome="prancheta" />Treinos prontos</Link>
            <Link href={`${base}/treinos/novo`}><Icone nome="mais" />Montar meu treino</Link>
            <Link href={`${base}/semana`}><Icone nome="agenda" />Minha semana</Link>
            <Link href={`${base}/atividades`}><Icone nome="corrida" />Corrida e outras</Link>
            <Link href={`${base}/ranking`}><Icone nome="trofeu" />Desafio do mês</Link>
            <Link href={`${base}/medidas`}><Icone nome="balanca" />Peso e altura</Link>
            <Link href={`${base}/ferramentas`}><Icone nome="relogio" />Cronômetro</Link>
            <Link href={`${base}/ferramentas#anilhas`}><Icone nome="anilha" />Montar a barra</Link>
          </div>
        </section>
        <ChamarProfessor slug={academia.slug} exercicio={null} />
      </div>
    </div>
  );
}
