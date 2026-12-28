import { notFound } from "next/navigation";
import { eu, todasAcademias } from "@/lib/dados";
import { Moldura } from "../moldura";

export default async function Sistema() {
  if (!(await eu()).donoSistema) notFound();
  const { academias, donos } = await todasAcademias();
  return (
    <Moldura largo>
      <div className="abre">
        <h1>Academias</h1>
        <p className="suave">Painel do dono do sistema</p>
      </div>
      <div className="painel">
        {academias.length ? (
          <ul className="lista">
            {academias.map((a) => {
              const nomes = donos.filter((d) => d.academia_id === a.id).map((d) => d.nome).join(", ");
              return (
                <li key={a.id}>
                  <div><strong>{a.nome}</strong><small className="suave">{nomes ? `Dono: ${nomes}` : "Sem dono cadastrado"}</small></div>
                  <span>{a.situacao === "ativa" ? "Ativa" : "Bloqueada"}</span>
                </li>
              );
            })}
          </ul>
        ) : <p className="suave">Nenhuma academia cadastrada.</p>}
      </div>
    </Moldura>
  );
}
