import type { Metadata } from "next";
import Link from "next/link";
import { acesso } from "@/lib/dados";
import { Divulga } from "@/app/divulga";
import { Moldura } from "@/app/moldura";

export const metadata: Metadata = { title: "App dos alunos" };
export default async function Divulgar({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug, "professor", "dono");
  return (
    <Moldura academia={academia} papel={papel} largo>
      <div className="abre some-no-papel"><h1>App dos alunos</h1><p className="suave">Mande o link no grupo da academia ou imprima o cartaz e cole na recepção. {papel === "dono" ? <>Cada aluno entra com o acesso que você cria em <Link href={`/a/${academia.slug}/alunos/novo`}>Cadastrar aluno</Link>.</> : "Cada aluno entra com o acesso que a recepção cria."}</p></div>
      <Divulga slug={academia.slug} nome={academia.nome} />
    </Moldura>
  );
}
