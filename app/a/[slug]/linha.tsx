"use client";
import { useState } from "react";
import { diaMes, quilos } from "@/lib/formato";

const L = 320, A = 72, M = 8;
export function Linha({ nome, pontos }: { nome: string; pontos: { dia: string; carga: number }[] }) {
  const [em, setEm] = useState<number | null>(null);
  const t = pontos.map((p) => Date.parse(p.dia)), c = pontos.map((p) => p.carga), min = Math.min(...c), max = Math.max(...c);
  const x = (i: number) => M + ((t[i] - t[0]) / (t[t.length - 1] - t[0])) * (L - 2 * M), y = (i: number) => (max === min ? A / 2 : A - M - ((c[i] - min) / (max - min)) * (A - 2 * M));
  const alvo = em ?? pontos.length - 1;
  const acha = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * L;
    setEm(pontos.reduce((m, _, i) => (Math.abs(x(i) - px) < Math.abs(x(m) - px) ? i : m), 0));
  };
  return (
    <div className="grafico">
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label={`Carga de ${nome}: de ${quilos(c[0])} para ${quilos(c[c.length - 1])}`} onPointerMove={acha} onPointerDown={acha} onPointerLeave={() => setEm(null)}>
        {em !== null && <line x1={x(em)} x2={x(em)} y1={0} y2={A} />}
        <polyline points={pontos.map((_, i) => `${x(i)},${y(i)}`).join(" ")} />
        <circle cx={x(alvo)} cy={y(alvo)} r={5} />
      </svg>
      <p className="suave"><span>{em === null ? `${diaMes(pontos[0].dia)}: ${quilos(c[0])}` : " "}</span><span>{diaMes(pontos[alvo].dia)}: {quilos(c[alvo])}</span></p>
      <details><summary>Ver todas as cargas</summary><table><tbody>{[...pontos].reverse().map((p) => <tr key={p.dia}><th scope="row">{diaMes(p.dia)}</th><td>{quilos(p.carga)}</td></tr>)}</tbody></table></details>
    </div>
  );
}
