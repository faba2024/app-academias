import type { Ponto } from "@/lib/dados";
import { EXERCICIOS } from "@/lib/exercicios";
import { diaMes, hoje, quilos } from "@/lib/formato";
import { Foto } from "@/app/foto";
import { Linha } from "./linha";

/** Cargas por exercício nos últimos 6 meses. Um gráfico pequeno por exercício, com os números em texto. */
export function Evolucao({ pontos }: { pontos: Ponto[] }) {
  const limite = new Date(Date.parse(hoje()) - 29 * 864e5).toISOString().slice(0, 10);
  const dias = new Set(pontos.filter((p) => p.dia >= limite).map((p) => p.dia)).size;
  const grupos = [...new Set(pontos.map((p) => p.exercicio))].map((id) => ({ id, nome: EXERCICIOS.find((e) => e.id === id)?.nome ?? id, lista: pontos.filter((p) => p.exercicio === id && p.carga !== null && Number(p.carga) > 0).map((p) => ({ dia: p.dia, carga: Number(p.carga) })) }))
    .filter((g) => g.lista.length).sort((a, b) => b.lista[b.lista.length - 1].dia.localeCompare(a.lista[a.lista.length - 1].dia));
  return (
    <>
      <p><strong className="valor">{dias}</strong> {dias === 1 ? "dia de treino" : "dias de treino"} nos últimos 30 dias</p>
      {grupos.length ? <ul className="lista">{grupos.map((g) => {
        const a = g.lista[0], z = g.lista[g.lista.length - 1], dif = z.carga - a.carga;
        return (
          <li key={g.id} className="evolui">
            <Foto id={g.id} tam={64} />
            <div>
              <strong>{g.nome}</strong>
              <small className="suave">{g.lista.length < 2 ? `Primeira carga em ${diaMes(z.dia)}` : dif > 0 ? `Subiu ${quilos(dif)} desde ${diaMes(a.dia)}` : dif < 0 ? `Baixou ${quilos(-dif)} desde ${diaMes(a.dia)}` : `Mesma carga desde ${diaMes(a.dia)}`}</small>
            </div>
            <b className="valor">{quilos(z.carga)}</b>
            {g.lista.length > 1 && <Linha nome={g.nome} pontos={g.lista} />}
          </li>
        );
      })}</ul> : <p className="suave">As cargas aparecem aqui quando as primeiras séries com peso forem marcadas.</p>}
    </>
  );
}
