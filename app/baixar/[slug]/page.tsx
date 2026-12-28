import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marcaDe } from "@/lib/dados";
import { site } from "@/lib/site";
import { Instalavel } from "@/app/instalavel";
import { tema } from "@/app/tema";
import { Instalar } from "./instalar";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
const marca = async ({ params }: Props) => { const { slug } = await params; return /^[a-z0-9-]{1,40}$/.test(slug) ? marcaDe(slug) : null; };
export async function generateMetadata(p: Props): Promise<Metadata> {
  const m = await marca(p);
  return m ? { metadataBase: new URL(await site()), title: `App ${m.nome}`, description: "Veja seu treino, aprenda cada exercício em 4D e chame o professor pelo celular.", openGraph: { title: `App ${m.nome}`, description: "Seu treino e os exercícios em 4D no celular.", images: [`/marca/${m.slug}/icone`] } } : {};
}

/** Página pública que o aluno abre pelo link ou pelo QR Code da academia. Não mostra dado de ninguém. */
export default async function Baixar(p: Props) {
  const m = (await marca(p)) ?? notFound();
  return (
    <div className="tela porta" style={tema(m)}>
      <Instalavel marca={m} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="porta-foto"><img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} /></div>
      <main className="porta-lado baixar">
        <div className="abre">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="icone-app" src={`/marca/${m.slug}/icone`} alt="" width={72} height={72} />
          <h1>{m.nome}</h1>
          <p className="suave">Instale o app: seu treino, os exercícios em 4D e o professor a um toque.</p>
        </div>
        <Instalar />
        <Link className="botao" href={`/cadastro/${m.slug}`}>Criar meu cadastro</Link>
        <Link className="botao simples" href={`/a/${m.slug}`} prefetch={false}>Já tenho cadastro</Link>
      </main>
    </div>
  );
}
