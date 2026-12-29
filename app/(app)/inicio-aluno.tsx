import Link from "next/link";
import { aguaDo, atividadesDo, autorizouAvaliacao, avaliacoesFisicasDo, avisosDa, medidasDo, nascimentoDo, preferenciasDo, sessoesDo, treinosDo, type Academia } from "@/lib/dados";
import { diaMes, diasDesde, hoje, idade, plural, primeiro, quilos, saudacao } from "@/lib/formato";
import { capaDe, capaDoGrupo, diaDaSemana, gruposDe, minutosDe, segunda, sequencia, seriesDe, soma, toneladas } from "@/lib/treinos";
import { GRUPOS } from "@/lib/exercicios";
import { Capa } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { ChamarProfessor } from "@/app/chamados";
import { BotaoAcao } from "@/app/pecas";
import { pularMedidas } from "./acoes";
import { Agua } from "./agua/agua";
import { Colunata } from "./colunata";
import { proximoTreino } from "./proximo";

export async function InicioAluno({ academia, nome, membro }: { academia: Academia; nome: string; membro: string }) {
  const dia = hoje();
  const [treinos, sessoes, pref, avisos, medidas, nascimento, agua, atividades, fisicas, autorizou] = await Promise.all([treinosDo(membro), sessoesDo(membro), preferenciasDo(membro), avisosDa(academia.id), medidasDo(membro), nascimentoDo(membro), aguaDo(membro), atividadesDo(membro), avaliacoesFisicasDo(membro), autorizouAvaliacao(membro)]);
  // Uma vez por mês, contando da última anotação ou do último "Agora não". Menor de idade não recebe a pergunta.
  const ultimaMedida = medidas.at(-1), lembrou = [ultimaMedida?.dia, pref.medidas_adiadas].filter((d) => d != null).sort().at(-1);
  const maior = nascimento === null || idade(nascimento) >= 18, pedeMedida = maior && !fisicas.some((f) => diasDesde(f.dia) < 30) && (!lembrou || diasDesde(lembrou) >= 30);
  const dias = new Set([...sessoes, ...atividades].map((s) => s.dia)), inicio = segunda(dia), semana = Array.from({ length: 7 }, (_, i) => soma(inicio, i));
  const feitos = semana.filter((d) => dias.has(d)).length, seguidas = sequencia(dias, pref.meta_semanal, dia);
  const { treino, ultimo, descanso } = proximoTreino(treinos, sessoes, dia, pref.agenda);
  const hojeFeitas = treino ? sessoes.find((s) => s.dia === dia && s.treino_id === treino.id)?.series ?? 0 : 0, total = treino ? seriesDe(treino.itens) : 0;
  const quando = treino && ultimo.get(treino.id), mes = sessoes.filter((s) => s.dia > soma(dia, -30));
  const falta = pref.meta_semanal - feitos;
  return (
    <Moldura papel="aluno" largo titulo={`${saudacao()}, ${primeiro(nome)}`}
      texto={falta <= 0 ? "Meta da semana batida." : feitos ? `${falta === 1 ? "Falta 1 treino" : `Faltam ${falta} treinos`} para a meta da semana.` : `Sua meta é treinar ${plural(pref.meta_semanal, "dia", "dias")} nesta semana.`}
      acao={seguidas > 0 ? <p className="seguidas"><b>{seguidas}</b>{seguidas === 1 ? "semana na meta" : "semanas seguidas na meta"}</p> : undefined}
      faixa={<Colunata semana={semana.map((d, i) => ({ dia: d, foi: dias.has(d), marcado: treinos.some((t) => t.id === pref.agenda[i]) }))} hoje={dia} feitos={feitos} meta={pref.meta_semanal} />}>
    <div className="casa sobe">
      <div className="casa-lado">
      {treino ? (
        <Capa nome={capaDe(treino.itens)} classe="principal" ja>
          <p className="capa-olho">{hojeFeitas ? "Treino de hoje" : descanso ? "Hoje é descanso. Próximo treino" : pref.agenda[diaDaSemana(dia)] === treino.id ? "Treino de hoje" : quando ? `Próximo treino, feito há ${plural(diasDesde(quando), "dia", "dias")}` : "Próximo treino"}</p>
          <h2><Link className="cobre" href={`/treinos/${treino.id}`}>{treino.nome}</Link></h2>
          <p>{plural(treino.itens.length, "exercício", "exercícios")}, cerca de {minutosDe(treino.itens)} min</p>
          <Link className="botao" href={`/treinos/${treino.id}/fazer`}><Icone nome="play" tam={20} />{hojeFeitas >= total ? "Rever treino" : hojeFeitas ? `Continuar, ${hojeFeitas} de ${total} séries` : "Começar treino"}</Link>
        </Capa>
      ) : (
        <Capa nome="entrada" classe="principal" ja>
          <h2>Escolha seu primeiro treino</h2><p>O professor ainda não montou o seu. Comece por um treino pronto ou monte do seu jeito.</p>
          <Link className="botao" href="/programas">Ver treinos prontos</Link>
        </Capa>
      )}
        {avisos.length > 0 && <section className="mural"><h2><Icone nome="aviso" />Avisos</h2>{avisos.slice(0, 3).map((a) => <article key={a.id}><strong>{a.titulo}</strong>{a.texto && <p>{a.texto}</p>}<small className="suave">{diaMes(new Date(a.criado_em).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }))}</small></article>)}</section>}
        <dl className="placar">
          <div><dt>treinos em 30 dias</dt><dd>{new Set(mes.map((s) => s.dia)).size}</dd></div>
          <div><dt>séries</dt><dd>{mes.reduce((s, x) => s + x.series, 0)}</dd></div>
          <div><dt>levantados</dt><dd>{toneladas(mes.reduce((s, x) => s + x.quilos, 0))}</dd></div>
        </dl>
        {treinos.length > 1 && (
          <section>
            <div className="titulo"><h2>Outros treinos</h2><Link href="/treinos">Ver todos</Link></div>
            <ul className="trilho">{treinos.filter((t) => t.id !== treino?.id).map((t) => <li key={t.id}><Link href={`/treinos/${t.id}`}><Capa nome={capaDe(t.itens)} classe="media"><h3>{t.nome}</h3><p>{gruposDe(t.itens).slice(0, 2).join(" e ")}, {minutosDe(t.itens)} min</p></Capa></Link></li>)}</ul>
          </section>
        )}
      </div>
      <div className="casa-lado">
        {pedeMedida && <section className="painel lembrete">
          <h2>{ultimaMedida ? "Hora de atualizar seu peso" : "Acompanhe seu peso"}</h2>
          <p className="suave">{ultimaMedida ? `A última anotação foi em ${diaMes(ultimaMedida.dia)}. Atualize para ver sua evolução do mês.` : "Anote peso e altura uma vez por mês e veja sua evolução junto com as cargas. É opcional, e só você vê."}</p>
          <div className="fila"><Link className="botao simples" href="/medidas">Anotar agora</Link><BotaoAcao acao={pularMedidas} nome="Agora não" /></div>
        </section>}
        {maior && <section className="painel"><div className="titulo"><h2>Avaliação física</h2><Link href="/evolucao/avaliacao">Abrir</Link></div>
          <p className="suave">{fisicas.length ? `A última foi em ${diaMes(fisicas[0].dia)}, com ${fisicas[0].feita_por}: ${quilos(fisicas[0].peso)}${fisicas[0].gordura ? ` e ${fisicas[0].gordura.toLocaleString("pt-BR")}% de gordura` : ""}.` : autorizou ? "Você já autorizou. Combine o dia com o professor." : "Peso, gordura e medidas tiradas pelo professor. Autorize para ele poder fazer a sua."}</p></section>}
        <section className="painel"><div className="titulo"><h2>Água de hoje</h2><Link href="/agua">Abrir</Link></div><Agua ml={agua.get(dia) ?? 0} meta={pref.agua_meta} /></section>
        <section>
          <div className="titulo"><h2>Aprenda em 4D</h2><Link href="/exercicios">Ver tudo</Link></div>
          <ul className="trilho">{GRUPOS.map((g) => <li key={g} className="curto"><Link href={`/exercicios?grupo=${encodeURIComponent(g)}`}><Capa nome={capaDoGrupo(g)} classe="pequena"><h3>{g}</h3></Capa></Link></li>)}</ul>
        </section>
        <section>
          <h2>Mais opções</h2>
          <div className="atalhos">
            <Link href="/programas"><Icone nome="prancheta" />Treinos prontos</Link>
            <Link href="/treinos/novo"><Icone nome="mais" />Montar meu treino</Link>
            <Link href="/semana"><Icone nome="agenda" />Minha semana</Link>
            <Link href="/atividades"><Icone nome="corrida" />Corrida e outras</Link>
            <Link href="/ranking"><Icone nome="trofeu" />Desafio do mês</Link>
            <Link href="/medidas"><Icone nome="balanca" />Peso e altura</Link>
            <Link href="/ferramentas"><Icone nome="relogio" />Cronômetro</Link>
            <Link href="/academia"><Icone nome="casa" />Horários e contato</Link>
          </div>
        </section>
        <ChamarProfessor exercicio={null} />
      </div>
    </div>
    </Moldura>
  );
}
