"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Exercicio } from "@/lib/exercicios";

type Quadro = { titulo: string; dica: string; numero: number };
type Cena = { erro(e: number | null): void; play(v: boolean): void; lento(v: boolean): void; vista(graus: number): void; destroi(): void };
type Opcoes = { id: string; pasta: string; destaque: string; aoMudar(q: Quadro): void; aoPronto(): void; aoFalhar(): void };
declare global { interface Window { Cena4D?: (tela: HTMLCanvasElement, o: Opcoes) => Cena } }

// O motor é JavaScript puro e só é baixado aqui, na tela do exercício. Cada arquivo entra uma vez por visita.
const baixados = new Map<string, Promise<void>>();
function baixa(src: string) {
  const antes = baixados.get(src);
  if (antes) return antes;
  const p = new Promise<void>((ok, erro) => {
    const s = document.createElement("script");
    s.src = src; s.async = false;
    s.onload = () => ok();
    s.onerror = () => { baixados.delete(src); s.remove(); erro(new Error(src)); };
    document.head.append(s);
  });
  baixados.set(src, p);
  return p;
}
async function motor(pasta: string, passo: (p: number) => void) {
  for (const [arquivo, p] of [["three.min", 30], ["corpo", 70], ["motor", 80], ["exercicios", 85], ["cena", 90]] as const) {
    await baixa(`${pasta}/${arquivo}.js`);
    passo(p);
  }
}

const VISTAS = [["Frente", 90], ["Lado", 0], ["Costas", -125]] as const;

export function Instrutor({ exercicio, pasta, destaque, children }: { exercicio: Exercicio; pasta: string; destaque: string; children: ReactNode }) {
  const tela = useRef<HTMLCanvasElement>(null), cena = useRef<Cena | null>(null);
  const [carga, setCarga] = useState(8), [estado, setEstado] = useState<"carregando" | "pronto" | "falhou">("carregando");
  const [quadro, setQuadro] = useState<Quadro | null>(null), [erro, setErro] = useState<number | null>(null);
  const [play, setPlay] = useState(true), [lento, setLento] = useState(false);
  const { id, tempo, ciclo, dose, passos, erros } = exercicio;

  useEffect(() => {
    let vivo = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(false);
    const falhou = () => { if (vivo) setEstado("falhou"); };
    motor(pasta, (p) => { if (vivo) setCarga(p); }).then(() => {
      if (!vivo || !tela.current) return;
      cena.current = window.Cena4D!(tela.current, { id, pasta, destaque, aoMudar: setQuadro, aoPronto: () => { if (vivo) setEstado("pronto"); }, aoFalhar: falhou });
    }).catch((e) => { console.error("4D não abriu:", e); falhou(); });
    return () => { vivo = false; cena.current?.destroi(); cena.current = null; };
  }, [id, pasta, destaque]);

  const escolhe = (e: number | null) => { setErro(e); cena.current?.erro(e); };
  const pronto = estado === "pronto";
  return (
    <div className="instrutor">
      <section className="cena" aria-label="Demonstração do exercício em 4D">
        <canvas ref={tela} role="img" aria-label="Pessoa fazendo o exercício no aparelho. Arraste para girar." />
        {pronto && <>
          {erro === null
            ? quadro && <div className="fase">{quadro.titulo}<small>{quadro.dica}</small></div>
            : <div className="fase errada">{erros[erro].nome}</div>}
          {erro === null && !ciclo && quadro && <div className="reps"><b>{quadro.numero}</b>{tempo ? "segundos" : `de ${dose[1]}`}</div>}
          <div className="ctl">
            <button type="button" onClick={() => { setPlay(!play); cena.current?.play(!play); }}>{play ? "Pausar" : "Continuar"}</button>
            <button type="button" aria-pressed={lento} onClick={() => { setLento(!lento); cena.current?.lento(!lento); }}>Lento</button>
            <span />
            {VISTAS.map(([nome, graus]) => <button key={nome} type="button" onClick={() => cena.current?.vista(graus)}>{nome}</button>)}
          </div>
        </>}
        {estado === "carregando" && <div className="carga"><p role="status">Carregando o corpo em 4D</p><i style={{ ["--p" as string]: `${carga}%` }} /></div>}
        {estado === "falhou" && (
          <div className="carga" role="alert">
            <p>O 4D não abriu neste aparelho. Confira a internet e tente de novo. As instruções em texto continuam aqui na tela.</p>
            <button className="botao" type="button" onClick={() => location.reload()}>Tentar de novo</button>
          </div>
        )}
      </section>
      <div className="info">
        {children}
        <div className="modo" role="group" aria-label="Forma certa e erros comuns">
          <button type="button" aria-pressed={erro === null} onClick={() => escolhe(null)}>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 12l5 5L18 6" /></svg>Forma certa
          </button>
          {erros.map((r, i) => (
            <button key={r.nome} type="button" aria-pressed={erro === i} onClick={() => escolhe(i)}>
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5l12 12M17 5L5 17" /></svg>Erro: {r.nome.toLowerCase()}
            </button>
          ))}
        </div>
        <div className="txt" aria-live="polite">
          {erro === null
            ? <><h2>Como fazer</h2><ol>{passos.map((p) => <li key={p}>{p}</li>)}</ol></>
            : <><h2>Não faça assim</h2><p>{erros[erro].porque}</p><p><strong>Como corrigir:</strong> {erros[erro].corrige}</p></>}
        </div>
      </div>
    </div>
  );
}
