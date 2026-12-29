import type { Metadata } from "next";
import Link from "next/link";
import { acesso, preferenciasDo } from "@/lib/dados";
import { EXERCICIOS, GRUPOS } from "@/lib/exercicios";
import { capaDoGrupo } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { Catalogo } from "./catalogo";

export const metadata: Metadata = { title: "Exercícios" };
export default async function Exercicios({ searchParams }: { searchParams: Promise<{ grupo?: string | string[] }> }) {
  const { papel, membro } = await acesso(), { grupo } = await searchParams;
  const favoritos = papel === "aluno" ? (await preferenciasDo(membro)).favoritos : null;
  return (
    <Moldura papel={papel} largo titulo="Exercícios em 4D" texto="Veja o jeito certo e os erros mais comuns." acao={papel !== "aluno" ? <Link className="botao simples" href="/exercicios/qr">Imprimir QR Codes</Link> : undefined}>
      <Catalogo key={String(grupo)} base="/exercicios" favoritos={favoritos} inicial={GRUPOS.find((g) => g === grupo) ?? ""} grupos={GRUPOS.map((nome) => ({ nome, capa: capaDoGrupo(nome), quantos: EXERCICIOS.filter((e) => e.grupo === nome).length }))}
        lista={EXERCICIOS.map(({ id, grupo, nome, aparelho, trabalha }) => ({ id, grupo, nome, aparelho, trabalha }))} />
    </Moldura>
  );
}
