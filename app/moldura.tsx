import type { CSSProperties, ReactNode } from "react";
import type { Academia } from "@/lib/dados";
import { variaveis } from "@/lib/cores";
import Link from "next/link";
import { sair } from "./acoes";

const FONTES = {
  barlow: { "--corpo": "Barlow, system-ui, sans-serif", "--titulo": '"Barlow Condensed", Barlow, sans-serif' },
  nunito: { "--corpo": "Nunito, system-ui, sans-serif", "--titulo": "Nunito, system-ui, sans-serif" },
};

/** Topo e cores. Sem academia, usa as cores neutras do sistema. */
export function Moldura({ academia, largo, children }: { academia?: Academia; largo?: boolean; children: ReactNode }) {
  const estilo = academia
    ? ({ ...variaveis(academia), ...FONTES[academia.fonte], "--cantos": `${academia.cantos}px` } as unknown as CSSProperties)
    : undefined;
  return (
    <div className="tela" style={estilo}>
      <div className={largo ? "miolo largo" : "miolo"}>
        <header className="topo">
          <Link className="marca" href={academia ? `/a/${academia.slug}` : "/"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {academia?.logo_url && <img src={academia.logo_url} alt="" />}
            <span>{academia?.nome ?? "App para academias"}</span>
          </Link>
          <form action={sair}><button className="botao simples">Sair</button></form>
        </header>
        <main style={{ display: "grid", gap: 24 }}>{children}</main>
      </div>
    </div>
  );
}
