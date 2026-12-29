import { CIRCUNFERENCIAS, type AvaliacaoFisica, type Circunferencia } from "@/lib/dados";
import { diaMes } from "@/lib/formato";
import { Graficos } from "./graficos";

const n = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1 }), arredonda = (v: number) => Math.round(v * 10) / 10;
type Medida = { nome: string; un: string; le: (a: AvaliacaoFisica) => number | null };
const MEDIDAS: Medida[] = [
  { nome: "Peso", un: "kg", le: (a) => a.peso },
  { nome: "Gordura", un: "%", le: (a) => a.gordura },
  { nome: "Massa magra", un: "kg", le: (a) => (a.gordura === null ? null : arredonda(a.peso * (1 - a.gordura / 100))) },
  ...Object.entries(CIRCUNFERENCIAS).map(([k, nome]) => ({ nome, un: "cm", le: (a: AvaliacaoFisica) => a[k as Circunferencia] })),
];
const data = (d: string) => `${diaMes(d)}/${d.slice(2, 4)}`;

/** Última avaliação, comparação com a primeira e gráficos. A mesma tela para o aluno e para o professor. A lista vem da mais nova para a mais antiga. */
export function Avaliacoes({ lista }: { lista: AvaliacaoFisica[] }) {
  const agora = lista[0], primeira = lista.at(-1)!, compara = lista.length > 1;
  const com = MEDIDAS.map((m) => ({ ...m, pontos: [...lista].reverse().flatMap((a) => { const carga = m.le(a); return carga === null ? [] : [{ dia: a.dia, carga }]; }) })).filter((m) => m.pontos.length);
  return (
    <>
      <section>
        <div><h2>Avaliação de {data(agora.dia)}</h2><p className="suave">Feita por {agora.feita_por || "professor da academia"}{compara ? `. É a ${lista.length}ª, a primeira foi em ${data(primeira.dia)}` : ""}.{agora.altura ? ` Altura: ${(agora.altura / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} m.` : ""}</p></div>
        <dl className="placar">{com.slice(0, 3).filter((m) => m.un !== "cm").map((m) => <div key={m.nome}><dt>{m.nome.toLowerCase()}</dt><dd>{n(m.pontos.at(-1)!.carga)}<small>{m.un}</small></dd></div>)}</dl>
        {agora.observacao && <p className="recado"><strong>Recado do professor:</strong> {agora.observacao}</p>}
      </section>
      <div className="colunas">
        <section><h2>{compara ? "O que mudou" : "Medidas"}</h2>
          <table className="tabela"><thead><tr><th scope="col">Medida</th>{compara && <th scope="col">Primeira</th>}<th scope="col">Agora</th>{compara && <th scope="col">Mudança</th>}</tr></thead>
            <tbody>{com.map((m) => { const a = m.pontos[0].carga, b = m.pontos.at(-1)!.carga, dif = arredonda(b - a), so = m.pontos.length < 2; return (
              <tr key={m.nome}><th scope="row">{m.nome}<small>{m.un}</small></th>{compara && <td>{so ? "" : n(a)}</td>}<td><b>{n(b)}</b></td>{compara && <td>{so ? "nova" : dif ? `${dif > 0 ? "+" : "−"}${n(Math.abs(dif))}` : "igual"}</td>}</tr>); })}</tbody></table>
        </section>
        {compara && <Graficos medidas={com.filter((m) => m.pontos.length > 1).map(({ nome, un, pontos }) => ({ nome, un, pontos }))} />}
      </div>
      {!compara && <p className="suave nota">Com a segunda avaliação, o app mostra a mudança de cada medida e o gráfico.</p>}
    </>
  );
}
