"use client";
import { useState, useTransition } from "react";
import { limpa, numero, plural } from "@/lib/formato";
import { Foto } from "@/app/foto";
import { Icone } from "@/app/icones";
import type { Retorno } from "@/app/pecas";
import type { ItemEditado } from "../../../acoes";

type Opcao = { id: string; nome: string; grupo: string; trabalha: string; series: number; reps: string; descanso: number };
type Parte = { id: string | null; exercicio: string; series: number | string; reps: string; carga: string; descanso: number | string; nota: string };

export function Montador({ salvar, meu, nome: nome0, itens: itens0, catalogo, grupos }: { salvar: (nome: string, itens: ItemEditado[]) => Promise<Retorno>; meu?: boolean; nome: string; itens: Parte[]; catalogo: Opcao[]; grupos: string[] }) {
  const [nome, setNome] = useState(nome0), [itens, setItens] = useState(() => itens0.map((i, chave) => ({ ...i, chave }))), [proxima, setProxima] = useState(itens0.length);
  const [busca, setBusca] = useState(""), [grupo, setGrupo] = useState(grupos[0]), [erro, setErro] = useState(""), [salvando, inicia] = useTransition(), [catalogoAberto, setCatalogoAberto] = useState(false);
  const series = itens.reduce((s, i) => s + (Number(i.series) || 0), 0), minutos = Math.round(itens.reduce((s, i) => s + (Number(i.series) || 0) * (45 + (Number(i.descanso) || 0)), 0) / 300) * 5;
  const muda = (n: number, m: Partial<Parte>) => setItens((l) => l.map((x, k) => (k === n ? { ...x, ...m } : x)));
  const move = (n: number, d: number) => setItens((l) => { const c = [...l]; [c[n], c[n + d]] = [c[n + d], c[n]]; return c; });
  const palavras = limpa(busca).split(/\s+/).filter(Boolean);
  const achados = catalogo.filter((e) => (palavras.length ? palavras.every((p) => limpa(`${e.nome} ${e.trabalha} ${e.grupo}`).includes(p)) : e.grupo === grupo));
  const salva = () => {
    const prontos = itens.map((i) => ({ id: i.id, exercicio: i.exercicio, series: Number(i.series), reps: i.reps.trim(), carga: numero(i.carga), descanso: Number(i.descanso || 0), nota: i.nota }));
    const ruim = prontos.find((i) => !Number.isInteger(i.series) || i.series < 1 || i.series > 10 || !i.reps || i.carga === undefined || (i.carga ?? 0) > 999 || !Number.isInteger(i.descanso) || i.descanso < 0 || i.descanso > 600);
    if (ruim) return setErro(`Confira ${catalogo.find((e) => e.id === ruim.exercicio)?.nome}: séries de 1 a 10, repetições preenchidas, carga até 999 kg e descanso até 600 segundos.`);
    setErro("");
    inicia(async () => { const r = await salvar(nome, prontos.map((i) => ({ ...i, carga: i.carga ?? null }))); if (r?.erro) setErro(r.erro); });
  };
  return (
    <div className="colunas monta">
      <section className="montagem">
        <label className="campo">Nome do treino<input value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} /></label>
        {itens.length ? <ol className="partes">{itens.map((i, n) => {
          const e = catalogo.find((x) => x.id === i.exercicio)!;
          return (
            <li key={i.chave}>
              <div className="parte-topo"><Foto id={i.exercicio} tam={56} /><strong>{e.nome}</strong>
                <button type="button" className="mini" disabled={!n} aria-label={`Subir ${e.nome}`} onClick={() => move(n, -1)}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 12l6-6 6 6" /></svg></button>
                <button type="button" className="mini" disabled={n === itens.length - 1} aria-label={`Descer ${e.nome}`} onClick={() => move(n, 1)}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8l6 6 6-6" /></svg></button>
                <button type="button" className="mini" aria-label={`Tirar ${e.nome}`} onClick={() => setItens((l) => l.filter((_, k) => k !== n))}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg></button>
              </div>
              <div className="doses">
                <label className="campo">Séries<input inputMode="numeric" value={i.series} onChange={(v) => muda(n, { series: v.target.value })} /></label>
                <label className="campo">Reps<input value={i.reps} maxLength={12} onChange={(v) => muda(n, { reps: v.target.value })} /></label>
                <label className="campo">Carga kg<input inputMode="decimal" value={i.carga} onChange={(v) => muda(n, { carga: v.target.value })} /></label>
                <label className="campo">Pausa s<input inputMode="numeric" value={i.descanso} onChange={(v) => muda(n, { descanso: v.target.value })} /></label>
              </div>
              <label className="campo">{meu ? "Anotação" : "Recado para o aluno"}<input value={i.nota} maxLength={160} onChange={(v) => muda(n, { nota: v.target.value })} /></label>
            </li>
          );
        })}</ol> : <p className="suave">Escolha os exercícios. As séries já vêm preenchidas com um exemplo para você ajustar.</p>}
        <button type="button" className="botao simples so-celular" onClick={() => setCatalogoAberto(true)}><Icone nome="mais" tam={20} />Incluir exercício</button>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="salva"><p>{plural(itens.length, "exercício", "exercícios")}<small>{itens.length ? `${plural(series, "série", "séries")}, cerca de ${Math.max(5, minutos)} min` : "Nada escolhido ainda"}</small></p>
          <button type="button" className="botao" disabled={salvando} onClick={salva}>{salvando ? "Salvando" : "Salvar treino"}</button></div>
      </section>
      <section className={`catalogo ${catalogoAberto ? "aberto" : ""}`} onKeyDown={(e) => { if (e.key === "Escape") setCatalogoAberto(false); }}>
        <div className="titulo"><h2>Exercícios</h2><button type="button" className="botao so-celular" onClick={() => setCatalogoAberto(false)}>Pronto, {itens.length} no treino</button></div>
        <div className="filtros ficha"><label className="campo">Buscar por nome ou músculo<input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} /></label>
        {!palavras.length && <div className="fila grupos" role="group" aria-label="Grupo muscular">{grupos.map((g) => <button key={g} type="button" aria-pressed={g === grupo} onClick={() => setGrupo(g)}>{g}</button>)}</div>}</div>
        <ul className="lista escolhas">{achados.map((e) => (
          <li key={e.id}><button type="button" className="linha" onClick={() => { setItens((l) => [...l, { id: null, exercicio: e.id, series: e.series, reps: e.reps, carga: "", descanso: e.descanso, nota: "", chave: proxima }]); setProxima((k) => k + 1); }}>
            <Foto id={e.id} tam={64} /><span>{e.nome}<small className="suave">{e.trabalha}</small></span><b>{itens.some((i) => i.exercicio === e.id) ? "No treino" : "Incluir"}</b></button></li>
        ))}</ul>
        <p role="status" className="suave">{achados.length ? "" : "Nenhum exercício encontrado."}</p>
      </section>
    </div>
  );
}
