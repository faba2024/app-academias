import type { Metadata } from "next";
import Link from "next/link";
import { acesso } from "@/lib/dados";
import { Divulga } from "@/app/divulga";
import { Moldura } from "@/app/moldura";

export const metadata: Metadata = { title: "Apps da academia" };
export default async function Divulgar({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug, "professor", "dono");
  return (
    <Moldura academia={academia} papel={papel} largo>
      <h1 className="some-no-papel">Apps da academia</h1>
      <section><div className="abre some-no-papel"><h2>App dos alunos</h2><p className="suave">Mande o link no grupo da academia ou imprima o cartaz e cole na recepção. O aluno cria o próprio cadastro e já entra. Ele aparece em <Link href={`/a/${academia.slug}/alunos`}>Alunos</Link>, esperando o treino.</p></div>
      <Divulga slug={academia.slug} nome={academia.nome} /></section>
      <section className="some-no-papel"><div className="abre"><h2>App da equipe</h2><p className="suave">Para o personal, o professor e o dono. {papel === "dono" ? <>Crie o acesso de cada um em <Link href={`/a/${academia.slug}/equipe`}>Equipe</Link> e mande este link.</> : "Quem cria o acesso de cada um é o dono."}</p></div>
      <Divulga slug={academia.slug} nome={academia.nome} equipe /></section>
    </Moldura>
  );
}
