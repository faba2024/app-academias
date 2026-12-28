import { EXERCICIOS } from "./exercicios";

import type { Nivel, Objetivo } from "./programas-nomes";
export * from "./programas-nomes";

// Modelos gerais, com as mesmas séries de exemplo do catálogo. Nenhum foi revisado por profissional de educação física: a tela avisa.
export type Programa = { id: string; capa: string; nome: string; texto: string; objetivos: Objetivo[]; niveis: Nivel[]; treinos: { nome: string; exercicios: string[] }[] };
export const PROGRAMAS: Programa[] = [
  { id: "comecar", capa: "pernas", nome: "Primeiros passos", texto: "Corpo inteiro, quase tudo em máquina.", objetivos: ["saude", "massa", "emagrecer"], niveis: ["comecando"], treinos: [
    { nome: "Corpo inteiro A", exercicios: ["leg-press", "supino-maquina", "remada-baixa", "cadeira-flexora", "abdominal"] },
    { nome: "Corpo inteiro B", exercicios: ["cadeira-extensora", "puxada-frontal", "crucifixo-maquina", "elevacao-lateral", "prancha"] }] },
  { id: "folego", capa: "cardio", nome: "Mais fôlego", texto: "Cardio em todos os treinos, junto com pesos.", objetivos: ["condicionamento", "emagrecer", "saude"], niveis: ["comecando", "treino"], treinos: [
    { nome: "Esteira e pernas", exercicios: ["esteira", "leg-press", "mesa-flexora", "panturrilha", "abdominal"] },
    { nome: "Bicicleta e parte de cima", exercicios: ["bicicleta", "supino-maquina", "puxada-frontal", "elevacao-lateral", "prancha"] },
    { nome: "Elíptico e corpo inteiro", exercicios: ["eliptico", "cadeira-extensora", "remada-baixa", "flexao", "abdominal"] }] },
  { id: "abc", capa: "peito", nome: "ABC", texto: "Cada dia um conjunto de músculos.", objetivos: ["massa"], niveis: ["treino", "avancado"], treinos: [
    { nome: "A: peito, ombros e tríceps", exercicios: ["supino-reto", "supino-inclinado", "crossover", "desenvolvimento", "elevacao-lateral", "triceps-polia"] },
    { nome: "B: costas e bíceps", exercicios: ["puxada-frontal", "remada-curvada", "remada-baixa", "voador-inverso", "rosca-direta", "rosca-martelo"] },
    { nome: "C: pernas e abdômen", exercicios: ["agachamento", "leg-press", "cadeira-extensora", "mesa-flexora", "panturrilha", "abdominal"] }] },
  { id: "gluteos", capa: "gluteos", nome: "Glúteos e pernas", texto: "Dois dias de pernas e um da parte de cima.", objetivos: ["massa", "emagrecer"], niveis: ["comecando", "treino", "avancado"], treinos: [
    { nome: "Glúteos", exercicios: ["elevacao-pelvica", "smith", "cadeira-abdutora", "gluteo-polia", "panturrilha"] },
    { nome: "Parte de cima", exercicios: ["puxada-frontal", "supino-maquina", "elevacao-lateral", "triceps-polia", "rosca-direta", "abdominal"] },
    { nome: "Coxas", exercicios: ["leg-press", "cadeira-extensora", "stiff", "cadeira-flexora", "cadeira-adutora"] }] },
  { id: "cima-baixo", capa: "costas", nome: "Em cima e embaixo", texto: "Quatro dias, cada parte duas vezes na semana.", objetivos: ["massa", "saude"], niveis: ["treino", "avancado"], treinos: [
    { nome: "Parte de cima 1", exercicios: ["supino-reto", "remada-curvada", "desenvolvimento", "rosca-direta", "triceps-testa"] },
    { nome: "Pernas 1", exercicios: ["agachamento", "mesa-flexora", "cadeira-extensora", "panturrilha", "abdominal"] },
    { nome: "Parte de cima 2", exercicios: ["supino-inclinado", "puxada-frontal", "elevacao-lateral", "rosca-martelo", "triceps-polia"] },
    { nome: "Pernas 2", exercicios: ["leg-press", "stiff", "elevacao-pelvica", "cadeira-abdutora", "prancha"] }] },
  { id: "curto", capa: "ombros", nome: "Treino curto", texto: "Poucos exercícios, para dias corridos.", objetivos: ["saude", "emagrecer", "condicionamento"], niveis: ["comecando", "treino", "avancado"], treinos: [
    { nome: "Curto 1", exercicios: ["leg-press", "supino-maquina", "remada-baixa", "prancha"] },
    { nome: "Curto 2", exercicios: ["smith", "puxada-frontal", "desenvolvimento", "abdominal"] }] },
  { id: "peso-do-corpo", capa: "abdomen", nome: "Peso do corpo", texto: "Usa quase só o próprio corpo, quando a academia está cheia.", objetivos: ["condicionamento", "saude", "emagrecer"], niveis: ["treino", "avancado"], treinos: [
    { nome: "Empurrar e puxar", exercicios: ["flexao", "barra-fixa", "paralelas", "prancha"] },
    { nome: "Pernas e abdômen", exercicios: ["afundo", "banco-romano", "abdominal", "prancha"] }] },
  { id: "abcde", capa: "bracos", nome: "ABCDE", texto: "Um grupo por dia, cinco dias na semana.", objetivos: ["massa"], niveis: ["avancado"], treinos: [
    { nome: "A: peito", exercicios: ["supino-reto", "supino-inclinado", "crucifixo-maquina", "crossover"] },
    { nome: "B: costas", exercicios: ["barra-fixa", "remada-curvada", "puxada-frontal", "remada-baixa", "banco-romano"] },
    { nome: "C: pernas", exercicios: ["agachamento", "hack", "cadeira-extensora", "mesa-flexora", "panturrilha"] },
    { nome: "D: ombros", exercicios: ["desenvolvimento", "elevacao-lateral", "voador-inverso", "encolhimento", "abdominal"] },
    { nome: "E: braços", exercicios: ["rosca-direta", "triceps-testa", "rosca-scott", "triceps-polia", "rosca-martelo"] }] },
];
/** Primeiro os que combinam com o objetivo e a experiência. */
export function paraVoce(p: Programa, o: { objetivo: Objetivo; nivel: Nivel } | null) {
  return Boolean(o && p.objetivos.includes(o.objetivo) && p.niveis.includes(o.nivel));
}
export function itensDe(exercicios: string[]) {
  return exercicios.map((id) => {
    const [series, reps, descanso] = EXERCICIOS.find((e) => e.id === id)!.dose;
    return { id: null, exercicio: id, series: Number(series), reps: String(reps), carga: null, descanso: parseInt(String(descanso)) || 0, nota: "" };
  });
}
