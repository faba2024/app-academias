import type { ReactNode } from "react";
import Link from "next/link";
import type { Papel } from "@/lib/dados";
import { CURTO, NOME } from "@/lib/marca";
import { sair } from "./acoes";
import { ChamadosDaEquipe } from "./chamados";
import { Icone } from "./icones";
import { Simbolo } from "./marca";
import { Menu, type ItemMenu } from "./menu";

const MENU: Record<Papel, ItemMenu[]> = {
  aluno: [["/", "Início", "inicio"], ["/treinos", "Treinos", "prancheta"], ["/treinar", "Treinar", "treino"], ["/exercicios", "Exercícios", "exercicios"], ["/evolucao", "Evolução", "evolucao"]],
  professor: [["/", "Início", "inicio"], ["/alunos", "Alunos", "alunos"], ["/avaliacoes", "Avaliações", "balanca"], ["/exercicios", "Exercícios", "exercicios"]],
  dono: [["/", "Início", "inicio"], ["/alunos", "Alunos", "alunos"], ["/equipe", "Equipe", "equipe"], ["/academia", "Academia", "casa"], ["/exercicios", "Exercícios", "exercicios"]],
};
type Props = { papel?: Papel; largo?: boolean; volta?: [href: string, nome: string]; titulo?: ReactNode; texto?: ReactNode; acao?: ReactNode; faixa?: ReactNode; children: ReactNode };

/** Toda tela: faixa púrpura com o título, conteúdo embaixo e o menu. No computador o menu vira uma coluna à esquerda. Sem papel, não mostra menu. */
export function Moldura({ papel, largo, volta, titulo, texto, acao, faixa, children }: Props) {
  return (
    <div className={papel ? `tela com-menu de-${papel}` : "tela"}>
      {papel && <Menu itens={MENU[papel]} />}
      <div className="folha">
        <header className="faixa">
          <div className={largo ? "miolo largo" : "miolo"}>
            <div className="topo">
              <Link className="marca" href="/" aria-label={`${NOME}, início`}><Simbolo tam={28} /><span>{CURTO}</span></Link>
              {papel ? <Link className="redondo claro" href="/conta" aria-label="Seu perfil"><Icone nome="conta" /></Link> : <form action={sair}><button className="botao simples">Sair</button></form>}
            </div>
            {volta && <Link className="voltar" href={volta[0]}><Icone nome="volta" tam={18} />{volta[1]}</Link>}
            {titulo && <div className="abre-lado"><div className="abre"><h1>{titulo}</h1>{texto && <p>{texto}</p>}</div>{acao}</div>}
            {faixa}
          </div>
        </header>
        <main className={largo ? "miolo largo" : "miolo"}>
          {papel && papel !== "aluno" && <ChamadosDaEquipe />}
          {children}
        </main>
      </div>
    </div>
  );
}
