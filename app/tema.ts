import type { CSSProperties } from "react";
import type { Marca } from "@/lib/dados";
import { variaveis } from "@/lib/cores";

const FONTES = {
  barlow: ["Barlow", '"Barlow Condensed"', "46px", "27px", 700],
  nunito: ["Nunito", "Nunito", "36px", "23px", 700],
  archivo: ["Archivo", "Archivo", "36px", "22px", 800],
  rubik: ["Rubik", "Rubik", "35px", "22px", 700],
} as const;
export const NOMES_FONTE = { barlow: "Barlow, estreita e forte", nunito: "Nunito, redonda", archivo: "Archivo, reta e pesada", rubik: "Rubik, quadrada e macia" };

export function tema(m: Omit<Marca, "nome" | "slug" | "logo_url">) {
  const [corpo, titulo, h1, h2, peso] = FONTES[m.fonte];
  return {
    ...variaveis(m), "--corpo": `${corpo}, system-ui, sans-serif`, "--titulo": `${titulo}, ${corpo}, sans-serif`,
    "--h1": h1, "--h2": h2, "--peso": peso, "--cantos": `${m.cantos}px`,
  } as unknown as CSSProperties;
}
