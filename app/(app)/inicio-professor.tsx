import Link from "next/link";
import { avaliacoesDaAcademia, comTreino, membrosDa, movimentoDa, ultimosTreinos, REAVALIAR, type Academia } from "@/lib/dados";
import { diasDesde, primeiro, saudacao } from "@/lib/formato";
import { Iniciais } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { agora, MovimentoSemanas, Numeros, treinaramHoje, TreinandoAgora } from "./hoje";
import { sumidos } from "./sumidos";

export async function InicioProfessor({ academia, nome }: { academia: Academia; nome: string }) {
  const [membros, ultimos, tem, movimento, fisicas] = await Promise.all([membrosDa(academia.id), ultimosTreinos(academia.id), comTreino(academia.id), movimentoDa(academia.id), avaliacoesDaAcademia(academia.id)]);
  const alunos = membros.filter((m) => m.papel === "aluno" && m.ativo), sem = alunos.filter((a) => !tem.has(a.id)), parados = sumidos(alunos, ultimos).filter((s) => tem.has(s.aluno.id));
  const paraAvaliar = alunos.filter((a) => fisicas.autorizados.has(a.id) && (!fisicas.ultimas.has(a.id) || diasDesde(fisicas.ultimas.get(a.id)!) >= REAVALIAR));
  return (
    <Moldura papel="professor" largo titulo={`${saudacao()}, ${primeiro(nome)}`} texto="Os chamados dos alunos aparecem aqui no topo." acao={<Link className="botao" href="/alunos"><Icone nome="alunos" tam={20} />Ver alunos</Link>}
      faixa={<Numeros lista={[["treinaram hoje", treinaramHoje(movimento)], ["treinando agora", agora(movimento).length], ["sem treino", sem.length], ["para avaliar", paraAvaliar.length, "/avaliacoes"]]} />}>
    <div className="casa igual">
      <div className="casa-lado">
        <TreinandoAgora movimento={movimento} membros={membros} />
        <section>
          <h2>Sem treino montado</h2>
          {sem.length ? <ul className="lista gente">{sem.map((a) => <li key={a.id}><Link href={`/alunos/${a.id}`}><Iniciais nome={a.nome} /><span>{a.nome}</span></Link><Link className="botao simples" href={`/alunos/${a.id}/treino`} aria-label={`Montar treino de ${a.nome}`}>Montar</Link></li>)}</ul>
            : <p className="suave">Nenhum aluno esperando.</p>}
        </section>
        <section>
          <h2>Parados há mais de 10 dias</h2>
          {parados.length ? <ul className="lista gente">{parados.map((s) => <li key={s.aluno.id}><Link href={`/alunos/${s.aluno.id}`}><Iniciais nome={s.aluno.nome} /><span>{s.aluno.nome}<small className="suave">{s.nunca ? "Nunca marcou treino" : `Último treino há ${s.dias} dias`}</small></span><Icone nome="vai" tam={20} /></Link></li>)}</ul>
            : <p className="suave">Ninguém parado.</p>}
        </section>
        <section>
          <h2>Atalhos</h2>
          <div className="atalhos">
            <Link href="/avaliacoes"><Icone nome="balanca" />Avaliação física</Link>
            <Link href="/divulgar"><Icone nome="celular" />Link e QR Code do app</Link>
            <Link href="/exercicios/qr"><Icone nome="qr" />QR Codes dos aparelhos</Link>
            <Link href="/academia"><Icone nome="casa" />Horários e contato</Link>
          </div>
        </section>
      </div>
      <div className="casa-lado">
        {paraAvaliar.length > 0 && <section><h2>Avaliação física para fazer</h2><ul className="lista gente">{paraAvaliar.slice(0, 5).map((a) => <li key={a.id}><Link href={`/alunos/${a.id}/avaliacao`}><Iniciais nome={a.nome} /><span>{a.nome}<small className="suave">{fisicas.ultimas.has(a.id) ? `Última há ${diasDesde(fisicas.ultimas.get(a.id)!)} dias` : "Primeira avaliação"}</small></span><Icone nome="vai" tam={20} /></Link></li>)}</ul></section>}
        <MovimentoSemanas movimento={movimento} />
      </div>
    </div>
    </Moldura>
  );
}
