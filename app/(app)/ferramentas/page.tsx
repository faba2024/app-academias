import type { Metadata } from "next";
import { acesso } from "@/lib/dados";
import { Moldura } from "@/app/moldura";
import { Anilhas, CargaMaxima, Cronometro, Intervalado } from "./ferramentas";

export const metadata: Metadata = { title: "Ferramentas" };
export default async function Ferramentas() {
  const { papel } = await acesso();
  return <Moldura papel={papel} largo titulo="Cronômetro e contas" texto="Para usar na hora do treino."><div className="colunas"><Cronometro /><Intervalado /><Anilhas /><CargaMaxima /></div></Moldura>;
}
