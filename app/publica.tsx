import type { ReactNode } from "react";
import Link from "next/link";

/** Página de texto aberta a todos: privacidade e ajuda. */
export const Publica = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <div className="tela"><main className="miolo texto"><Link className="voltar" href="/app">Voltar ao app</Link><h1>{titulo}</h1>{children}</main></div>
);
/** Contato do dono do sistema. Fica na variável CONTATO_EMAIL, para ele escolher o que vai a público. */
export const contato = () => process.env.CONTATO_EMAIL?.trim() || null;
