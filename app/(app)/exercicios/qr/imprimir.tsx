"use client";
import { useState } from "react";

type Cartao = { id: string; nome: string; aparelho: string; svg: string };
export function Imprimir({ lista, academia }: { lista: Cartao[]; academia: string }) {
  const [fora, setFora] = useState(new Set<string>()), quantos = lista.length - fora.size;
  return (
    <>
      <div className="fila some-no-papel">
        <button type="button" className="botao" disabled={!quantos} onClick={() => print()}>Imprimir {quantos}</button>
        <button type="button" className="botao simples" onClick={() => setFora(new Set(quantos ? lista.map((e) => e.id) : []))}>{quantos ? "Desmarcar todos" : "Marcar todos"}</button>
      </div>
      <ul className="cartoes">{lista.map((e) => (
        <li key={e.id} className={fora.has(e.id) ? "fora" : undefined}>
          <label><input type="checkbox" checked={!fora.has(e.id)} onChange={() => setFora((f) => { const n = new Set(f); if (!n.delete(e.id)) n.add(e.id); return n; })} /><strong>{e.nome}</strong></label>
          {/* SVG feito no servidor pela biblioteca, só com o endereço do exercício. */}
          <div className="qr" dangerouslySetInnerHTML={{ __html: e.svg }} />
          <p>Aponte a câmera e veja como usar</p><small>{academia}</small>
        </li>
      ))}</ul>
    </>
  );
}
