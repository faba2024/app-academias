import type { Metadata } from "next";
import Link from "next/link";
import { acesso } from "@/lib/dados";
import { EXERCICIOS, GRUPOS } from "@/lib/exercicios";
import { Moldura } from "@/app/moldura";
import { Catalogo } from "./catalogo";

export const metadata: Metadata = { title: "Exercícios" };
export default async function Exercicios({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug), base = `/a/${academia.slug}/exercicios`;
  return (
    <Moldura academia={academia} papel={papel} largo>
      <div className="abre-lado"><h1>Exercícios</h1>{papel !== "aluno" && <Link className="botao simples" href={`${base}/qr`}>Imprimir QR Codes</Link>}</div>
      <Catalogo base={base} grupos={GRUPOS} lista={EXERCICIOS.map(({ id, grupo, nome, aparelho, trabalha }) => ({ id, grupo, nome, aparelho, trabalha }))} />
    </Moldura>
  );
}
