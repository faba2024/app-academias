import type { Sessao, Treino } from "@/lib/dados";

/** Sugere o treino já começado hoje; se não houver, o que está parado há mais tempo. */
export function proximoTreino(treinos: Treino[], sessoes: Sessao[], dia: string) {
  const ultimo = new Map<string, string>();
  for (const s of sessoes) if (s.treino_id && !ultimo.has(s.treino_id)) ultimo.set(s.treino_id, s.dia);
  const treino: Treino | undefined = treinos.find((t) => ultimo.get(t.id) === dia) ?? [...treinos].sort((a, b) => (ultimo.get(a.id) ?? "").localeCompare(ultimo.get(b.id) ?? ""))[0];
  return { treino, ultimo };
}
