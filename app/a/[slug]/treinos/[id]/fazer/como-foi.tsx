"use client";
import { useState, useTransition } from "react";
import { ESFORCO } from "@/lib/programas-nomes";
import { avaliarTreino } from "../../../acoes-aluno";

/** Avaliação rápida no fim do treino. O professor lê para ajustar. */
export function ComoFoi({ slug, treino, antes }: { slug: string; treino: string; antes: { esforco: number; comentario: string } | null }) {
  const [nota, setNota] = useState(antes?.esforco ?? 0), [texto, setTexto] = useState(antes?.comentario ?? ""), [aviso, setAviso] = useState(""), [erro, setErro] = useState(""), [enviando, comeca] = useTransition();
  return (
    <section className="painel ficha"><h2>Como foi o treino?</h2>
      <div className="fila grupos" role="group" aria-label="Esforço">{ESFORCO.map((e, n) => <button key={e} type="button" aria-pressed={nota === n + 1} onClick={() => { setNota(n + 1); setAviso(""); }}>{e}</button>)}</div>
      {nota > 0 && <><label className="campo">Quer contar algo ao professor? (opcional)<input value={texto} maxLength={200} onChange={(e) => { setTexto(e.target.value); setAviso(""); }} /></label>
        <button type="button" className="botao simples" disabled={enviando} onClick={() => comeca(async () => { setErro(""); const r = await avaliarTreino(slug, treino, nota, texto).catch(() => null); if (r?.ok) setAviso("Enviado. O professor vê na sua ficha."); else setErro("Não foi enviado. Confira a internet e tente de novo."); })}>{enviando ? "Aguarde" : "Enviar ao professor"}</button></>}
      {aviso && <p role="status" className="certo">{aviso}</p>}{erro && <p className="erro" role="alert">{erro}</p>}
    </section>
  );
}
