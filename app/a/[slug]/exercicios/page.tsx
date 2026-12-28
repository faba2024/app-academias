import { minhaAcademia } from "@/lib/dados";
import { EXERCICIOS, GRUPOS } from "@/lib/exercicios";
import { Moldura } from "@/app/moldura";
import { Pausada } from "@/app/pausada";
import { Catalogo } from "./catalogo";

export default async function Exercicios({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await minhaAcademia((await params).slug);
  if (academia.situacao === "bloqueada") return <Pausada academia={academia} papel={papel} />;
  return (
    <Moldura academia={academia}>
      <h1>Exercícios</h1>
      <Catalogo base={`/a/${academia.slug}/exercicios`} grupos={GRUPOS}
        lista={EXERCICIOS.map(({ id, grupo, nome, aparelho, trabalha }) => ({ id, grupo, nome, aparelho, trabalha }))} />
    </Moldura>
  );
}
