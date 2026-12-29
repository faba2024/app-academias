/* eslint-disable @next/next/no-img-element */
import { NOME } from "@/lib/marca";

/** O leão do logo, para o topo e o menu. Só sobre preto: o recorte tem fundo preto. */
export const Simbolo = ({ tam = 40 }: { tam?: number }) => <img className="simbolo" src="/marca/leao.webp" alt="" width={tam} height={tam} />;
/** O logo inteiro, como o dono mandou. Também só sobre preto. */
export const Logo = () => <img className="logo" src="/marca/logo.webp" alt={NOME} width={900} height={900} />;
