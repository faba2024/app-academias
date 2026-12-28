import Link from "next/link";
import { membrosDa, ultimosTreinos, certo, type Academia } from "@/lib/dados";
import { supabase } from "@/lib/supabase";
import { hoje, plural, primeiro } from "@/lib/formato";
import { sumidos } from "./sumidos";

export async function InicioProfessor({ academia, nome }: { academia: Academia; nome: string }) {
  const sb = await supabase(), base = `/a/${academia.slug}/alunos`;
  const [membros, ultimos, comTreino] = await Promise.all([
    membrosDa(academia.id), ultimosTreinos(academia.id),
    sb.from("treinos").select("aluno_id").eq("academia_id", academia.id).eq("ativo", true),
  ]);
  const tem = new Set((certo(comTreino) as { aluno_id: string }[]).map((t) => t.aluno_id));
  const alunos = membros.filter((m) => m.papel === "aluno" && m.ativo), sem = alunos.filter((a) => !tem.has(a.id)), parados = sumidos(alunos, ultimos).filter((s) => tem.has(s.aluno.id));
  const treinaram = alunos.filter((a) => ultimos.get(a.id) === hoje());
  return (
    <>
      <div className="abre"><h1>Oi, {primeiro(nome)}</h1><p className="suave">{treinaram.length ? `${plural(treinaram.length, "aluno treinou", "alunos treinaram")} hoje.` : "Nenhum aluno treinou hoje ainda."} Os chamados aparecem no topo desta tela.</p></div>
      <section>
        <h2>Sem treino montado</h2>
        {sem.length ? <ul className="lista">{sem.map((a) => <li key={a.id}><Link href={`${base}/${a.id}/treino`}>{a.nome}</Link><Link className="botao simples" href={`${base}/${a.id}/treino`} aria-label={`Montar treino de ${a.nome}`}>Montar</Link></li>)}</ul>
          : <p className="suave">Todos os alunos têm treino.</p>}
      </section>
      <section>
        <h2>Parados há mais de 10 dias</h2>
        {parados.length ? <ul className="lista">{parados.map((s) => <li key={s.aluno.id}><Link href={`${base}/${s.aluno.id}`}><span>{s.aluno.nome}<small className="suave">{s.nunca ? "Nunca marcou treino" : `Último treino há ${s.dias} dias`}</small></span></Link></li>)}</ul>
          : <p className="suave">Ninguém parado.</p>}
      </section>
    </>
  );
}
