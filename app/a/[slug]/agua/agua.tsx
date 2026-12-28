"use client";
import { useOptimistic, useState, useTransition } from "react";
import { Icone } from "@/app/icones";
import { beber, mudarMetaAgua } from "../acoes-aluno";

const litros = (ml: number) => `${(ml / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} L`;
export function Agua({ slug, ml, meta, inteira }: { slug: string; ml: number; meta: number; inteira?: boolean }) {
  const [agora, soma] = useOptimistic(ml, (a, n: number) => Math.min(10000, Math.max(0, a + n))), [erro, setErro] = useState(""), [, comeca] = useTransition(), [ultimo, setUltimo] = useState(0);
  const toma = (n: number) => comeca(async () => { setErro(""); soma(n); const r = await beber(slug, n).catch(() => null); if (r?.ok) setUltimo(n > 0 ? n : 0); else setErro("Não foi salvo. Confira a internet e toque de novo."); });
  return (
    <div className="agua">
      <p className="agua-topo" role="status"><Icone nome="gota" /><b className="valor">{litros(agora)}</b><span className="suave">{agora >= meta ? "Meta do dia batida" : `de ${litros(meta)}`}</span></p>
      <i className="agua-barra" style={{ ["--p" as string]: `${Math.min(100, (agora / meta) * 100)}%` }} />
      <div className="fila grupos">{[200, 300, 500].map((n) => <button key={n} type="button" aria-label={`Bebi ${n} ml`} onClick={() => toma(n)}>+{n} ml</button>)}
        {inteira && ultimo > 0 && <button type="button" onClick={() => toma(-ultimo)}>Desfazer</button>}</div>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </div>
  );
}
export function MetaAgua({ slug, atual }: { slug: string; atual: number }) {
  const [meta, setMeta] = useState(atual), [erro, setErro] = useState(""), [salvando, comeca] = useTransition();
  return (
    <>
      <div className="fila grupos" role="group" aria-label="Meta de água por dia">{[1500, 2000, 2500, 3000, 3500].map((n) => <button key={n} type="button" aria-pressed={n === meta} disabled={salvando}
        onClick={() => { const antes = meta; setMeta(n); setErro(""); comeca(async () => { const r = await mudarMetaAgua(slug, n).catch(() => null); if (!r?.ok) { setMeta(antes); setErro("A meta não foi salva. Tente de novo."); } }); }}>{litros(n)}</button>)}</div>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </>
  );
}
