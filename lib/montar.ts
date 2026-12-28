import type { Item } from "./dados";
import { EXERCICIOS } from "./exercicios";

export { GRUPOS } from "./exercicios";
/** O que a tela de montar treino precisa de cada exercício. */
export const CATALOGO = EXERCICIOS.map((e) => ({ id: e.id, nome: e.nome, grupo: e.grupo, trabalha: e.trabalha, series: Number(e.dose[0]), reps: String(e.dose[1]), descanso: parseInt(String(e.dose[2])) || 0 }));
export const parteDe = (i: Item, novo: boolean) => ({ id: novo ? null : i.id, exercicio: i.exercicio, series: i.series, reps: i.reps, carga: novo || i.carga === null ? "" : String(i.carga).replace(".", ","), descanso: i.descanso, nota: i.nota });
