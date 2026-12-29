import Link from "next/link";

const ABAS = [["/evolucao", "Treino"], ["/evolucao/avaliacao", "Avaliação física"], ["/medidas", "Meu peso"]] as const;
export const AbasEvolucao = ({ em }: { em: string }) => <nav className="abas" aria-label="Partes da evolução">{ABAS.map(([href, nome]) => <Link key={href} href={href} aria-current={href === em ? "page" : undefined}>{nome}</Link>)}</nav>;
