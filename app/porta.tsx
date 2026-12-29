import type { ReactNode } from "react";
import { Logo } from "./marca";

/** Telas de fora: entrar, criar cadastro e instalar. O logo sobre preto e o formulário embaixo; lado a lado no computador. */
export const Porta = ({ titulo, texto, curta, children }: { titulo: ReactNode; texto: ReactNode; curta?: boolean; children: ReactNode }) => (
  <div className={curta ? "tela porta curta" : "tela porta"}>
    <div className="porta-foto"><Logo /></div>
    <main className="porta-lado"><div className="abre"><h1>{titulo}</h1><p className="suave">{texto}</p></div>{children}</main>
  </div>
);
