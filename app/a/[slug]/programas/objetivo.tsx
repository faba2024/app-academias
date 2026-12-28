"use client";
import { useState, useTransition } from "react";
import { NIVEIS, OBJETIVOS } from "@/lib/programas-nomes";
import { salvarObjetivo } from "../acoes-aluno";

export function EscolheObjetivo({ slug, atual }: { slug: string; atual: { objetivo: string; nivel: string } | null }) {
  const [o, setO] = useState(atual?.objetivo ?? ""), [n, setN] = useState(atual?.nivel ?? ""), [erro, setErro] = useState(""), [, comeca] = useTransition();
  const muda = (objetivo: string, nivel: string) => {
    const antes = [o, n]; setO(objetivo); setN(nivel); setErro("");
    if (objetivo && nivel) comeca(async () => { const r = await salvarObjetivo(slug, objetivo, nivel).catch(() => null); if (!r?.ok) { setO(antes[0]); setN(antes[1]); setErro("Não foi salvo. Tente de novo."); } });
  };
  return (
    <div className="ficha">
      <fieldset><legend>Seu objetivo</legend><div className="fila grupos">{Object.entries(OBJETIVOS).map(([id, nome]) => <button key={id} type="button" aria-pressed={id === o} onClick={() => muda(id, n)}>{nome}</button>)}</div></fieldset>
      <fieldset><legend>Sua experiência</legend><div className="fila grupos">{Object.entries(NIVEIS).map(([id, nome]) => <button key={id} type="button" aria-pressed={id === n} onClick={() => muda(o, id)}>{nome}</button>)}</div></fieldset>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </div>
  );
}
