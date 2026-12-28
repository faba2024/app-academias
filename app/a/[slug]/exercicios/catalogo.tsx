"use client";
import Link from "next/link";
import { useState } from "react";
import type { Exercicio } from "@/lib/exercicios";

type Item = Pick<Exercicio, "id" | "grupo" | "nome" | "aparelho" | "trabalha">;
const limpa = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function Catalogo({ lista, grupos, base }: { lista: Item[]; grupos: string[]; base: string }) {
  const [busca, setBusca] = useState(""), [grupo, setGrupo] = useState("");
  const palavras = limpa(busca).split(/\s+/).filter(Boolean);
  const achados = lista.filter((e) => (!grupo || e.grupo === grupo)
    && palavras.every((p) => limpa(`${e.nome} ${e.aparelho} ${e.trabalha} ${e.grupo}`).includes(p)));
  return (
    <>
      <div className="filtros">
        <label>Buscar por nome, aparelho ou músculo
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <div className="fila" role="group" aria-label="Grupo muscular">
          {["", ...grupos].map((g) => <button key={g} type="button" aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{g || "Todos"}</button>)}
        </div>
      </div>
      {grupos.filter((g) => achados.some((e) => e.grupo === g)).map((g) => (
        <section key={g} className="painel">
          <h2>{g}</h2>
          <ul className="lista">
            {achados.filter((e) => e.grupo === g).map((e) => (
              <li key={e.id}><Link href={`${base}/${e.id}`} prefetch={false}><span>{e.nome}<small className="suave">{e.trabalha}</small></span></Link></li>
            ))}
          </ul>
        </section>
      ))}
      <p role="status" className="suave">{achados.length ? "" : "Nenhum exercício encontrado. Tente outra palavra ou escolha Todos."}</p>
    </>
  );
}
