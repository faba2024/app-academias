/** Um aviso por dia de treino. No app, 0 é segunda; no iPhone, 1 é domingo. */
export const avisosDaSemana = (hora: string, dias: { dia: number; treino: string }[]) => {
  const [hour, minute] = hora.split(":").map(Number);
  return dias.map(({ dia, treino }) => ({ id: 100 + dia, title: "Hora de treinar", body: `Hoje é dia de ${treino}.`, schedule: { on: { weekday: dia === 6 ? 1 : dia + 2, hour, minute }, repeats: true } }));
};
