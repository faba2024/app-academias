import type { Marca } from "@/lib/dados";

const Etiquetas = ({ manifesto, icone, nome, cor }: { manifesto: string; icone: string; nome: string; cor: string }) => (
  <>
    <link rel="manifest" href={manifesto} crossOrigin="use-credentials" />
    <link rel="apple-touch-icon" href={icone} />
    <meta name="apple-mobile-web-app-title" content={nome} />
    <meta name="theme-color" content={cor} />
  </>
);
/** Faz o celular instalar o app com nome, ícone e cor da academia. O app da equipe é outro ícone, separado do app dos alunos. */
export function Instalavel({ marca, equipe, convite }: { marca: Marca; equipe?: boolean; convite?: string }) {
  const q = equipe ? "?equipe=1" : "";
  return <Etiquetas manifesto={`/marca/${marca.slug}/manifesto${q}${equipe && convite ? `&c=${convite}` : ""}`} icone={`/marca/${marca.slug}/icone${q}`} nome={equipe ? `Equipe ${marca.nome}` : marca.nome} cor={marca.cor_fundo} />;
}
/** App do dono do sistema, onde ele cria e remove academias. */
export const InstalavelPainel = () => <Etiquetas manifesto="/painel/manifesto" icone="/painel/icone" nome="Minhas academias" cor="#16130F" />;
