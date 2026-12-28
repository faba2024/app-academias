"use client";
import Link from "next/link";
import { useState } from "react";
import { limpa, plural } from "@/lib/formato";
import { Capa, Foto } from "@/app/foto";
import type { Exercicio } from "@/lib/exercicios";
import { Favorito } from "./favorito";

type Item = Pick<Exercicio, "id" | "grupo" | "nome" | "aparelho" | "trabalha">;
type Props = { slug: string; base: string; lista: Item[]; grupos: { nome: string; capa: string; quantos: number }[]; favoritos: string[] | null; inicial: string };
const FAVORITOS = "Favoritos";

export function Catalogo({ slug, lista, grupos, base, favoritos, inicial }: Props) {
  const [busca, setBusca] = useState(""), [grupo, setGrupo] = useState(inicial);
  const palavras = limpa(busca).split(/\s+/).filter(Boolean);
  const achados = lista.filter((e) => (!grupo || (grupo === FAVORITOS ? favoritos?.includes(e.id) : e.grupo === grupo))
    && palavras.every((p) => limpa(`${e.nome} ${e.aparelho} ${e.trabalha} ${e.grupo}`).includes(p)));
  const abertura = !grupo && !palavras.length;
  return (
    <>
      <div className="filtros">
        <label className="campo">Buscar por nome, aparelho ou músculo
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <div className="fila grupos" role="group" aria-label="Grupo muscular">
          {["", ...(favoritos ? [FAVORITOS] : []), ...grupos.map((g) => g.nome)].map((g) => <button key={g} type="button" aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{g || "Todos"}</button>)}
        </div>
      </div>
      {abertura && <ul className="musculos">{grupos.map((g) => (
        <li key={g.nome}><button type="button" onClick={() => { setGrupo(g.nome); scrollTo({ top: 0 }); }}><Capa nome={g.capa} classe="media" ja><h2>{g.nome}</h2><p>{plural(g.quantos, "exercício", "exercícios")}</p></Capa></button></li>
      ))}</ul>}
      {(abertura ? [] : grupos).filter((g) => achados.some((e) => e.grupo === g.nome)).map((g) => (
        <section key={g.nome}>
          <h2>{g.nome}</h2>
          <ul className="vitrine">
            {achados.filter((e) => e.grupo === g.nome).map((e) => (
              <li key={e.id}><Link href={`${base}/${e.id}`} prefetch={false}><Foto id={e.id} tam={300} /><span>{e.nome}<small className="suave">{e.trabalha}</small></span></Link>
                {favoritos && <Favorito slug={slug} id={e.id} nome={e.nome} sim={favoritos.includes(e.id)} />}</li>
            ))}
          </ul>
        </section>
      ))}
      <p role="status" className="suave">{achados.length ? "" : grupo === FAVORITOS && !palavras.length ? "Toque no coração de um exercício para guardar aqui." : "Nenhum exercício encontrado. Tente outra palavra ou escolha Todos."}</p>
    </>
  );
}
