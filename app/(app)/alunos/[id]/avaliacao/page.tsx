import type { Metadata } from "next";
import { acesso, alunoDa, autorizouAvaliacao, avaliacoesFisicasDo, CIRCUNFERENCIAS, nascimentoDo } from "@/lib/dados";
import { diaMes, hoje, idade, primeiro, quilos } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { BotaoAcao } from "@/app/pecas";
import { apagarAvaliacao, salvarAvaliacao } from "../../../acoes-avaliacao";
import { Avaliacoes } from "../../../avaliacao";
import { FormularioAvaliacao } from "./formulario";

export const metadata: Metadata = { title: "Avaliação física" };
export default async function AvaliarAluno({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { academia, papel } = await acesso("professor"), aluno = await alunoDa(academia.id, id);
  const [lista, autorizou, nascimento] = await Promise.all([avaliacoesFisicasDo(id), autorizouAvaliacao(id), nascimentoDo(id)]), anos = nascimento ? idade(nascimento) : null, nome = primeiro(aluno.nome);
  return (
    <Moldura papel={papel} largo volta={[`/alunos/${id}`, aluno.nome]} titulo="Avaliação física" texto={`${aluno.nome}${anos === null ? "" : `, ${anos} anos`}`}>
      {anos !== null && anos < 18 ? <p>{nome} tem menos de 18 anos. O app só guarda avaliação física de maiores de idade.</p> : !autorizou ? (
        <section className="painel"><h2>Falta a autorização de {nome}</h2>
          <p>Avaliação física é dado de saúde, e só o aluno pode autorizar. Peça para {nome} abrir o app, tocar em Evolução, depois em Avaliação física, e autorizar. Leva menos de um minuto.</p></section>
      ) : <>
        {lista.length > 0 && <Avaliacoes lista={lista} />}
        {lista[0]?.dia === hoje() ? <p className="suave">A avaliação de hoje está salva, e {nome} já vê no app. Mediu algo errado? Apague a de hoje no histórico e faça de novo.</p> : <section><h2>{lista.length ? "Nova avaliação" : "Primeira avaliação"}</h2><p className="suave">Só o peso é obrigatório. Meça sempre do mesmo lado e na mesma altura, para a comparação valer.</p>
          <FormularioAvaliacao acao={salvarAvaliacao.bind(null, id)} idade={anos} altura={lista.find((a) => a.altura)?.altura ?? null} medidas={Object.entries(CIRCUNFERENCIAS)} /></section>}
        {lista.length > 0 && <section><h2>Histórico</h2><ul className="lista">{lista.map((a) => <li key={a.id}><span><b>{diaMes(a.dia)}/{a.dia.slice(0, 4)}</b><small className="suave">{quilos(a.peso)}{a.gordura ? `, ${a.gordura.toLocaleString("pt-BR")}% de gordura` : ""}. Por {a.feita_por}</small></span><BotaoAcao acao={apagarAvaliacao.bind(null, a.id)} nome="Apagar" confirma="Apagar?" /></li>)}</ul></section>}
      </>}
    </Moldura>
  );
}
