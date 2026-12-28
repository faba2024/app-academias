import type { Metadata } from "next";
import { acesso } from "@/lib/dados";
import { Moldura } from "@/app/moldura";
import { Anilhas, CargaMaxima, Cronometro, Intervalado } from "./ferramentas";

export const metadata: Metadata = { title: "Ferramentas" };
export default async function Ferramentas({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug);
  return <Moldura academia={academia} papel={papel} largo><h1>Na academia</h1><div className="colunas"><Cronometro /><Intervalado /><Anilhas /><CargaMaxima /></div></Moldura>;
}
