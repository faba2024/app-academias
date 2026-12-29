import type { Metadata } from "next";
import Link from "next/link";
import { acesso, avaliacoesDaAcademia, membrosDa, REAVALIAR } from "@/lib/dados";
import { diasDesde, plural } from "@/lib/formato";
import { Iniciais } from "@/app/foto";
import { Icone } from "@/app/icones";
import { Moldura } from "@/app/moldura";
import { Busca } from "@/app/pecas";

export const metadata: Metadata = { title: "Avaliação física" };
export default async function ListaDeAvaliacoes() {
  const { academia, papel } = await acesso("professor");
  const [membros, { autorizados, ultimas }] = await Promise.all([membrosDa(academia.id), avaliacoesDaAcademia(academia.id)]), alunos = membros.filter((m) => m.papel === "aluno" && m.ativo);
  const situacao = (id: string): [filtro: string, texto: string] => {
    if (!autorizados.has(id)) return ["Sem autorização", "Ainda não autorizou no app"];
    const d = ultimas.get(id);
    if (!d) return ["Para avaliar", "Autorizou, falta a primeira"];
    const n = diasDesde(d);
    return [n >= REAVALIAR ? "Para avaliar" : "Em dia", n ? `Última há ${plural(n, "dia", "dias")}` : "Avaliado hoje"];
  };
  return (
    <Moldura papel={papel} largo titulo="Avaliação física" texto={`O aluno autoriza no app dele, em Evolução. Depois de ${REAVALIAR} dias, ele volta para a lista de avaliar.`}>
      {alunos.length ? <Busca rotulo="Buscar aluno" filtros={["Para avaliar", "Em dia", "Sem autorização"]} linhas={alunos.map((a) => { const [filtro, texto] = situacao(a.id); return {
        id: a.id, texto: a.nome, marcas: [filtro], corpo: <Link href={`/alunos/${a.id}/avaliacao`}><Iniciais nome={a.nome} /><span>{a.nome}<small className="suave">{texto}</small></span><Icone nome="vai" tam={20} /></Link>,
      }; })} /> : <p className="suave">Nenhum aluno cadastrado ainda.</p>}
    </Moldura>
  );
}
