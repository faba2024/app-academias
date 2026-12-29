"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { corDoRelogio, esquecerAvisos } from "@/lib/celular";

/** Ajustes do app da loja a cada tela: cor do relógio e avisos de quem saiu da conta. */
export function Nativo() {
  const caminho = usePathname();
  useEffect(() => {
    const tela = document.querySelector(".faixa") ?? document.querySelector(".tela"), [r, g, b] = (tela ? getComputedStyle(tela).backgroundColor : "").match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
    void corDoRelogio(Boolean(tela?.classList.contains("porta")) || (r * 299 + g * 587 + b * 114) / 1000 < 140);
    if (caminho === "/entrar") void esquecerAvisos();
  }, [caminho]);
  return null;
}
