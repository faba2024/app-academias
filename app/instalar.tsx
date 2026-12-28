"use client";
import { useEffect, useState, type ReactNode } from "react";
import { InstalarIphone } from "./instalar-iphone";

type Convite = Event & { prompt: () => Promise<unknown>; userChoice: Promise<{ outcome: string }> };
type Tipo = "iphone" | "android" | "computador";

/** No Android com Chrome instala com um toque. Nos outros, mostra o caminho, porque o iPhone não deixa o site instalar sozinho. */
export function Instalar({ qr }: { qr: ReactNode }) {
  const [convite, setConvite] = useState<Convite | null>(null), [pronto, setPronto] = useState(false), [tipo, setTipo] = useState<Tipo | null>(null);
  useEffect(() => {
    const chegou = (e: Event) => { e.preventDefault(); setConvite(e as Convite); }, instalou = () => setPronto(true);
    addEventListener("beforeinstallprompt", chegou); addEventListener("appinstalled", instalou);
    // Já aberto pelo ícone: não há o que instalar.
    const a = navigator.userAgent, peloIcone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (peloIcone) setPronto(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTipo(/iPhone|iPad|iPod/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1) ? "iphone" : /Android/.test(a) ? "android" : "computador");
    return () => { removeEventListener("beforeinstallprompt", chegou); removeEventListener("appinstalled", instalou); };
  }, []);
  if (pronto) return <p role="status" className="certo">O app está instalado. Abra pelo ícone na tela do celular.</p>;
  if (convite && tipo !== "computador") return <button type="button" className="botao" onClick={async () => { await convite.prompt(); if ((await convite.userChoice).outcome === "accepted") setPronto(true); setConvite(null); }}>Instalar o app</button>;
  if (!tipo) return null;
  if (tipo === "iphone") return <InstalarIphone />;
  return (
    <section>
      <h2>{tipo === "computador" ? "Abra no celular" : "Como instalar"}</h2>
      <ol className="passos">
        {tipo === "android" && <><li>Abra esta página no Chrome.</li><li>Toque nos <b>três pontos</b> no canto de cima.</li><li>Escolha <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.</li></>}
        {tipo === "computador" && <><li>Aponte a câmera do celular para o código abaixo.</li><li>A página ensina a instalar no seu aparelho.</li></>}
      </ol>
      {tipo === "computador" && <div className="qr-porta">{qr}</div>}
    </section>
  );
}
