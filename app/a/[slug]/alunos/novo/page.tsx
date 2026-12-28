import type { Metadata } from "next";
import Link from "next/link";
import { acesso } from "@/lib/dados";
import { Moldura } from "@/app/moldura";
import { Formulario } from "@/app/pecas";
import { cadastrar } from "../../acoes";
import { Mensalidade, Pessoa } from "../../campos";

export const metadata: Metadata = { title: "Cadastrar aluno" };
export default async function NovoAluno({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug, "dono");
  return (
    <Moldura academia={academia} papel={papel}>
      <Link className="voltar" href={`/a/${academia.slug}/alunos`}>Todos os alunos</Link>
      <div className="abre"><h1>Cadastrar aluno</h1><p className="suave">O app cria uma senha de primeiro acesso para você entregar.</p></div>
      <Formulario acao={cadastrar.bind(null, academia.slug, "aluno")} botao="Cadastrar" limparAoSalvar><Pessoa /><Mensalidade /></Formulario>
    </Moldura>
  );
}
