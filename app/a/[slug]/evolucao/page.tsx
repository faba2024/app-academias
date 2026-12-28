import type { Metadata } from "next";
import Link from "next/link";
import { acesso, atividadesDo, evolucaoDo, preferenciasDo, sessoesDo } from "@/lib/dados";
import { diaMes, hoje, nomeMes, plural } from "@/lib/formato";
import { nomeAtividade } from "@/lib/programas-nomes";
import { duracao, grupoDe, segunda, sequencia, soma, toneladas } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { Icone } from "@/app/icones";
import { Evolucao } from "../evolucao";
import { Barras } from "./barras";

export const metadata: Metadata = { title: "Evolução" };
const MARCOS = [1, 5, 10, 25, 50, 100, 150, 200];
const mesMais = (m: string, n: number) => new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1 + n, 1)).toISOString().slice(0, 7);
export default async function MinhaEvolucao({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ mes?: string | string[] }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno"), base = `/a/${academia.slug}`, dia = hoje(), pedido = (await searchParams).mes;
  const [pontos, sessoes, pref, atividades] = await Promise.all([evolucaoDo(membro), sessoesDo(membro), preferenciasDo(membro), atividadesDo(membro)]);
  const dias = new Set([...sessoes, ...atividades].map((s) => s.dia)), seguidas = sequencia(dias, pref.meta_semanal, dia), atual = dia.slice(0, 7), minimo = mesMais(atual, -12);
  const mes = typeof pedido === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido) && pedido <= atual && pedido >= minimo ? pedido : atual;
  const doMes = sessoes.filter((s) => s.dia.startsWith(mes)), outras = atividades.filter((a) => a.dia.startsWith(mes)), vazios = (new Date(`${mes}-01T00:00:00Z`).getUTCDay() + 6) % 7, quantos = Number(soma(`${mesMais(mes, 1)}-01`, -1).slice(8));
  const semanas = Array.from({ length: 8 }, (_, i) => soma(segunda(dia), (i - 7) * 7)).map((s) => { const valor = sessoes.filter((x) => x.dia >= s && x.dia <= soma(s, 6)).reduce((t, x) => t + x.quilos, 0); return { rotulo: diaMes(s), quando: s === segunda(dia) ? "nesta semana" : `na semana de ${diaMes(s)}`, valor, texto: toneladas(valor) }; });
  const grupos = new Map<string, number>();
  for (const p of pontos) if (p.dia > soma(dia, -30)) grupos.set(grupoDe(p.exercicio), (grupos.get(grupoDe(p.exercicio)) ?? 0) + Number(p.series));
  const musculos = [...grupos].sort((a, b) => b[1] - a[1]), maior = musculos[0]?.[1] ?? 1, proximo = MARCOS.find((m) => m > dias.size);
  if (!sessoes.length && !atividades.length) return <Moldura academia={academia} papel={papel} largo><div className="abre"><h1>Evolução</h1><p className="suave">Marque as séries do seu primeiro treino. Seu calendário, suas cargas e suas conquistas aparecem aqui.</p></div><Link className="botao" href={`${base}/treinos`}>Ver treinos</Link></Moldura>;
  return (
    <Moldura academia={academia} papel={papel} largo>
      <h1>Evolução</h1>
      <div className="colunas">
        <div className="casa-lado">
          <section>
            <div className="titulo"><h2 className="maiuscula">{nomeMes(`${mes}-01`)} {mes.slice(0, 4)}</h2><div className="fila junto">
              {mes > minimo && <Link className="redondo" scroll={false} href={`${base}/evolucao?mes=${mesMais(mes, -1)}`} aria-label="Mês anterior"><Icone nome="volta" /></Link>}
              {mes < atual && <Link className="redondo" scroll={false} href={`${base}/evolucao?mes=${mesMais(mes, 1)}`} aria-label="Próximo mês"><Icone nome="vai" /></Link>}</div></div>
            <ol className="calendario">{["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => <li key={d} className="suave" aria-hidden="true">{d}</li>)}
              {Array.from({ length: quantos }, (_, i) => { const d = `${mes}-${String(i + 1).padStart(2, "0")}`, foi = dias.has(d); return <li key={d} style={i ? undefined : { gridColumnStart: vazios + 1 }} className={`${foi ? "foi" : ""} ${d === dia ? "hoje" : ""}`} aria-label={`Dia ${i + 1}${foi ? ", treinou" : ""}`}>{i + 1}</li>; })}</ol>
            <p className="suave">{doMes.length ? `${plural(new Set(doMes.map((s) => s.dia)).size, "dia", "dias")} de treino, ${plural(doMes.reduce((t, s) => t + s.series, 0), "série", "séries")} e ${toneladas(doMes.reduce((t, s) => t + s.quilos, 0))} levantados.` : "Nenhum treino marcado neste mês."}{outras.length ? ` Mais ${plural(outras.length, "atividade", "atividades")} fora da musculação.` : ""}</p>
            {doMes.length > 0 && <details><summary>Ver os treinos do mês</summary><ul className="lista">{doMes.map((s) => <li key={s.dia + s.treino_id}><span><b>{s.treino ?? "Treino"}</b><small className="suave">{[diaMes(s.dia), plural(s.series, "série", "séries"), duracao(s)].filter(Boolean).join(", ")}</small></span><b>{toneladas(s.quilos)}</b></li>)}</ul></details>}
          </section>
          <section><h2>Peso levantado por semana</h2><Barras dados={semanas} /></section>
        </div>
        <div className="casa-lado">
          <section>
            <h2>Conquistas</h2>
            <p className="suave">{plural(dias.size, "dia de treino", "dias de treino")} no último ano{seguidas ? `, ${plural(seguidas, "semana seguida", "semanas seguidas")} na meta` : ""}.{proximo ? ` Faltam ${proximo - dias.size} para a próxima.` : ""}</p>
            <ol className="medalhas">{MARCOS.map((m) => <li key={m} className={dias.size >= m ? "ganhou" : undefined} aria-label={`${plural(m, "treino", "treinos")}${dias.size >= m ? ", conquistada" : ", ainda não"}`}><i><Icone nome="trofeu" tam={22} /><b>{m}</b></i></li>)}</ol>
          </section>
          {musculos.length > 0 && <section><h2>Músculos em 30 dias</h2><ul className="fatias">{musculos.map(([g, n]) => <li key={g}><span>{g}</span><span>{plural(n, "série", "séries")}</span><i style={{ ["--p" as string]: `${(n / maior) * 100}%` }} /></li>)}</ul></section>}
        </div>
      </div>
      <section><div className="titulo"><h2>Outras atividades</h2><Link href={`${base}/atividades`}>Abrir</Link></div>{atividades.length ? <ul className="lista">{atividades.slice(0, 3).map((a) => <li key={a.id}><span><b>{nomeAtividade(a.tipo)}</b><small className="suave">{diaMes(a.dia)}</small></span><b>{a.minutos} min</b></li>)}</ul> : <p className="suave">Corrida, bicicleta, futebol. Anote e conte na meta da semana.</p>}</section>
      <section><div className="titulo"><h2>Peso e altura</h2><Link href={`${base}/medidas`}>Abrir</Link></div><p className="suave">Opcional, para acompanhar junto com as cargas. Só você vê.</p></section>
      <section><h2>Cargas por exercício</h2><Evolucao pontos={pontos} /></section>
    </Moldura>
  );
}
