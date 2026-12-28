"use client";
import { useEffect, useState } from "react";
import { numero, quilos } from "@/lib/formato";

export function Cronometro() {
  const [total, setTotal] = useState(60), [resta, setResta] = useState(60e3), [fim, setFim] = useState(0);
  useEffect(() => {
    if (!fim) return;
    const t = setInterval(() => { const r = Math.max(0, fim - Date.now()); setResta(r); if (!r) { setFim(0); navigator.vibrate?.([200, 100, 200]); } }, 100);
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
