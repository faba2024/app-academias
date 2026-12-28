import type { Metadata } from "next";
import type { ReactNode } from "react";
import { marcaDe } from "@/lib/dados";
import { noAppDaEquipe } from "@/lib/site";
import { Instalavel } from "@/app/instalavel";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const nome = (await marcaDe((await params).slug))?.nome ?? "App para academias";
  return { title: { default: nome, template: `%s | ${nome}` } };
}
export default async function LayoutAcademia({ params, children }: Props & { children: ReactNode }) {
  const marca = await marcaDe((await params).slug);
  return <>{marca && <Instalavel marca={marca} equipe={await noAppDaEquipe()} />}{children}</>;
}
