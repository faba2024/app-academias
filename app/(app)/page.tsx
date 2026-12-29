import { acesso } from "@/lib/dados";
import { InicioAluno } from "./inicio-aluno";
import { InicioDono } from "./inicio-dono";
import { InicioProfessor } from "./inicio-professor";

export default async function Inicio() {
  const { academia, papel, nome, membro } = await acesso();
  return papel === "aluno" ? <InicioAluno academia={academia} nome={nome} membro={membro} /> : papel === "professor" ? <InicioProfessor academia={academia} nome={nome} /> : <InicioDono academia={academia} nome={nome} />;
}
