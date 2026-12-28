import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eu } from "@/lib/dados";
import { paleta } from "@/lib/cores";
import { Moldura } from "@/app/moldura";
import { Marca } from "../marca";

export const metadata: Metadata = { title: "Cadastrar academia" };
export default async function Nova() {
  if (!(await eu()).donoSistema) notFound();
  return (
    <Moldura largo>
      <Link className="voltar" href="/sistema">Todas as academias</Link>
      <h1>Cadastrar academia</h1>
      <Marca id={null} inicial={{ nome: "", slug: "", logo_url: null, ...paleta("#FF6A2B", true), fonte: "barlow", cantos: 8 }} />
    </Moldura>
  );
}
