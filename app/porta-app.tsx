import type { ReactNode } from "react";
import { CodigoQR } from "./qr";
import { Instalar } from "./instalar";

/** Miolo das páginas públicas de instalar: ícone, nome, como instalar e os botões de entrar. */
export function PortaDoApp({ icone, nome, texto, link, children }: { icone: string; nome: string; texto: string; link: string; children: ReactNode }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="porta-foto"><img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} /></div>
      <main className="porta-lado baixar">
        <div className="abre">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="icone-app" src={icone} alt="" width={72} height={72} />
          <h1>{nome}</h1>
          <p className="suave">{texto}</p>
        </div>
        <Instalar qr={<CodigoQR link={link} nome="QR Code desta página" />} />
        {children}
      </main>
    </>
  );
}
