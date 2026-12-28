"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomeIcone } from "./icones";

export function Menu({ itens }: { itens: { href: string; nome: string; icone: NomeIcone }[] }) {
  const aqui = usePathname();
  // O primeiro item é a raiz da academia: só acende nela mesma.
  return (
    <nav className="menu" aria-label="Menu">
      {itens.map((i, n) => {
        const ativo = n ? aqui === i.href || aqui.startsWith(i.href + "/") : aqui === i.href;
        return <Link key={i.href} href={i.href} aria-current={ativo ? "page" : undefined}><Icone nome={i.icone} />{i.nome}</Link>;
      })}
    </nav>
  );
}
