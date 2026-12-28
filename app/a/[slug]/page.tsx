import { minhaAcademia } from "@/lib/dados";
import { Moldura } from "@/app/moldura";
import { Pausada } from "@/app/pausada";
import { InicioAluno } from "./inicio-aluno";
import { InicioDono } from "./inicio-dono";
import { InicioProfessor } from "./inicio-professor";

export default async function Inicio({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, nome, membro } = await minhaAcademia((await params).slug);
  if (academia.situacao === "bloqueada") return <Pausada academia={academia} papel={papel} />;
  return (
    <Moldura academia={academia} papel={papel} largo>
      {papel === "aluno" ? <InicioAluno academia={academia} nome={nome} membro={membro} />
        : papel === "professor" ? <InicioProfessor academia={academia} nome={nome} /> : <InicioDono academia={academia} nome={nome} />}
    </Moldura>
  );
}
