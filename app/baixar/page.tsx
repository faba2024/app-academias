import type { Metadata } from "next";
import Link from "next/link";
import { NOME } from "@/lib/marca";
import { linkDoApp, site } from "@/lib/site";
import { Instalar } from "@/app/instalar";
import { Porta } from "@/app/porta";
import { CodigoQR } from "@/app/qr";

export const dynamic = "force-dynamic";
const TEXTO = "Seu treino, os exercícios em 4D, sua avaliação física e o professor a um toque.";
export const generateMetadata = async (): Promise<Metadata> => ({ metadataBase: new URL(await site()), title: { absolute: `App ${NOME}` }, description: TEXTO, openGraph: { title: `App ${NOME}`, description: TEXTO, images: ["/marca/logo.webp"] } });

/** Página pública que a pessoa abre pelo link ou pelo QR Code. Não mostra dado de ninguém. */
export default async function Baixar() {
  return (
    <Porta curta titulo="Instale o app" texto={TEXTO}>
      <div className="baixar">
        <Instalar qr={<CodigoQR link={await linkDoApp()} nome="QR Code desta página" />} />
        <Link className="botao" href="/cadastro">Criar meu cadastro</Link>
        <Link className="botao simples" href="/entrar">Já tenho cadastro</Link>
      </div>
    </Porta>
  );
}
