"use client";
import { useEffect, useState } from "react";
import { vibrar } from "@/lib/celular";
import { maxima } from "@/lib/unidade";
import { numero, quilos } from "@/lib/formato";

export function Cronometro() {
  const [total, setTotal] = useState(60), [resta, setResta] = useState(60e3), [fim, setFim] = useState(0);
  useEffect(() => {
    if (!fim) return;
    const t = setInterval(() => { const r = Math.max(0, fim - Date.now()); setResta(r); if (!r) { setFim(0); vibrar([200, 100, 200]); } }, 100);
    return () => clearInterval(t);
  }, [fim]);
  const s = Math.ceil(resta / 1000), liga = (ms: number) => { setResta(ms); setFim(Date.now() + ms); };
  return (
    <section><h2>Cronômetro</h2>
      <div className="mostrador" role="timer"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" /><circle cx="32" cy="32" r="29" pathLength={1} style={{ strokeDashoffset: 1 - resta / (total * 1000) }} /></svg><b className="valor">{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</b></div>
      <div className="fila grupos" role="group" aria-label="Tempo">{[30, 45, 60, 90, 120, 180].map((n) => <button key={n} type="button" aria-pressed={n === total} onClick={() => { setTotal(n); setFim(0); setResta(n * 1000); }}>{n < 60 ? `${n} s` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`}</button>)}</div>
      <div className="fila"><button type="button" className="botao" onClick={() => (fim ? (setResta(Math.max(0, fim - Date.now())), setFim(0)) : liga(resta || total * 1000))}>{fim ? "Pausar" : "Começar"}</button><button type="button" className="botao simples" onClick={() => { setFim(0); setResta(total * 1000); }}>Zerar</button></div>
    </section>
  );
}

const DISCOS = [25, 20, 15, 10, 5, 2.5, 1.25];
export function Anilhas() {
  const [peso, setPeso] = useState("60"), [barra, setBarra] = useState(20), n = numero(peso);
  let falta = n ? (n - barra) / 2 : 0;
  const lado: number[] = [];
  for (const d of DISCOS) while (falta >= d - 1e-6 && lado.length < 12) { lado.push(d); falta -= d; }
  const montado = barra + 2 * lado.reduce((a, b) => a + b, 0);
  return (
    <section id="anilhas"><h2>Montar a barra</h2>
      <p className="suave">Diga o peso total e veja o que pôr de cada lado.</p>
      <label className="campo">Peso total em kg<input inputMode="decimal" value={peso} onChange={(e) => setPeso(e.target.value)} /></label>
      <div className="fila grupos" role="group" aria-label="Peso da barra">{[20, 15, 10, 8].map((b) => <button key={b} type="button" aria-pressed={b === barra} onClick={() => setBarra(b)}>Barra {b} kg</button>)}</div>
      <div className="barra" aria-hidden="true"><i />{lado.map((d, k) => <b key={k} style={{ height: 44 + Math.sqrt(d) * 16, width: 24 + d * 0.5 }}>{String(d).replace(".", ",")}</b>)}<i className="ponta" /></div>
      <p role="status"><strong>{n === undefined || n === null ? "Digite o peso em números." : n < barra ? "O peso é menor que a barra." : !lado.length ? "Só a barra." : `De cada lado: ${lado.map(quilos).join(" + ")}`}</strong>{n && n > barra && Math.abs(montado - n) > 0.01 ? ` Com essas anilhas chega a ${quilos(montado)}.` : ""}</p>
    </section>
  );
}

const SERIES = [["20 s forte, 10 s leve", 20, 10], ["30 s forte, 30 s leve", 30, 30], ["40 s forte, 20 s leve", 40, 20]] as const;
/** Forte e leve alternados, com aviso na tela e vibração a cada troca. */
export function Intervalado() {
  const [qual, setQual] = useState(1), [voltas, setVoltas] = useState(8), [inicio, setInicio] = useState(0), [agora, setAgora] = useState(0);
  const [, forte, leve] = SERIES[qual], passou = inicio ? Math.max(0, Math.floor((agora - inicio) / 1000)) : 0, volta = Math.floor(passou / (forte + leve)), acabou = inicio > 0 && volta >= voltas;
  const dentro = passou % (forte + leve), vez = dentro < forte, resta = vez ? forte - dentro : forte + leve - dentro;
  useEffect(() => { if (!inicio || acabou) return; const t = setInterval(() => setAgora(Date.now()), 200); return () => clearInterval(t); }, [inicio, acabou]);
  useEffect(() => { if (inicio) vibrar(acabou ? [300, 100, 300] : vez ? 300 : 120); }, [vez, acabou, inicio]);
  return (
    <section><h2>Treino intervalado</h2>
      <p className="suave">Para esteira, bicicleta ou corda: alterne forte e leve.</p>
      <div className={`painel intervalo ${inicio && !acabou && vez ? "forte" : ""}`}><strong role="status">{acabou ? "Terminou" : !inicio ? "Pronto" : vez ? "Forte" : "Leve"}</strong><b className="valor" role="timer">{acabou ? "0" : inicio ? resta : forte}</b><span>{acabou ? `${voltas} voltas feitas` : `Volta ${Math.min(volta + 1, voltas)} de ${voltas}`}</span></div>
      {(!inicio || acabou) && <><div className="fila grupos" role="group" aria-label="Tempos">{SERIES.map(([n], k) => <button key={n} type="button" aria-pressed={k === qual} onClick={() => { setQual(k); setInicio(0); }}>{n}</button>)}</div>
        <div className="fila grupos" role="group" aria-label="Voltas">{[6, 8, 10, 15].map((v) => <button key={v} type="button" aria-pressed={v === voltas} onClick={() => { setVoltas(v); setInicio(0); }}>{v} voltas</button>)}</div></>}
      <div className="fila"><button type="button" className="botao" onClick={() => { if (inicio && !acabou) setInicio(0); else { const t = Date.now(); setInicio(t); setAgora(t); } }}>{inicio && !acabou ? "Parar" : acabou ? "Fazer de novo" : "Começar"}</button></div>
    </section>
  );
}

export function CargaMaxima() {
  const [carga, setCarga] = useState(""), [reps, setReps] = useState(""), c = numero(carga), r = numero(reps), m = c && r ? maxima(c, r) : null;
  return (
    <section id="maxima"><h2>Carga máxima estimada</h2>
      <p className="suave">Diga o peso e quantas repetições você fez, até 12.</p>
      <div className="lado"><label className="campo">Peso em kg<input inputMode="decimal" value={carga} onChange={(e) => setCarga(e.target.value)} /></label><label className="campo">Repetições<input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} /></label></div>
      <p role="status">{m ? <><strong>Cerca de {quilos(m)}</strong> em uma repetição. Para referência: 80% são {quilos(Math.round(m * 0.8))} e 60% são {quilos(Math.round(m * 0.6))}.</> : c && r ? "A conta só vale de 1 a 12 repetições." : ""}</p>
      <p className="suave nota">É só uma conta. Não tente esse peso sozinho: chame o professor.</p>
    </section>
  );
}
