import type { Metadata } from "next";
import { acesso, evolucaoDo } from "@/lib/dados";
import { Moldura } from "@/app/moldura";
import { Evolucao } from "../evolucao";

export const metadata: Metadata = { title: "Evolução" };
export default async function MinhaEvolucao({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno");
  return <Moldura academia={academia} papel={papel}><h1>Evolução</h1><Evolucao pontos={await evolucaoDo(membro)} /></Moldura>;
}
