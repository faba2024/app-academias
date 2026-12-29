"use client";
import { useState } from "react";

/** Uma barra por período. Toque em uma para ver o valor dela. */
export function Barras({ dados }: { dados: { rotulo: string; quando: string; valor: number; texto: string }[] }) {
  const [em, setEm] = useState(dados.length - 1), max = Math.max(1, ...dados.map((d) => d.valor));
  return (
    <div className="barras">
      <p aria-live="polite"><b className="valor">{dados[em].texto}</b> <span className="suave">{dados[em].quando}</span></p>
      <ol style={{ gridTemplateColumns: `repeat(${dados.length}, 1fr)` }}>{dados.map((d, i) => <li key={d.rotulo}><button type="button" aria-pressed={i === em} aria-label={`${d.texto} ${d.quando}`} onClick={() => setEm(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setEm(i)}><i style={{ height: `${Math.max(2, (d.valor / max) * 100)}%` }} /></button><small className="suave">{d.rotulo}</small></li>)}</ol>
    </div>
  );
}
