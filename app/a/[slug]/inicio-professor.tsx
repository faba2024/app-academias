import Link from "next/link";
import { comTreino, membrosDa, movimentoDa, pedidosDa, ultimosTreinos, type Academia } from "@/lib/dados";
import { plural, primeiro, saudacao } from "@/lib/formato";
import { Iniciais } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Hoje, MovimentoSemanas, TreinandoAgora } from "./hoje";
import { Pedidos } from "./pedidos";
import { sumidos } from "./sumidos";

export async function InicioProfessor({ academia, nome }: { academia: Academia; nome: string }) {
  const base = `/a/${academia.slug}`;
  const [membros, ultimos, tem, movimento, pedidos] = await Promise.all([membrosDa(academia.id), ultimosTreinos(academia.id), comTreino(academia.id), movimentoDa(academia.id), pedidosDa(academia.id)]);
  const alunos = membros.filter((m) => m.papel === "aluno" && m.ativo), sem = alunos.filter((a) => !tem.has(a.id)), parados = sumidos(alunos, ultimos).filter((s) => tem.has(s.aluno.id));
  return (
    <div className="casa">
      <div className="oi"><div><h1>{saudacao()}, {primeiro(nome)}</h1><p className="suave">{sem.length ? `${plural(sem.length, "aluno espera", "alunos esperam")} treino.` : "Todos os alunos têm treino."} Os chamados aparecem no topo.</p></div></div>
      <Hoje movimento={movimento}><Link className="botao" href={`${base}/alunos`}><Icone nome="alunos" tam={20} />Ver alunos</Link></Hoje>
      <div className="casa-lado">
        <Pedidos pedidos={pedidos} slug={academia.slug} />
        <TreinandoAgora movimento={movimento} membros={membros} base={base} />
        <section>
          <h2>Sem treino montado</h2>
          {sem.length ? <ul className="lista gente">{sem.map((a) => <li key={a.id}><Link href={`${base}/alunos/${a.id}`}><Iniciais nome={a.nome} /><span>{a.nome}</span></Link><Link className="botao simples" href={`${base}/alunos/${a.id}/treino`} aria-label={`Montar treino de ${a.nome}`}>Montar</Link></li>)}</ul>
            : <p className="suave">Nenhum aluno esperando.</p>}
        </section>
        <section>
          <h2>Parados há mais de 10 dias</h2>
          {parados.length ? <ul className="lista gente">{parados.map((s) => <li key={s.aluno.id}><Link href={`${base}/alunos/${s.aluno.id}`}><Iniciais nome={s.aluno.nome} /><span>{s.aluno.nome}<small className="suave">{s.nunca ? "Nunca marcou treino" : `Último treino há ${s.dias} dias`}</small></span><Icone nome="vai" tam={20} /></Link></li>)}</ul>
            : <p className="suave">Ninguém parado.</p>}
        </section>
        <section>
          <h2>Atalhos</h2>
          <div className="atalhos">
            <Link href={`${base}/divulgar`}><Icone nome="celular" />App dos alunos: link e QR Code</Link>
            <Link href={`${base}/exercicios`}><Icone nome="exercicios" />Exercícios em 4D</Link>
            <Link href={`${base}/exercicios/qr`}><Icone nome="qr" />QR Codes dos aparelhos</Link>
          </div>
        </section>
      </div>
      <MovimentoSemanas movimento={movimento} />
    </div>
  );
}
