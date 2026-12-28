import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { equipePara } from "@/lib/convite";
import { marcaDe } from "@/lib/dados";
import { linkDaEquipe, noEndereco } from "@/lib/site";
import { Instalavel } from "@/app/instalavel";
import { PortaDoApp } from "@/app/porta-app";
import { tema } from "@/app/tema";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ c?: string | string[] }> };
const marca = async ({ params }: Props) => { const { slug } = await params; return /^[a-z0-9-]{1,40}$/.test(slug) ? marcaDe(slug) : null; };
export async function generateMetadata(p: Props): Promise<Metadata> {
  const m = await marca(p), titulo = m && `Equipe ${m.nome}`;
  return m ? { metadataBase: new URL(await linkDaEquipe(m.slug)), title: titulo, description: "Veja os alunos, monte treinos e responda chamados pelo celular.", openGraph: { title: titulo!, description: "App do personal, do professor e do dono.", images: [`/marca/${m.slug}/icone?equipe=1`] } } : {};
}

/** Página pública para o personal, o professor e o dono instalarem o app da equipe. O dono pode fechar a criação de conta. */
export default async function BaixarEquipe(p: Props) {
  const m = (await marca(p)) ?? notFound();
  const { c } = await p.searchParams, codigo = typeof c === "string" && /^[0-9a-f]{20}$/.test(c) ? c : undefined, cria = (await equipePara(m.slug, codigo)) !== null, convite = cria ? codigo : undefined;
  const link = await linkDaEquipe(m.slug, convite);
  await noEndereco(link);
  return (
    <div className="tela porta" style={tema(m)}>
      <Instalavel marca={m} equipe convite={convite} />
      <PortaDoApp icone={`/marca/${m.slug}/icone?equipe=1`} nome={`Equipe ${m.nome}`} texto="App do personal, do professor e do dono: veja os alunos, monte os treinos e responda chamados." link={link}>
        {cria && <Link className="botao" href={`/cadastro/${m.slug}/equipe${convite ? `?c=${convite}` : ""}`} prefetch={false}>Criar conta</Link>}
        <Link className={cria ? "botao simples" : "botao"} href={`/a/${m.slug}?equipe=1`} prefetch={false}>{cria ? "Já tenho conta" : "Entrar"}</Link>
        {!cria && <p className="suave nota">Ainda não tem login? Peça para o dono o link de cadastro da equipe.</p>}
      </PortaDoApp>
    </div>
  );
}
