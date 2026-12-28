import type { Metadata } from "next";
import Link from "next/link";
import { linkDoPainel, noEndereco } from "@/lib/site";
import { InstalavelPainel } from "../instalavel";
import { PortaDoApp } from "../porta-app";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Minhas academias" };

/** Página para o dono do sistema instalar o app dele. Não mostra nada antes do login. */
export default async function Painel() {
  const link = await linkDoPainel();
  await noEndereco(link);
  return (
    <div className="tela porta">
      <InstalavelPainel />
      <PortaDoApp icone="/painel/icone" nome="Minhas academias" texto="App do dono do sistema: crie, personalize, bloqueie e remova academias." link={link}>
        <Link className="botao" href="/sistema" prefetch={false}>Entrar</Link>
      </PortaDoApp>
    </div>
  );
}
