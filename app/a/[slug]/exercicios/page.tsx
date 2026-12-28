import type { Metadata } from "next";
import Link from "next/link";
import { acesso, preferenciasDo } from "@/lib/dados";
import { EXERCICIOS, GRUPOS } from "@/lib/exercicios";
import { capaDoGrupo } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { Catalogo } from "./catalogo";

export const metadata: Metadata = { title: "Exercícios" };
export default async function Exercicios({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ grupo?: string | string[] }> }) {
  const { academia, papel, membro } = await acesso((await params).slug), base = `/a/${academia.slug}/exercicios`, { grupo } = await searchParams;
  const favoritos = papel === "aluno" ? (await preferenciasDo(membro)).favoritos : null;
  return (
    <Moldura academia={academia} papel={papel} largo>
      <div className="abre-lado"><h1>Exercícios em 4D</h1>{papel !== "aluno" && <Link className="botao simples" href={`${base}/qr`}>Imprimir QR Codes</Link>}</div>
      <Catalogo key={String(grupo)} slug={academia.slug} base={base} favoritos={favoritos} inicial={GRUPOS.find((g) => g === grupo) ?? ""} grupos={GRUPOS.map((nome) => ({ nome, capa: capaDoGrupo(nome), quantos: EXERCICIOS.filter((e) => e.grupo === nome).length }))}
        lista={EXERCICIOS.map(({ id, grupo, nome, aparelho, trabalha }) => ({ id, grupo, nome, aparelho, trabalha }))} />
    </Moldura>
  );
}
