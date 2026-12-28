import type { Metadata } from "next";
import Link from "next/link";
import { acesso, preferenciasDo, treinosDo } from "@/lib/dados";
import { hoje } from "@/lib/formato";
import { diaDaSemana } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { Formulario } from "@/app/pecas";
import { salvarAgenda } from "../acoes-aluno";
import { Lembrete } from "./lembrete";

export const metadata: Metadata = { title: "Minha semana" };
const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
export default async function Semana({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno"), base = `/a/${academia.slug}`;
  const [treinos, pref] = await Promise.all([treinosDo(membro), preferenciasDo(membro)]), atual = diaDaSemana(hoje());
  const dias = pref.agenda.flatMap((id, dia) => { const t = treinos.find((x) => x.id === id); return t ? [{ dia, treino: t.nome }] : []; });
  return (
    <Moldura academia={academia} papel={papel}>
      <Link className="voltar" href={`${base}/treinos`}>Treinos</Link>
      <div className="abre"><h1>Minha semana</h1><p className="suave">Escolha o treino de cada dia. O início do app mostra o treino certo quando o dia chegar.</p></div>
      {treinos.length ? <Formulario acao={salvarAgenda.bind(null, academia.slug)} botao="Salvar semana">
        {DIAS.map((d, i) => <label key={d} className="campo">{d}{i === atual ? " (hoje)" : ""}<select name={`dia${i}`} defaultValue={treinos.some((t) => t.id === pref.agenda[i]) ? pref.agenda[i] : ""}><option value="">Descanso</option>{treinos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select></label>)}
      </Formulario> : <div className="vazio"><p>Primeiro você precisa de um treino.</p><Link className="botao" href={`${base}/programas`}>Ver treinos prontos</Link></div>}
      {treinos.length > 0 && <Lembrete dias={dias} />}
    </Moldura>
  );
}
