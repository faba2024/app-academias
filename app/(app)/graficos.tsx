"use client";
import { useState } from "react";
import { Linha } from "./linha";

export function Graficos({ medidas }: { medidas: { nome: string; un: string; pontos: { dia: string; carga: number }[] }[] }) {
  const [em, setEm] = useState(0), m = medidas[em];
  if (!m) return null;
  return (
    <section><h2>Gráfico</h2>
      <label className="campo">Medida<select value={em} onChange={(e) => setEm(Number(e.target.value))}>{medidas.map((x, i) => <option key={x.nome} value={i}>{x.nome}</option>)}</select></label>
      <Linha key={m.nome} nome={m.nome} un={m.un} pontos={m.pontos} />
    </section>
  );
}
