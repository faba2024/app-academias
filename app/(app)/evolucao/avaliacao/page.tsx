import type { Metadata } from "next";
import Link from "next/link";
import { acesso, autorizouAvaliacao, avaliacoesFisicasDo, nascimentoDo } from "@/lib/dados";
import { idade } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { apagarMinhasAvaliacoes, autorizarAvaliacao, retirarAutorizacao } from "../../acoes-avaliacao";
import { Avaliacoes } from "../../avaliacao";
import { AbasEvolucao } from "../abas";

export const metadata: Metadata = { title: "Avaliação física" };
export default async function MinhaAvaliacao() {
  const { papel, membro } = await acesso("aluno");
  const [lista, autorizou, nascimento] = await Promise.all([avaliacoesFisicasDo(membro), autorizouAvaliacao(membro), nascimentoDo(membro)]), menor = nascimento !== null && idade(nascimento) < 18;
  return (
    <Moldura papel={papel} largo titulo="Evolução" faixa={<AbasEvolucao em="/evolucao/avaliacao" />}>
      {lista.length > 0 && <Avaliacoes lista={lista} />}
      {menor ? <p>A avaliação física no app é só para maiores de 18 anos. Converse com o professor na academia.</p> : autorizou ? (
        <section>
          <h2>{lista.length ? "Sua autorização" : "Tudo certo para a primeira avaliação"}</h2>
          <p className="suave">{lista.length ? "Só você e os professores da academia veem suas avaliações." : "O professor já vê que você autorizou. Combine o dia com ele. O resultado aparece aqui, e só você e os professores veem."}</p>
          <div className="fila"><BotaoAcao acao={retirarAutorizacao} nome="Retirar autorização" confirma="Os professores param de ver na hora. O que já foi feito fica só para você." />
            {lista.length > 0 && <BotaoAcao acao={apagarMinhasAvaliacoes} nome="Apagar minhas avaliações" confirma="Apaga todas, sem volta." />}</div>
        </section>
      ) : (
        <section className="painel">
          <h2>{lista.length ? "Autorizar de novo" : "Acompanhe seu corpo de verdade"}</h2>
          <p>O professor mede peso, percentual de gordura e circunferências, como cintura, braço e coxa. A cada nova avaliação, o app compara com a primeira e mostra o que mudou.</p>
          <Formulario acao={autorizarAvaliacao} botao="Autorizar avaliação física">
            <label className="aceite"><input type="checkbox" name="aceite" required /><span>Tenho 18 anos ou mais e autorizo os professores da academia a registrar e ver minha avaliação física. Posso retirar a autorização e apagar tudo quando quiser. <Link href="/privacidade">Ver a privacidade</Link>.</span></label>
          </Formulario>
          {lista.length > 0 && <BotaoAcao acao={apagarMinhasAvaliacoes} nome="Apagar minhas avaliações" confirma="Apaga todas, sem volta." />}
        </section>
      )}
    </Moldura>
  );
}
