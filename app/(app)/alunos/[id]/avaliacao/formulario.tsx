"use client";
import { useState } from "react";
import { numero } from "@/lib/formato";
import { gorduraPorDobras } from "@/lib/dobras";
import { Formulario, type Retorno } from "@/app/pecas";

type Props = { acao: (antes: Retorno, dados: FormData) => Promise<Retorno>; idade: number | null; altura: number | null; medidas: [string, string][] };
const DOBRAS = { homem: ["Peito", "Abdômen", "Coxa"], mulher: ["Tríceps", "Suprailíaca", "Coxa"] } as const;

export function FormularioAvaliacao({ acao, idade, altura, medidas }: Props) {
  const [gordura, setGordura] = useState(""), [sexo, setSexo] = useState<"homem" | "mulher">("homem"), [anos, setAnos] = useState(idade ? String(idade) : ""), [mm, setMm] = useState(["", "", ""]);
  const conta = gorduraPorDobras(sexo, numero(anos) ?? null, mm.map((x) => numero(x) ?? null));
  return (
    <Formulario acao={acao} botao="Salvar avaliação">
      <div className="medidas-grade">
        <label className="campo">Peso em kg<input name="peso" inputMode="decimal" required autoComplete="off" placeholder="72,5" /></label>
        <label className="campo">Altura em cm<input name="altura" inputMode="decimal" autoComplete="off" defaultValue={altura ?? ""} placeholder="175" /></label>
        <label className="campo">Gordura em %<input name="gordura" inputMode="decimal" autoComplete="off" value={gordura} onChange={(e) => setGordura(e.target.value)} placeholder="18,5" /></label>
      </div>
      <details className="painel calcula"><summary>Calcular a gordura pelas dobras</summary>
        <div className="fila grupos" role="group" aria-label="Fórmula">{(["homem", "mulher"] as const).map((s) => <button key={s} type="button" aria-pressed={s === sexo} onClick={() => setSexo(s)}>{s === "homem" ? "Homem" : "Mulher"}</button>)}</div>
        <div className="medidas-grade">
          <label className="campo">Idade<input inputMode="numeric" value={anos} onChange={(e) => setAnos(e.target.value)} autoComplete="off" /></label>
          {DOBRAS[sexo].map((d, i) => <label key={d} className="campo">{d} (mm)<input inputMode="decimal" value={mm[i]} onChange={(e) => setMm(mm.map((x, k) => (k === i ? e.target.value : x)))} autoComplete="off" /></label>)}
        </div>
        <p role="status">{conta === null ? "Preencha a idade e as três dobras para ver o resultado." : <>Resultado: <b>{conta.toLocaleString("pt-BR")}%</b> de gordura.</>}</p>
        <button type="button" className="botao simples" disabled={conta === null} onClick={() => setGordura(String(conta).replace(".", ","))}>Usar este resultado</button>
        <p className="suave nota">Conta de Jackson e Pollock com três dobras e fórmula de Siri. O app guarda só o percentual final, não as dobras nem o sexo.</p>
      </details>
      <fieldset><legend>Medidas em cm</legend><div className="medidas-grade">{medidas.map(([k, nome]) => <label key={k} className="campo">{nome}<input name={k} inputMode="decimal" autoComplete="off" /></label>)}</div></fieldset>
      <label className="campo">Recado para o aluno<textarea name="observacao" rows={3} maxLength={500} placeholder="O que melhorou e o foco até a próxima" /></label>
    </Formulario>
  );
}
