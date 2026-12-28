import Link from "next/link";
import { membrosDa, minhaAcademia, type Membro } from "@/lib/dados";
import { EXERCICIOS } from "@/lib/exercicios";
import { Moldura } from "@/app/moldura";
import { Pausada } from "@/app/pausada";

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
  const { academia, papel, nome } = await minhaAcademia((await params).slug);
  if (academia.situacao === "bloqueada") return <Pausada academia={academia} papel={papel} />;

  const membros = papel === "aluno" ? [] : await membrosDa(academia.id);
  const alunos = membros.filter((m) => m.papel === "aluno"), professores = membros.filter((m) => m.papel === "professor");
  return (
    <Moldura academia={academia}>
      <div className="abre">
        <h1>Oi, {nome.split(" ")[0]}</h1>
        <p className="suave">{PAPEL[papel]}</p>
      </div>
      <section className="painel">
        <h2>Exercícios em 4D</h2>
        <p>Veja a forma certa e os erros comuns em {EXERCICIOS.length} aparelhos e exercícios.</p>
        <Link className="botao" href={`/a/${academia.slug}/exercicios`}>Ver exercícios</Link>
      </section>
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
