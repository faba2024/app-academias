import type { Metadata } from "next";
import Link from "next/link";
import { configurado } from "@/lib/ambiente";
import { destinoSeguro } from "@/lib/destino";
import { marcaDe } from "@/lib/dados";
import { noAppDaEquipe, noPainel } from "@/lib/site";
import { Instalavel, InstalavelPainel } from "../instalavel";
import { tema } from "../tema";
import { Formulario } from "./formulario";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<{ volta?: string | string[]; equipe?: string }> };
const le = async ({ searchParams }: Props) => {
  const q = await searchParams, volta = destinoSeguro(q.volta), slug = volta?.split("/")[2];
  return { volta, equipe: q.equipe === "1" || (await noAppDaEquipe()), marca: slug && configurado() ? await marcaDe(slug) : null };
};
export async function generateMetadata(p: Props): Promise<Metadata> {
  const { marca } = await le(p);
  return { title: marca ? `Entrar | ${marca.nome}` : "Entrar" };
}

export default async function Entrar(p: Props) {
  const { volta, marca, equipe } = await le(p);
  return (
    <div className="tela porta" style={marca ? tema(marca) : undefined}>
      {marca ? <Instalavel marca={marca} equipe={equipe} /> : (await noPainel()) && <InstalavelPainel />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="porta-foto"><img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} /></div>
      <main className="porta-lado">
        <div className="abre">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {marca?.logo_url && <img className="porta-logo" src={marca.logo_url} alt="" />}
          <h1>{marca ? (equipe ? `Equipe ${marca.nome}` : marca.nome) : "Minhas academias"}</h1>
          <p className="suave">{marca && !equipe ? "Entre com seu nome e sua senha." : "Entre com seu e-mail e sua senha."}</p>
        </div>
        {configurado() ? <Formulario volta={volta} soEmail={!volta || equipe} /> : (
          <div role="alert">
            <h2>Falta configurar</h2>
            <p>Preencha SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no arquivo .env.local e ligue o app de novo.</p>
          </div>
        )}
        {marca && !equipe && <Link className="botao simples largo-todo" href={`/cadastro/${marca.slug}`}>Criar cadastro</Link>}
        {marca && <p className="suave nota">Esqueceu a senha? {equipe ? "Peça uma nova para o dono da academia." : "Peça uma nova na recepção."}</p>}
      </main>
    </div>
  );
}
