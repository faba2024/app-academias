"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Item } from "@/lib/dados";
import { numero, plural } from "@/lib/formato";
import { Foto } from "@/app/foto";
import { ChamarProfessor } from "@/app/chamados";
import { marcarSerie } from "./acoes";

export type Feita = { item: string; numero: number; reps: number | null; carga: number | null };
type Linha = { reps: string; carga: string; feita: boolean };
const mostra = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n).replace(".", ","));

export function Execucao({ slug, treino, itens, feitas, cargas }: { slug: string; treino: string; itens: (Item & { nome: string })[]; feitas: Feita[]; cargas: Record<string, number> }) {
  const [linhas, setLinhas] = useState<Record<string, Linha[]>>(() => Object.fromEntries(itens.map((i) => [i.id, Array.from({ length: i.series }, (_, n) => {
    const f = feitas.find((x) => x.item === i.id && x.numero === n + 1);
    return f ? { reps: mostra(f.reps), carga: mostra(f.carga), feita: true } : { reps: i.reps.match(/^\d+/)?.[0] ?? "", carga: mostra(cargas[i.exercicio] ?? i.carga), feita: false };
  })])));
  const completo = (id: string) => linhas[id].every((l) => l.feita);
  const [atual, setAtual] = useState(() => (itens.find((i) => !completo(i.id)) ?? itens[0]).id);
  const [erro, setErro] = useState(""), [fim, setFim] = useState(0), [resta, setResta] = useState(0);
  const topo = useRef<HTMLElement>(null), filas = useRef(new Map<string, Promise<unknown>>());

  useEffect(() => {
    if (!fim) return;
    const conta = () => { const s = Math.ceil((fim - Date.now()) / 1000); setResta(Math.max(0, s)); if (s <= 0) { setFim(0); navigator.vibrate?.([200, 100, 200]); } };
    conta();
    const t = setInterval(conta, 250);
    return () => clearInterval(t);
  }, [fim]);

  const total = itens.reduce((s, i) => s + i.series, 0), prontas = Object.values(linhas).flat().filter((l) => l.feita).length;
  const troca = (id: string, n: number, m: Partial<Linha>) => setLinhas((l) => ({ ...l, [id]: l[id].map((x, k) => (k === n ? { ...x, ...m } : x)) }));

  function grava(i: Item, n: number, l: Linha, desfaz: Partial<Linha>) {
    const reps = numero(l.reps), carga = numero(l.carga);
    if (reps === undefined || carga === undefined || (reps ?? 0) > 999 || (carga ?? 0) > 999 || !Number.isInteger(reps ?? 0)) { troca(i.id, n, desfaz); setErro("Confira os números desta série."); return false; }
    setErro("");
    // Um pedido por vez em cada série, na ordem dos toques.
    const chave = `${i.id}:${n}`;
    const p = (filas.current.get(chave) ?? Promise.resolve()).then(() => marcarSerie(slug, { item: i.id, treino, exercicio: i.exercicio, numero: n + 1, reps, carga, feita: l.feita }))
      .then((r) => { if (r?.erro) throw new Error(r.erro); })
      .catch(() => { troca(i.id, n, desfaz); setErro(`A série ${n + 1} não foi salva. Confira a internet e marque de novo.`); });
    filas.current.set(chave, p);
    return true;
  }
  function marca(i: Item, n: number) {
    const l = linhas[i.id][n], nova = { ...l, feita: !l.feita };
    troca(i.id, n, { feita: nova.feita });
    if (!grava(i, n, nova, { feita: l.feita })) return;
    // A carga usada passa para as próximas séries ainda não feitas.
    if (nova.feita) setLinhas((t) => ({ ...t, [i.id]: t[i.id].map((x, k) => (k > n && !x.feita ? { ...x, carga: l.carga } : x)) }));
    const acabou = prontas + 1 === total;
    setFim(nova.feita && i.descanso && !acabou ? Date.now() + i.descanso * 1000 : 0);
  }
  const abre = (id: string) => { setAtual(id); requestAnimationFrame(() => topo.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })); };

  const i = itens.find((x) => x.id === atual) ?? itens[0], posicao = itens.indexOf(i);
  const proximo = [...itens.slice(posicao + 1), ...itens.slice(0, posicao)].find((x) => !completo(x.id));
  return (
    <>
      <div className="progresso">
        <p><span>Séries feitas</span><span>{prontas} de {total}</span></p>
        <progress value={prontas} max={total} aria-label="Séries feitas" />
      </div>
      {prontas === total && <section className="bloco" role="status"><h2>Treino concluído</h2><p>{plural(total, "série salva", "séries salvas")}. Veja suas cargas em Evolução.</p></section>}

      <section className="agora" ref={topo} aria-label="Exercício atual">
        <div className="agora-topo">
          <Foto id={i.exercicio} tam={128} />
          <div>
            <h2>{i.nome}</h2>
            <p className="suave">{plural(i.series, "série", "séries")} de {i.reps}. Descanso {i.descanso} s</p>
            <Link className="ver" href={`/a/${slug}/exercicios/${i.exercicio}`}>Ver em 4D</Link>
          </div>
        </div>
        {i.nota && <p className="recado">{i.nota}</p>}
        <ol className="series">
          {linhas[i.id].map((l, n) => (
            <li key={n} className={l.feita ? "feita" : undefined}>
              <span>Série {n + 1}</span>
              <label><input inputMode="numeric" value={l.reps} aria-label={`Repetições da série ${n + 1}`} onChange={(e) => troca(i.id, n, { reps: e.target.value })} onBlur={() => l.feita && grava(i, n, l, {})} />reps</label>
              <label><input inputMode="decimal" value={l.carga} aria-label={`Carga da série ${n + 1} em quilos`} onChange={(e) => troca(i.id, n, { carga: e.target.value })} onBlur={() => l.feita && grava(i, n, l, {})} />kg</label>
              <button type="button" aria-pressed={l.feita} aria-label={`Série ${n + 1} feita`} onClick={() => marca(i, n)}>
                <svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.4 3.4L13 5" /></svg>
              </button>
            </li>
          ))}
        </ol>
        {erro && <p className="erro" role="alert">{erro}</p>}
        {completo(i.id) && proximo && <button type="button" className="botao" onClick={() => abre(proximo.id)}>Próximo: {proximo.nome}</button>}
      </section>

      <section>
        <h2>Todo o treino</h2>
        <ul className="lista">
          {itens.map((x) => (
            <li key={x.id}>
              <button type="button" className="linha" aria-current={x.id === i.id ? "true" : undefined} onClick={() => abre(x.id)}>
                <Foto id={x.exercicio} tam={52} />
                <span>{x.nome}<small className="suave">{x.series} × {x.reps}</small></span>
                <b>{completo(x.id) ? "Feito" : `${linhas[x.id].filter((l) => l.feita).length} de ${x.series}`}</b>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <ChamarProfessor slug={slug} exercicio={i.exercicio} />
      {fim > 0 && (
        <div className="descanso" role="timer">
          <span>Descanso</span><b>{Math.floor(resta / 60)}:{String(resta % 60).padStart(2, "0")}</b>
          <button type="button" className="botao inverso" onClick={() => setFim(0)}>Pular</button>
        </div>
      )}
    </>
  );
}
