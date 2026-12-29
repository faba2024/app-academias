"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CURTO } from "@/lib/marca";
import { Icone, type NomeIcone } from "./icones";
import { Simbolo } from "./marca";

export type ItemMenu = [href: string, nome: string, icone: NomeIcone];
export function Menu({ itens }: { itens: ItemMenu[] }) {
  const aqui = usePathname();
  return (
    <nav className="menu" aria-label="Menu">
      <Link className="marca" href="/" tabIndex={-1} aria-hidden="true"><Simbolo tam={56} /><span>{CURTO}</span></Link>
      {itens.map(([href, nome, icone]) => {
        const ativo = aqui === href || (href !== "/" && aqui.startsWith(href + "/"));
        // "Treinar" abre direto o treino do dia. Sem pré-carregar, porque o destino muda a cada treino.
        return <Link key={href} href={href} prefetch={href === "/treinar" ? false : undefined} className={href === "/treinar" ? "central" : undefined} aria-current={ativo ? "page" : undefined}><i><Icone nome={icone} /></i>{nome}</Link>;
      })}
    </nav>
  );
}
