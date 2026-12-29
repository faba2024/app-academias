import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eu } from "@/lib/dados";
import { NOME, SLUG } from "@/lib/marca";
import { Moldura } from "../moldura";

export const metadata: Metadata = { title: "Sem acesso" };
export default async function SemAcesso() {
  if ((await eu()).vinculos.some((v) => v.academias.slug === SLUG && v.academias.situacao === "ativa")) redirect("/");
  return <Moldura titulo="Sem acesso"><p>Seu login não está ativo na {NOME} no momento. Fale com a recepção.</p></Moldura>;
}
