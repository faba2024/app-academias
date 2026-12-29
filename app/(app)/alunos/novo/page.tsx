import type { Metadata } from "next";
import { acesso } from "@/lib/dados";
import { Moldura } from "@/app/moldura";
import { Formulario } from "@/app/pecas";
import { cadastrar } from "../../acoes";
import { Mensalidade, Pessoa } from "../../campos";

export const metadata: Metadata = { title: "Cadastrar aluno" };
export default async function NovoAluno() {
  const { papel } = await acesso("dono");
  return (
    <Moldura papel={papel} volta={["/alunos", "Todos os alunos"]} titulo="Cadastrar aluno" texto="O app cria uma senha de primeiro acesso para você entregar.">
      <Formulario acao={cadastrar.bind(null, "aluno")} botao="Cadastrar" limparAoSalvar><Pessoa /><Mensalidade /></Formulario>
    </Moldura>
  );
}
