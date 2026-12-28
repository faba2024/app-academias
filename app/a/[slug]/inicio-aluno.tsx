import Link from "next/link";
import { certo, evolucaoDo, treinosDo, type Academia } from "@/lib/dados";
import { supabase } from "@/lib/supabase";
import { EXERCICIOS } from "@/lib/exercicios";
import { diasDesde, hoje, primeiro } from "@/lib/formato";
import { Foto } from "@/app/foto";
import { Execucao, type Feita } from "./execucao";

export async function InicioAluno({ academia, nome, membro, escolhido }: { academia: Academia; nome: string; membro: string; escolhido?: string }) {
  const sb = await supabase(), base = `/a/${academia.slug}`;
  const [treinos, pontos, series] = await Promise.all([
    treinosDo(membro), evolucaoDo(membro),
    sb.from("series_feitas").select("item_id,treino_id,dia,numero,reps,carga").eq("aluno_id", membro).order("dia", { ascending: false }).limit(300),
  ]);
  const feitas = certo(series) as { item_id: string; treino_id: string; dia: string; numero: number; reps: number | null; carga: number | null }[];
  if (!treinos.length) return (
    <>
      <div className="abre"><h1>Oi, {primeiro(nome)}</h1><p className="suave">Seu professor ainda não montou o seu treino.</p></div>
      <div className="vazio"><Foto id="agachamento" tam={220} /><p>Enquanto isso, veja em 4D como usar cada aparelho.</p><Link className="botao" href={`${base}/exercicios`}>Ver exercícios</Link></div>
    </>
  );
  // Sugere o treino já começado hoje; se não houver, o que está parado há mais tempo.
  const ultimo = new Map<string, string>();
  for (const f of feitas) if (f.treino_id && !ultimo.has(f.treino_id)) ultimo.set(f.treino_id, f.dia);
  const dia = hoje();
  const treino = treinos.find((t) => t.id === escolhido) ?? treinos.find((t) => ultimo.get(t.id) === dia)
    ?? [...treinos].sort((a, b) => (ultimo.get(a.id) ?? "").localeCompare(ultimo.get(b.id) ?? ""))[0];
  const cargas: Record<string, number> = {};
  for (const p of pontos) if (p.carga !== null) cargas[p.exercicio] = Number(p.carga);
  const deHoje: Feita[] = feitas.filter((f) => f.dia === dia && f.item_id).map((f) => ({ item: f.item_id, numero: f.numero, reps: f.reps, carga: f.carga === null ? null : Number(f.carga) }));
  const quando = ultimo.get(treino.id), dias = quando ? diasDesde(quando) : null;
  return (
    <>
      {treinos.length > 1 && (
        <nav className="abas" aria-label="Seus treinos">
          {treinos.map((t) => <Link key={t.id} href={`${base}?t=${t.id}`} aria-current={t.id === treino.id ? "true" : undefined}>{t.nome}</Link>)}
        </nav>
      )}
      <div className="abre">
        <h1>{treino.nome}</h1>
        <p className="suave">Montado por {treino.montado_por}. {dias === null ? "Primeira vez neste treino." : dias === 0 ? "Você já começou hoje." : `Última vez há ${dias} ${dias === 1 ? "dia" : "dias"}.`}</p>
      </div>
      <Execucao key={`${treino.id}-${dia}`} slug={academia.slug} treino={treino.id} feitas={deHoje} cargas={cargas}
        itens={treino.itens.map((i) => ({ ...i, carga: i.carga === null ? null : Number(i.carga), nome: EXERCICIOS.find((e) => e.id === i.exercicio)?.nome ?? i.exercicio }))} />
    </>
  );
}
