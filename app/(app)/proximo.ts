import type { Sessao, Treino } from "@/lib/dados";
import { diaDaSemana } from "@/lib/treinos";

/** Sugere o treino já começado hoje; depois o da agenda de hoje; depois o próximo da agenda; sem agenda, o que está parado há mais tempo. */
export function proximoTreino(treinos: Treino[], sessoes: Sessao[], dia: string, agenda: string[] = []) {
  const ultimo = new Map<string, string>(), acha = (id: string) => treinos.find((t) => t.id === id);
  for (const s of sessoes) if (s.treino_id && !ultimo.has(s.treino_id)) ultimo.set(s.treino_id, s.dia);
  const comecado = treinos.find((t) => ultimo.get(t.id) === dia), temAgenda = agenda.some((a) => acha(a)), hoje = diaDaSemana(dia);
  const marcado = temAgenda ? Array.from({ length: 7 }, (_, i) => agenda[(hoje + i) % 7]).map((id, em) => ({ treino: acha(id), em })).find((x) => x.treino) : undefined;
  const treino: Treino | undefined = comecado ?? marcado?.treino ?? [...treinos].sort((a, b) => (ultimo.get(a.id) ?? "").localeCompare(ultimo.get(b.id) ?? ""))[0];
  return { treino, ultimo, descanso: temAgenda && !comecado && marcado!.em > 0 };
}
