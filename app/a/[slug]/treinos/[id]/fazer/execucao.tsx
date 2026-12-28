"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Item } from "@/lib/dados";
import type { Exercicio } from "@/lib/exercicios";
import { numero, quilos } from "@/lib/formato";
import { Capa, Foto } from "@/app/foto";
import { Icone } from "@/app/icones";
import { ChamarProfessor } from "@/app/chamados";
import { avisarDescanso, vibrar } from "@/lib/celular";
import { unidade } from "@/lib/unidade";
import { ComoFoi } from "./como-foi";
import { Instrutor } from "../../../exercicios/[id]/instrutor";

export type Feita = { item: string; numero: number; reps: number | null; carga: number | null };
type Linha = { reps: string; carga: string; feita: boolean };
type Props = {
  slug: string; treino: string; nome: string; academia: string; capa: string; itens: Item[]; exercicios: Exercicio[]; feitas: Feita[];
  ultima: Record<string, number>; maior: Record<string, number>; inicio: string | null; fim: string | null; avaliacao: { esforco: number; comentario: string } | null; doAluno: boolean; pasta: string; destaque: string; aprovados: string[];
};
const mostra = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n).replace(".", ","));
const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// O iPhone não vibra pelo navegador: o fim do descanso também toca um aviso curto.
let som: AudioContext | null = null;
const acordaSom = () => { try { som ??= new AudioContext(); void som.resume(); } catch { som = null; } };
function toca() {
  vibrar([200, 100, 200]);
  if (som?.state !== "running") return;
  for (const [quando, tom] of [[0, 660], [0.18, 880]]) {
    const o = som.createOscillator(), g = som.createGain(), t = som.currentTime + quando;
    o.frequency.value = tom; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g).connect(som.destination); o.start(t); o.stop(t + 0.17);
  }
}

export function Execucao({ slug, treino, nome, academia, capa, itens, exercicios, feitas, ultima, maior, inicio, fim, avaliacao, doAluno, pasta, destaque, aprovados }: Props) {
  const rota = useRouter(), base = `/a/${slug}`, ficha = useMemo(() => new Map(exercicios.map((e) => [e.id, e])), [exercicios]);
  const [linhas, setLinhas] = useState<Record<string, Linha[]>>(() => Object.fromEntries(itens.map((i) => [i.id, Array.from({ length: i.series }, (_, n) => {
    const f = feitas.find((x) => x.item === i.id && x.numero === n + 1);
    return f ? { reps: mostra(f.reps), carga: mostra(f.carga), feita: true } : { reps: i.reps.match(/^\d+/)?.[0] ?? "", carga: mostra(ultima[i.exercicio] ?? i.carga), feita: false };
  })])));
  const completo = (id: string) => linhas[id].every((l) => l.feita);
  const [pos, setPos] = useState(() => Math.max(0, itens.findIndex((i) => !completo(i.id)))), [resumo, setResumo] = useState(() => itens.every((i) => completo(i.id)));
  const [erro, setErro] = useState(""), [descanso, setDescanso] = useState<{ ate: number; total: number } | null>(null), [agora, setAgora] = useState(0);
  const [comecou, setComecou] = useState(inicio ? Date.parse(inicio) : 0), [acabou, setAcabou] = useState(fim ? Date.parse(fim) : 0), [em4d, setEm4d] = useState(false), [copiado, setCopiado] = useState(false);
  const janela = useRef<HTMLDialogElement>(null), falhou = useRef(false), [saindo, setSaindo] = useState(false), filas = useRef(new Map<string, Promise<unknown>>());

  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 250); setAgora(Date.now()); return () => clearInterval(t); }, []);
  useEffect(() => { if (descanso && agora >= descanso.ate) { setDescanso(null); toca(); } }, [agora, descanso]);
  // No app da loja, o celular avisa o fim do descanso mesmo com a tela apagada.
  const ateQuando = descanso?.ate ?? 0;
  useEffect(() => { if (!ateQuando) return; void avisarDescanso(ateQuando); return () => void avisarDescanso(0); }, [ateQuando]);
  // Tela acesa durante o treino, nos celulares que permitem.
  useEffect(() => {
    if (resumo) return;
    let trava: WakeLockSentinel | null = null, vivo = true;
    const pede = () => { if (!document.hidden) navigator.wakeLock?.request("screen").then((t) => { if (vivo) trava = t; else void t.release(); }).catch(() => {}); };
    pede(); document.addEventListener("visibilitychange", pede);
    return () => { vivo = false; document.removeEventListener("visibilitychange", pede); void trava?.release(); };
  }, [resumo]);
  useEffect(() => { if (em4d) janela.current?.showModal(); }, [em4d]);

  const todas = Object.values(linhas).flat(), total = todas.length, prontas = todas.filter((l) => l.feita).length;
  const troca = (id: string, n: number, m: Partial<Linha>) => setLinhas((l) => ({ ...l, [id]: l[id].map((x, k) => (k === n ? { ...x, ...m } : x)) }));

  function grava(i: Item, n: number, l: Linha, desfaz: Partial<Linha>) {
    const reps = numero(l.reps), carga = numero(l.carga);
    if (reps === undefined || carga === undefined || (reps ?? 0) > 999 || (carga ?? 0) > 999 || !Number.isInteger(reps ?? 0)) { troca(i.id, n, desfaz); setErro("Confira os números desta série."); return false; }
    setErro("");
    // Um pedido por vez em cada série, na ordem dos toques.
    const chave = `${i.id}:${n}`;
    const p = (filas.current.get(chave) ?? Promise.resolve()).then(() => fetch(`${base}/serie`, {
      method: "POST", keepalive: true, redirect: "error", headers: { "content-type": "application/json" },
      body: JSON.stringify({ item: i.id, treino, exercicio: i.exercicio, numero: n + 1, reps, carga, feita: l.feita }),
    })).then((r) => { if (!r.ok) throw new Error(String(r.status)); })
      .catch(() => { falhou.current = true; troca(i.id, n, desfaz); setErro(`A série ${n + 1} não foi salva. Confira a internet e marque de novo.`); });
    filas.current.set(chave, p);
    return true;
  }
  function marca(i: Item, n: number) {
    acordaSom();
    const l = linhas[i.id][n], nova = { ...l, feita: !l.feita };
    troca(i.id, n, { feita: nova.feita });
    if (!grava(i, n, nova, { feita: l.feita })) return;
    if (!nova.feita) { setDescanso(null); return; }
    const t = Date.now();
    if (!comecou) setComecou(t);
    setAcabou(t); setAgora(t);
    // A carga usada passa para as próximas séries ainda não feitas.
    setLinhas((x) => ({ ...x, [i.id]: x[i.id].map((y, k) => (k > n && !y.feita ? { ...y, carga: l.carga } : y)) }));
    setDescanso(i.descanso && prontas + 1 < total ? { ate: t + i.descanso * 1000, total: i.descanso * 1000 } : null);
  }
  // Só sai quando tudo estiver salvo. Se algo falhou, fica na tela com o aviso.
  async function sair() {
    setSaindo(true); falhou.current = false;
    await Promise.all(filas.current.values());
    if (falhou.current) setSaindo(false); else rota.push(base);
  }
  const vai = (p: number) => { setPos(p); setErro(""); scrollTo({ top: 0 }); };

  const i = itens[pos], un = unidade(i.reps), ex = ficha.get(i.exercicio), falta = linhas[i.id].findIndex((l) => !l.feita);
  const proximo = [...itens.slice(pos + 1), ...itens.slice(0, pos)].find((x) => !completo(x.id));
  const resta = descanso ? Math.max(0, Math.ceil((descanso.ate - agora) / 1000)) : 0;

  if (resumo) {
    const kg = itens.reduce((s, x) => s + linhas[x.id].reduce((y, l) => y + (l.feita && unidade(x.reps) === "reps" ? (numero(l.reps) ?? 0) * (numero(l.carga) ?? 0) : 0), 0), 0);
    const recordes = itens.flatMap((x) => { const m = Math.max(0, ...linhas[x.id].filter((l) => l.feita).map((l) => numero(l.carga) ?? 0)); return maior[x.exercicio] && m > maior[x.exercicio] ? [{ id: x.exercicio, m, antes: maior[x.exercicio] }] : []; });
    const min = Math.round((acabou - comecou) / 6e4), texto = `Treino de ${nome} concluído na ${academia}: ${prontas} séries e ${Math.round(kg).toLocaleString("pt-BR")} kg levantados.`;
    return (
      <main className="resultado">
        <Capa nome={capa} classe="principal" ja><p className="capa-olho">{nome}</p><h1>{prontas === total ? "Treino concluído" : "Treino encerrado"}</h1></Capa>
        <dl className="placar"><div><dt>séries</dt><dd>{prontas}</dd></div><div><dt>quilos</dt><dd>{Math.round(kg).toLocaleString("pt-BR")}</dd></div>{min >= 1 && min <= 240 && <div><dt>minutos</dt><dd>{min}</dd></div>}</dl>
        {recordes.length > 0 && <section><h2>Recordes de hoje</h2><ul className="lista">{recordes.map((r) => <li key={r.id}><Foto id={r.id} tam={56} /><span className="cresce"><b>{ficha.get(r.id)?.nome}</b><small className="suave">Antes: {quilos(r.antes)}</small></span><b className="valor">{quilos(r.m)}</b></li>)}</ul></section>}
        <ComoFoi slug={slug} treino={treino} antes={avaliacao} />
        <div className="ficha">
          <button type="button" className="botao" disabled={saindo} onClick={sair}>{saindo ? "Salvando" : "Voltar ao início"}</button>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button type="button" className="botao simples" onClick={async () => { try { if (navigator.share) await navigator.share({ text: texto }); else { await navigator.clipboard.writeText(texto); setCopiado(true); } } catch { /* a pessoa fechou */ } }}>{copiado ? "Texto copiado" : "Compartilhar"}</button>
          <button type="button" className="botao simples" onClick={() => setResumo(false)}>Rever as séries</button>
        </div>
      </main>
    );
  }
  return (
    <main className="treinando">
      <header>
        <Link className="redondo" href={`${base}/treinos/${treino}`} aria-label="Sair do treino"><Icone nome="fecha" /></Link>
        <p><strong>{nome}</strong><span>{prontas} de {total} séries{comecou && agora > comecou && agora - comecou < 144e5 ? `, ${Math.floor((agora - comecou) / 6e4)} min` : ""}</span></p>
        <button type="button" className="botao simples" onClick={() => setResumo(true)} disabled={!prontas}>Encerrar</button>
      </header>
      <ol className="trechos">{itens.map((x, k) => <li key={x.id}><button type="button" aria-label={`${ficha.get(x.exercicio)?.nome}${completo(x.id) ? ", feito" : ""}`} aria-current={k === pos ? "step" : undefined} onClick={() => vai(k)}><i style={{ ["--p" as string]: `${(linhas[x.id].filter((l) => l.feita).length / x.series) * 100}%` }} /></button></li>)}</ol>
      <div className="palco">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={i.exercicio} src={`/fotos/${i.exercicio}.webp`} alt="" width={600} height={600} />
        <button type="button" className="botao ver4d" onClick={() => setEm4d(true)}><Icone nome="play" tam={20} />Ver em 4D</button>
      </div>
      <div className="fazer">
        <div className="titulo"><div><p className="suave">Exercício {pos + 1} de {itens.length}</p><h1>{ex?.nome}</h1></div>
          <div className="fila junto"><button type="button" className="redondo" aria-label="Exercício anterior" disabled={!pos} onClick={() => vai(pos - 1)}><Icone nome="volta" /></button><button type="button" className="redondo" aria-label="Próximo exercício" disabled={pos === itens.length - 1} onClick={() => vai(pos + 1)}><Icone nome="vai" /></button></div></div>
        <p className="suave">{i.series > 1 ? `${i.series} séries de ` : ""}{i.reps}{un === "reps" && !/[a-z]/i.test(i.reps) ? " repetições" : ""}.{i.descanso ? ` Descanso ${i.descanso} s.` : ""}{maior[i.exercicio] ? ` Sua maior carga: ${quilos(maior[i.exercicio])}.` : ""}</p>
        {i.nota && <p className="recado"><strong>{doAluno ? "Sua anotação:" : "Recado do professor:"}</strong> {i.nota}</p>}
        <ol className="series">
          {linhas[i.id].map((l, n) => (
            <li key={n} className={l.feita ? "feita" : n === falta ? "vez" : undefined}>
              <b>{n + 1}</b>
              <label><input inputMode="numeric" value={l.reps} aria-label={`${un === "min" ? "Minutos" : un === "s" ? "Segundos" : "Repetições"} da série ${n + 1}`} onFocus={(e) => e.target.select()} onChange={(e) => troca(i.id, n, { reps: e.target.value })} onBlur={() => l.feita && grava(i, n, l, {})} />{un}</label>
              {un === "min" ? <span /> : <label><input inputMode="decimal" value={l.carga} aria-label={`Carga da série ${n + 1} em quilos`} onFocus={(e) => e.target.select()} onChange={(e) => troca(i.id, n, { carga: e.target.value })} onBlur={() => l.feita && grava(i, n, l, {})} />kg</label>}
              <button type="button" aria-pressed={l.feita} aria-label={`Série ${n + 1} feita`} onClick={() => marca(i, n)}><Icone nome="certo" /></button>
            </li>
          ))}
        </ol>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <ChamarProfessor slug={slug} exercicio={i.exercicio} />
      </div>
      <footer>
        {descanso ? (
          <div className="pausa" role="timer" aria-label="Descanso">
            <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" /><circle cx="32" cy="32" r="28" pathLength={1} style={{ strokeDashoffset: 1 - Math.max(0, (descanso.ate - agora) / descanso.total) }} /></svg>
            <p><span>Descanso</span><b>{relogio(resta)}</b></p>
            <button type="button" className="botao simples" onClick={() => setDescanso({ ate: descanso.ate + 15000, total: Math.max(descanso.total, descanso.ate + 15000 - agora) })}>+15 s</button>
            <button type="button" className="botao" onClick={() => setDescanso(null)}>Pular</button>
          </div>
        ) : falta >= 0 ? <button type="button" className="botao largo" onClick={() => marca(i, falta)}>Concluir série {falta + 1}</button>
          : proximo ? <button type="button" className="botao largo" onClick={() => vai(itens.indexOf(proximo))}>Próximo: {ficha.get(proximo.exercicio)?.nome}</button>
            : <button type="button" className="botao largo" onClick={() => { setResumo(true); scrollTo({ top: 0 }); }}>Finalizar treino</button>}
      </footer>
      {em4d && ex && (
        <dialog ref={janela} className="janela" aria-label={`${ex.nome} em 4D`} onClose={() => setEm4d(false)}>
          <div className="janela-topo"><strong>{ex.nome}</strong><button type="button" className="redondo" aria-label="Fechar o 4D" onClick={() => janela.current?.close()}><Icone nome="fecha" /></button></div>
          <Instrutor exercicio={ex} pasta={pasta} destaque={destaque}>{null}</Instrutor>
          <p className="suave nota">{aprovados.includes(ex.id) ? "" : "Este exercício ainda não foi revisado por um profissional de educação física. "}Se sentir dor, pare e fale com o professor.</p>
        </dialog>
      )}
    </main>
  );
}
