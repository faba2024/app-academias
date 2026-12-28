import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marcaDe } from "@/lib/dados";
import { linkDaEquipe, noEndereco } from "@/lib/site";
import { Instalavel } from "@/app/instalavel";
import { PortaDoApp } from "@/app/porta-app";
import { tema } from "@/app/tema";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
const marca = async ({ params }: Props) => { const { slug } = await params; return /^[a-z0-9-]{1,40}$/.test(slug) ? marcaDe(slug) : null; };
export async function generateMetadata(p: Props): Promise<Metadata> {
  const m = await marca(p), titulo = m && `Equipe ${m.nome}`;
  return m ? { metadataBase: new URL(await linkDaEquipe(m.slug)), title: titulo, description: "Veja os alunos, monte treinos e responda chamados pelo celular.", openGraph: { title: titulo!, description: "App do personal, do professor e do dono.", images: [`/marca/${m.slug}/icone?equipe=1`] } } : {};
}

/** Página pública para o personal, o professor e o dono instalarem o app da equipe. Só entra quem já tem acesso. */
export default async function BaixarEquipe(p: Props) {
  const m = (await marca(p)) ?? notFound();
  const link = await linkDaEquipe(m.slug);
  await noEndereco(link);
  return (
    <div className="tela porta" style={tema(m)}>
      <Instalavel marca={m} equipe />
      <PortaDoApp icone={`/marca/${m.slug}/icone?equipe=1`} nome={`Equipe ${m.nome}`} texto="App do personal, do professor e do dono: veja os alunos, monte os treinos e responda chamados." link={link}>
        <Link className="botao" href={`/a/${m.slug}?equipe=1`} prefetch={false}>Entrar</Link>
        <p className="suave nota">Ainda não tem acesso? O dono da academia cria o seu em Equipe.</p>
      </PortaDoApp>
    </div>
  );
}
