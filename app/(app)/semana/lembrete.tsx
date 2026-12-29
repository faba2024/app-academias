"use client";
import { useEffect, useState } from "react";
import { horaDoLembrete, lembrarTreinos, nativo, podeAvisar } from "@/lib/celular";

/** Só aparece no app da loja: o celular avisa na hora escolhida, nos dias que têm treino. */
export function Lembrete({ dias }: { dias: { dia: number; treino: string }[] }) {
  const [tem, setTem] = useState(false), [hora, setHora] = useState("18:00"), [ligado, setLigado] = useState(false), [recado, setRecado] = useState("");
  const resumo = JSON.stringify(dias);
  useEffect(() => {
    if (!nativo()) return;
    const salva = horaDoLembrete();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTem(true); setLigado(Boolean(salva)); if (salva) setHora(salva);
    // A semana mudou: refaz os avisos com os dias novos.
    if (salva) void lembrarTreinos(salva, JSON.parse(resumo)).catch(() => {});
  }, [resumo]);
  if (!tem) return null;
  async function liga() {
    if (!hora) { setRecado("Escolha a hora."); return; }
    if (!(await podeAvisar())) { setRecado("O celular não deixou o app avisar. Abra Ajustes, Notificações, escolha este app e permita."); return; }
    try { await lembrarTreinos(hora, dias); setLigado(true); setRecado(`Combinado. O celular avisa às ${hora} nos dias de treino.`); } catch { setRecado("Não deu para salvar o lembrete. Tente de novo."); }
  }
  return (
    <section><h2>Lembrete de treino</h2>
      {dias.length ? <div className="ficha">
        <label className="campo">Avisar às<input type="time" value={hora} onChange={(e) => { setHora(e.target.value); setRecado(""); }} /></label>
        <div className="fila"><button type="button" className="botao" onClick={liga}>{ligado ? "Salvar hora" : "Ligar lembrete"}</button>{ligado && <button type="button" className="botao simples" onClick={async () => { try { await lembrarTreinos(null, []); setLigado(false); setRecado("Lembrete desligado."); } catch { setRecado("Não deu para desligar. Tente de novo."); } }}>Desligar</button>}</div>
      </div> : <p className="suave">Escolha os dias de treino e salve a semana para ligar o lembrete.</p>}
      <p role="status">{recado}</p>
    </section>
  );
}
