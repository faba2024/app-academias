import type { Marca } from "@/lib/dados";

/** Faz o celular instalar o app com nome, ícone e cor da academia. */
export function Instalavel({ marca }: { marca: Marca }) {
  return (
    <>
      <link rel="manifest" href={`/marca/${marca.slug}/manifesto`} crossOrigin="use-credentials" />
      <link rel="apple-touch-icon" href={`/marca/${marca.slug}/icone`} />
      <meta name="apple-mobile-web-app-title" content={marca.nome} />
      <meta name="theme-color" content={marca.cor_fundo} />
    </>
  );
}
