"use client";
import { useState, useTransition } from "react";
import { mudarMeta } from "../acoes";

export function Meta({ atual }: { atual: number }) {
  const [meta, setMeta] = useState(atual), [erro, setErro] = useState(""), [salvando, comeca] = useTransition();
  return (
    <>
      <div className="segmentos" role="group" aria-label="Treinos por semana">{[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <button key={n} type="button" aria-pressed={n === meta} disabled={salvando} onClick={() => { const antes = meta; setMeta(n); setErro(""); comeca(async () => { const r = await mudarMeta(n).catch(() => null); if (!r?.ok) { setMeta(antes); setErro("A meta não foi salva. Tente de novo."); } }); }}>{n}</button>
      ))}</div>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </>
  );
}
