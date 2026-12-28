import type { Metadata } from "next";
import Link from "next/link";
import { acesso, membrosDa, mensalidadesDa, ultimosTreinos } from "@/lib/dados";
import { diasDesde } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { Busca } from "@/app/pecas";

export const metadata: Metadata = { title: "Alunos" };
export default async function Alunos({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug, "professor", "dono"), base = `/a/${academia.slug}/alunos`, dono = papel === "dono";
  const [membros, ultimos, mensalidades] = await Promise.all([membrosDa(academia.id), ultimosTreinos(academia.id), dono ? mensalidadesDa(academia.id) : null]);
  const alunos = membros.filter((m) => m.papel === "aluno").sort((a, b) => Number(b.ativo) - Number(a.ativo));
  const treino = (id: string) => { const d = ultimos.get(id); if (!d) return "Ainda não treinou"; const n = diasDesde(d); return n === 0 ? "Treinou hoje" : n === 1 ? "Treinou ontem" : `Treinou há ${n} dias`; };
  const conta = (id: string) => { const m = mensalidades?.get(id); return !m ? "Sem mensalidade" : m.vencido_desde ? "Atrasado" : "Em dia"; };
  return (
    <Moldura academia={academia} papel={papel} largo>
      <div className="abre-lado"><h1>Alunos</h1>{dono && <Link className="botao" href={`${base}/novo`}>Cadastrar aluno</Link>}</div>
      {alunos.length ? <Busca rotulo="Buscar aluno" linhas={alunos.map((a) => ({
        id: a.id, texto: a.nome,
        corpo: <Link href={`${base}/${a.id}`}><span>{a.nome}<small className="suave">{treino(a.id)}</small></span>{!a.ativo ? <b className="suave">Inativo</b> : dono && <b className={conta(a.id) === "Atrasado" ? "selo" : "suave"}>{conta(a.id)}</b>}</Link>,
      }))} /> : <p className="suave">Nenhum aluno cadastrado. {dono ? "Cadastre o primeiro para o professor montar o treino." : "O dono da academia faz o cadastro."}</p>}
    </Moldura>
  );
}
