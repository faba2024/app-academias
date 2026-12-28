import type { ReactNode } from "react";
import Link from "next/link";
import type { Academia, Papel } from "@/lib/dados";
import { tema } from "./tema";
import { sair } from "./acoes";
import { Menu } from "./menu";
import { ChamadosDaEquipe } from "./chamados";

const MENU: Record<Papel, [string, string][]> = {
  aluno: [["", "Treino"], ["/exercicios", "Exercícios"], ["/evolucao", "Evolução"], ["/conta", "Conta"]],
  professor: [["", "Início"], ["/alunos", "Alunos"], ["/exercicios", "Exercícios"], ["/conta", "Conta"]],
  dono: [["", "Início"], ["/alunos", "Alunos"], ["/equipe", "Equipe"], ["/exercicios", "Exercícios"], ["/conta", "Conta"]],
};

/** Topo, menu e cores. Sem academia, usa as cores neutras do sistema. Sem papel, não mostra menu. */
export function Moldura({ academia, papel, largo, children }: { academia?: Academia; papel?: Papel; largo?: boolean; children: ReactNode }) {
  const base = academia ? `/a/${academia.slug}` : "/";
  const menu = academia && papel && MENU[papel].map(([r, nome]) => ({ href: base + r, nome }));
  return (
    <div className={menu ? "tela com-menu" : "tela"} style={academia && tema(academia)}>
      <div className={largo ? "miolo largo" : "miolo"}>
        <header className="topo">
          <Link className="marca" href={base}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {academia?.logo_url && <img src={academia.logo_url} alt="" />}
            <span>{academia?.nome ?? "App para academias"}</span>
          </Link>
          {menu ? <Menu itens={menu} /> : <form action={sair}>{academia && <input type="hidden" name="slug" value={academia.slug} />}<button className="botao simples">Sair</button></form>}
        </header>
        {academia && papel && papel !== "aluno" && <ChamadosDaEquipe slug={academia.slug} />}
        <main>{children}</main>
      </div>
    </div>
  );
}
