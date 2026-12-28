"use client";
import { useState } from "react";

/** Quilos por semana. Toque em uma barra para ver o valor dela. */
export function Barras({ dados }: { dados: { rotulo: string; valor: number; texto: string }[] }) {
  const [em, setEm] = useState(dados.length - 1), max = Math.max(1, ...dados.map((d) => d.valor));
  return (
    <div className="barras">
      <p aria-live="polite"><b className="valor">{dados[em].texto}</b> <span className="suave">{em === dados.length - 1 ? "nesta semana" : `na semana de ${dados[em].rotulo}`}</span></p>
      <ol>{dados.map((d, i) => <li key={d.rotulo}><button type="button" aria-pressed={i === em} aria-label={`Semana de ${d.rotulo}: ${d.texto}`} onClick={() => setEm(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setEm(i)}><i style={{ height: `${Math.max(2, (d.valor / max) * 100)}%` }} /></button><small className="suave">{d.rotulo}</small></li>)}</ol>
    </div>
  );
}
