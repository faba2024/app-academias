import { redirect } from "next/navigation";
import { acesso, preferenciasDo, sessoesDo, treinosDo } from "@/lib/dados";
import { hoje } from "@/lib/formato";
import { proximoTreino } from "../proximo";

/** Botão do meio do menu: abre direto o treino do dia. Sem treino, leva para os prontos. */
export async function GET() {
  const { membro } = await acesso("aluno");
  const [treinos, sessoes, pref] = await Promise.all([treinosDo(membro), sessoesDo(membro), preferenciasDo(membro)]), { treino } = proximoTreino(treinos, sessoes, hoje(), pref.agenda);
  redirect(treino?.itens.length ? `/treinos/${treino.id}/fazer` : "/programas");
}
