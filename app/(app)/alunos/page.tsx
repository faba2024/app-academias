import type { Metadata } from "next";
import Link from "next/link";
import { acesso, comTreino, membrosDa, mensalidadesDa, ultimosTreinos } from "@/lib/dados";
import { diasDesde } from "@/lib/formato";
import { Iniciais } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { Busca } from "@/app/pecas";
import { sumidos } from "../sumidos";

export const metadata: Metadata = { title: "Alunos" };
export default async function Alunos() {
  const { academia, papel } = await acesso("professor", "dono"), dono = papel === "dono";
  const [membros, ultimos, mensalidades, tem] = await Promise.all([membrosDa(academia.id), ultimosTreinos(academia.id), dono ? mensalidadesDa(academia.id) : null, comTreino(academia.id)]);
  const alunos = membros.filter((m) => m.papel === "aluno").sort((a, b) => Number(b.ativo) - Number(a.ativo)), parados = new Set(sumidos(alunos, ultimos).map((s) => s.aluno.id));
  const treino = (id: string) => { const d = ultimos.get(id); if (!d) return "Ainda não treinou"; const n = diasDesde(d); return n === 0 ? "Treinou hoje" : n === 1 ? "Treinou ontem" : `Treinou há ${n} dias`; };
  const conta = (id: string) => { const m = mensalidades?.get(id); return !m ? "Sem mensalidade" : m.vencido_desde ? "Atrasado" : "Em dia"; };
  const marcas = (a: { id: string; ativo: boolean }) => !a.ativo ? ["Inativos"] : ["Ativos", ...(tem.has(a.id) ? [] : ["Sem treino"]), ...(parados.has(a.id) ? ["Parados"] : []), ...(dono && conta(a.id) === "Atrasado" ? ["Atrasados"] : [])];
  return (
    <Moldura papel={papel} largo titulo="Alunos" acao={dono ? <Link className="botao" href="/alunos/novo"><Icone nome="mais" tam={20} />Cadastrar aluno</Link> : undefined}>
      {alunos.length ? <Busca rotulo="Buscar aluno" filtros={["Ativos", "Atrasados", "Sem treino", "Parados", "Inativos"]} linhas={alunos.map((a) => ({
        id: a.id, texto: a.nome, marcas: marcas(a),
        corpo: <Link href={`/alunos/${a.id}`}><Iniciais nome={a.nome} /><span>{a.nome}<small className="suave">{a.ativo && !tem.has(a.id) ? "Sem treino montado" : treino(a.id)}</small></span>{!a.ativo ? <b className="suave">Inativo</b> : dono && <b className={conta(a.id) === "Atrasado" ? "selo" : "suave"}>{conta(a.id)}</b>}</Link>,
      }))} /> : <p className="suave">Nenhum aluno cadastrado. {dono ? "Cadastre o primeiro para o professor montar o treino." : "O dono da academia faz o cadastro."}</p>}
    </Moldura>
  );
}
