import type { Metadata } from "next";
import Link from "next/link";
import { todasAcademias } from "@/lib/dados";
import { plural } from "@/lib/formato";
import { Moldura } from "../moldura";

export const metadata: Metadata = { title: "Academias" };
export default async function Sistema() {
  const { academias, donos, contas } = await todasAcademias();
  const alunos = [...contas.values()].reduce((s, c) => s + Number(c.alunos), 0), bloqueadas = academias.filter((a) => a.situacao === "bloqueada").length;
  return (
    <Moldura largo>
      <div className="abre-lado"><div className="abre"><h1>{plural(academias.length, "academia", "academias")}</h1><p className="suave">{plural(alunos, "aluno ativo", "alunos ativos")} no total{bloqueadas ? `, ${plural(bloqueadas, "academia bloqueada", "academias bloqueadas")}` : ""}.</p></div>
        <Link className="botao" href="/sistema/nova">Cadastrar academia</Link></div>
      {academias.length ? <ul className="lista academias">{academias.map((a) => {
        const nomes = donos.filter((d) => d.academia_id === a.id && d.ativo).map((d) => d.nome).join(", "), c = contas.get(a.id);
        return (
          <li key={a.id}><Link href={`/sistema/${a.slug}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <i style={{ background: a.cor_fundo, borderRadius: Math.min(a.cantos, 16) }}>{a.logo_url ? <img src={a.logo_url} alt="" /> : <b style={{ background: a.cor_destaque }} />}</i>
            <span>{a.nome}<small className="suave">{nomes ? `Dono: ${nomes}` : "Falta cadastrar o dono"}</small></span>
            <span className="suave numeros">{plural(Number(c?.alunos ?? 0), "aluno", "alunos")}, {plural(Number(c?.professores ?? 0), "professor", "professores")}</span>
            <b className={a.situacao === "ativa" ? "suave" : "selo"}>{a.situacao === "ativa" ? "Ativa" : "Bloqueada"}</b>
          </Link></li>
        );
      })}</ul> : <p className="suave">Nenhuma academia ainda. Cadastre a primeira com logo e cores.</p>}
    </Moldura>
  );
}
