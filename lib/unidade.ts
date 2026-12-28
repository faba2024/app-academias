// Contas pequenas usadas também no celular, sem puxar o catálogo.
/** Unidade escrita na dose: "20 min" conta minutos, "30 s" conta segundos. */
export const unidade = (reps: string) => (/min/i.test(reps) ? "min" : /\d\s*s/i.test(reps) ? "s" : "reps");
/** Carga máxima estimada para uma repetição (fórmula de Epley). Acima de 12 repetições a conta erra muito. */
export const maxima = (carga: number, reps: number) => (reps >= 1 && reps <= 12 && carga > 0 ? Math.round(reps === 1 ? carga : carga * (1 + reps / 30)) : null);
