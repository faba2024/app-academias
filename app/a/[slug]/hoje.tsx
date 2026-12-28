import Link from "next/link";
import type { ReactNode } from "react";
import { movimentoDa, type Membro } from "@/lib/dados";
import { diaMes, hoje, plural } from "@/lib/formato";
import { segunda, soma } from "@/lib/treinos";
import { Capa, Iniciais } from "@/app/foto";
import { Barras } from "./evolucao/barras";

type Movimento = Awaited<ReturnType<typeof movimentoDa>>;
const CAPAS = ["entrada", "costas", "peito", "pernas", "ombros", "bracos", "gluteos"];
/** Quem marcou série nos últimos 30 minutos e ainda não terminou o treino. */
export const agora = (m: Movimento) => m.presentes.filter((p) => Date.now() - Date.parse(p.ultima) < 18e5 && Number(p.feitas) < Number(p.total ?? 0));

export function Hoje({ movimento, children }: { movimento: Movimento; children: ReactNode }) {
  const dia = hoje(), n = new Set(movimento.presentes.map((p) => p.aluno_id)).size, antes = Number(movimento.dias.find((d) => d.dia === soma(dia, -7))?.alunos ?? 0);
  const data = new Date(`${dia}T12:00:00Z`), semana = data.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" });
  return (
    <Capa nome={CAPAS[data.getUTCDay()]} classe="cartaz alto" ja>
      <p className="capa-olho maiuscula">{semana}, {data.toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" })}</p>
      <h2>{n ? `${plural(n, "aluno treinou", "alunos treinaram")} hoje` : "Ninguém treinou ainda hoje"}</h2>
      {antes > 0 && <p>Na semana passada, neste dia, {antes === 1 ? "foi 1" : `foram ${antes}`}.</p>}
      <div className="fila">{children}</div>
    </Capa>
  );
}

export function TreinandoAgora({ movimento, membros, base }: { movimento: Movimento; membros: Membro[]; base: string }) {
  const lista = agora(movimento), nomes = new Map(membros.map((m) => [m.id, m.nome]));
  if (!lista.length) return null;
  return (
    <section>
      <h2>Treinando agora</h2>
      <ul className="lista gente">{lista.map((p) => {
        const nome = nomes.get(p.aluno_id) ?? "Aluno", min = Math.max(0, Math.floor((Date.now() - Date.parse(p.ultima)) / 6e4));
        return <li key={p.aluno_id + p.treino}><Link href={`${base}/alunos/${p.aluno_id}`}><Iniciais nome={nome} /><span>{nome}<small className="suave">{p.treino ?? "Treino"}, última série {min ? `há ${min} min` : "agora"}</small></span><b>{Number(p.feitas)} de {Number(p.total)}</b></Link></li>;
      })}</ul>
    </section>
  );
}

export function MovimentoSemanas({ movimento }: { movimento: Movimento }) {
  const atual = segunda(hoje());
  const dados = Array.from({ length: 8 }, (_, i) => soma(atual, (i - 7) * 7)).map((s) => {
    const valor = movimento.dias.filter((d) => d.dia >= s && d.dia <= soma(s, 6)).reduce((t, d) => t + Number(d.alunos), 0);
    return { rotulo: diaMes(s), quando: s === atual ? "nesta semana" : `na semana de ${diaMes(s)}`, valor, texto: plural(valor, "treino", "treinos") };
  });
  return <section className="painel"><h2>Movimento</h2><Barras dados={dados} /></section>;
}
