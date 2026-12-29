import type { ReactNode } from "react";
import { NOME } from "@/lib/marca";
import { Simbolo } from "./marca";

/** Telas de fora: entrar, criar cadastro e instalar. Foto da academia com a marca por cima e a folha branca embaixo. */
export const Porta = ({ titulo, texto, curta, children }: { titulo: ReactNode; texto: ReactNode; curta?: boolean; children: ReactNode }) => (
  <div className={curta ? "tela porta curta" : "tela porta"}>
    <div className="porta-foto">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} />
      <p className="porta-marca"><Simbolo tam={44} /><span>{NOME}</span></p>
    </div>
    <main className="porta-lado"><div className="abre"><h1>{titulo}</h1><p className="suave">{texto}</p></div>{children}</main>
  </div>
);
