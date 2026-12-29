import type { ReactNode } from "react";
import Link from "next/link";

/** Página de texto aberta a todos: privacidade e ajuda. */
export const Publica = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <div className="tela"><header className="faixa"><div className="miolo"><Link className="voltar" href="/">Voltar ao app</Link><h1>{titulo}</h1></div></header><main className="miolo texto">{children}</main></div>
);
/** Contato da academia para o app. Fica na variável CONTATO_EMAIL, para ele escolher o que vai a público. */
export const contato = () => process.env.CONTATO_EMAIL?.trim() || null;
