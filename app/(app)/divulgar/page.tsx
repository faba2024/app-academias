import type { Metadata } from "next";
import Link from "next/link";
import { acesso } from "@/lib/dados";
import { linkDoApp } from "@/lib/site";
import { Divulga } from "@/app/divulga";
import { Moldura } from "@/app/moldura";

export const metadata: Metadata = { title: "Link do app" };
export default async function Divulgar() {
  const { papel } = await acesso("professor", "dono");
  return (
    <Moldura papel={papel} largo volta={papel === "dono" ? ["/academia", "Academia"] : ["/", "Início"]} titulo="Link do app" texto="Mande no grupo da academia ou imprima o cartaz e cole na recepção. O aluno cria o próprio cadastro e já entra.">
      <Divulga link={await linkDoApp()} />
      <p className="suave nota some-no-papel">É o mesmo app para todos: o login decide o que aparece.{papel === "dono" && <> Para um professor criar a conta, use o link que está em <Link href="/equipe">Equipe</Link>.</>}</p>
    </Moldura>
  );
}
