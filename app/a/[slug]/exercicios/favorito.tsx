"use client";
import { useOptimistic, useTransition } from "react";
import { Icone } from "@/app/icones";
import { favoritar } from "../acoes";

export function Favorito({ slug, id, nome, sim }: { slug: string; id: string; nome: string; sim: boolean }) {
  const [ligado, setLigado] = useOptimistic(sim), [, comeca] = useTransition();
  return (
    <button type="button" className="redondo coracao" aria-pressed={ligado} aria-label={`Favoritar ${nome}`}
      onClick={() => comeca(async () => { setLigado(!ligado); await favoritar(slug, id, !ligado).catch(() => null); })}><Icone nome="coracao" /></button>
  );
}
