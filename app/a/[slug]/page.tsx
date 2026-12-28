import { notFound } from "next/navigation";
import { eu, membrosDa, type Membro } from "@/lib/dados";
import { Moldura } from "@/app/moldura";

const PAPEL = { dono: "Dono da academia", professor: "Professor", aluno: "Aluno" };

function Pessoas({ titulo, lista, vazio }: { titulo: string; lista: Membro[]; vazio: string }) {
  return (
    <section className="painel">
      <h2>{titulo} ({lista.length})</h2>
      {lista.length ? (
        <ul className="lista">
          {lista.map((m) => <li key={m.id}><strong>{m.nome}</strong>{!m.ativo && <span className="suave">Inativo</span>}</li>)}
        </ul>
      ) : <p className="suave">{vazio}</p>}
    </section>
  );
}

export default async function Academia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { vinculos } = await eu();
  const vinculo = vinculos.find((v) => v.academias.slug === slug);
  // Mesma resposta para academia de outra pessoa e academia que não existe.
  if (!vinculo) notFound();
  const { academias: academia, papel, nome } = vinculo;

  if (academia.situacao === "bloqueada") {
    return (
      <Moldura academia={academia}>
        <h1>Acesso pausado</h1>
        <p>{papel === "dono"
          ? "O acesso da sua academia está bloqueado. Fale com o responsável pelo sistema para liberar. Seus dados continuam guardados."
          : "O app desta academia está pausado no momento. Fale com a recepção."}</p>
      </Moldura>
    );
  }

  const membros = papel === "aluno" ? [] : await membrosDa(academia.id);
  const alunos = membros.filter((m) => m.papel === "aluno"), professores = membros.filter((m) => m.papel === "professor");
  return (
    <Moldura academia={academia}>
      <div className="abre">
        <h1>Oi, {nome.split(" ")[0]}</h1>
        <p className="suave">{PAPEL[papel]}</p>
      </div>
      {papel === "aluno" && (
        <section className="painel">
          <h2>Seu cadastro</h2>
          <ul className="lista">
            <li><span className="suave">Nome</span><strong>{nome}</strong></li>
            <li><span className="suave">Academia</span><strong>{academia.nome}</strong></li>
          </ul>
        </section>
      )}
      {papel === "dono" && <Pessoas titulo="Professores" lista={professores} vazio="Nenhum professor cadastrado." />}
      {papel !== "aluno" && <Pessoas titulo="Alunos" lista={alunos} vazio="Nenhum aluno cadastrado." />}
    </Moldura>
  );
}
