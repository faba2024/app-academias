// Só os nomes, sem o catálogo: as telas do celular baixam este arquivo.
export const OBJETIVOS = { massa: "Ganhar massa", emagrecer: "Emagrecer", condicionamento: "Ter mais fôlego", saude: "Saúde e bem-estar" } as const;
export const NIVEIS = { comecando: "Estou começando", treino: "Já treino", avancado: "Treino há anos" } as const;
export type Objetivo = keyof typeof OBJETIVOS;
export type Nivel = keyof typeof NIVEIS;
export const ESFORCO = ["Leve", "Na medida", "Pesado"];


export const ATIVIDADES = { corrida: "Corrida", caminhada: "Caminhada", bicicleta: "Bicicleta", natacao: "Natação", futebol: "Futebol", luta: "Luta", danca: "Dança", aula: "Aula na academia", alongamento: "Alongamento", outra: "Outra" } as const;
export type Tipo = keyof typeof ATIVIDADES;
export const nomeAtividade = (t: string) => ATIVIDADES[t as Tipo] ?? "Atividade";
