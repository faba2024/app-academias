const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
/** A semana como sete colunas: cheia é dia treinado, com contorno é dia marcado na agenda, apagada é dia livre. */
export function Colunata({ semana, hoje, feitos, meta }: { semana: { dia: string; foi: boolean; marcado: boolean }[]; hoje: string; feitos: number; meta: number }) {
  return (
    <ol className="colunata" aria-label={`Semana: ${feitos} de ${meta} treinos`}>
      {semana.map((s, i) => (
        <li key={s.dia} className={`${s.foi ? "foi" : s.marcado ? "marcado" : ""} ${s.dia === hoje ? "hoje" : ""}`} aria-label={`${DIAS[i]}${s.dia === hoje ? ", hoje" : ""}: ${s.foi ? "treinou" : s.marcado ? "treino marcado" : "livre"}`}>
          <i style={{ ["--n" as string]: i }} /><span aria-hidden="true">{DIAS[i].slice(0, 3)}</span>
        </li>
      ))}
    </ol>
  );
}
