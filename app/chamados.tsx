"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { atender, cancelarChamado, chamar } from "./a/[slug]/acoes";

type Aberto = { id: string; nome: string; exercicio: string | null; minutos: number };

/** Repete a cada intervalo, só com a tela aberta e visível. */
function useRepete(fn: () => void, ms: number, ligado = true) {
  useEffect(() => {
    if (!ligado) return;
    const roda = () => { if (!document.hidden) fn(); };
    roda();
    const t = setInterval(roda, ms);
    document.addEventListener("visibilitychange", roda);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", roda); };
  }, [fn, ms, ligado]);
}

export function ChamadosDaEquipe({ slug }: { slug: string }) {
  const [abertos, setAbertos] = useState<Aberto[]>([]), [falhou, setFalhou] = useState(false), vistos = useRef(new Set<string>());
  const busca = useCallback(async () => {
    try {
      const r = await fetch(`/a/${slug}/chamados`, { cache: "no-store" });
      if (!r.ok || r.redirected) throw new Error();
      const { abertos } = (await r.json()) as { abertos: Aberto[] };
      if (abertos.some((a) => !vistos.current.has(a.id)) && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(200);
      vistos.current = new Set(abertos.map((a) => a.id));
      setAbertos(abertos); setFalhou(false);
    } catch { setFalhou(true); }
  }, [slug]);
  useRepete(busca, 10000);
  if (!abertos.length) return falhou ? <p className="erro" role="status">Sem conexão. Os chamados dos alunos podem não aparecer.</p> : null;
  return (
    <section className="bloco chamados" aria-label="Alunos chamando" role="status">
      {abertos.map((a) => (
        <div key={a.id}>
          <p><strong>{a.nome} está chamando</strong><br />{a.exercicio ?? "No treino"}, {a.minutos < 1 ? "agora" : `há ${a.minutos} min`}</p>
          <button type="button" className="botao inverso" onClick={async () => {
            const r = await atender(slug, a.id).catch(() => null);
            if (r?.ok) setAbertos((l) => l.filter((x) => x.id !== a.id)); else setFalhou(true);
          }}>Atender</button>
        </div>
      ))}
    </section>
  );
}

export function ChamarProfessor({ slug, exercicio }: { slug: string; exercicio: string | null }) {
  const [estado, setEstado] = useState<"livre" | "chamando" | "aberto" | "atendido" | "erro">("livre");
  const confere = useCallback(async () => {
    try {
      const r = await fetch(`/a/${slug}/chamados`, { cache: "no-store" });
      if (!r.ok || r.redirected) return;
      const { aberto } = (await r.json()) as { aberto: boolean };
      setEstado((e) => (aberto ? "aberto" : e === "aberto" ? "atendido" : e));
    } catch { /* tenta de novo na próxima volta */ }
  }, [slug]);
  useEffect(() => { confere(); }, [confere]);
  useRepete(confere, 10000, estado === "aberto");
  if (estado === "aberto") return (
    <div className="aviso" role="status">
      <p><strong>Professor avisado.</strong> Fique perto do aparelho.</p>
      <button type="button" className="botao simples" onClick={async () => { const r = await cancelarChamado(slug).catch(() => null); setEstado(r?.ok ? "livre" : "erro"); }}>Cancelar</button>
    </div>
  );
  return (
    <div className="aviso">
      <p role="status">{estado === "atendido" ? "O professor viu o seu chamado e está indo até você." : estado === "erro" ? "Não deu para avisar agora. Tente de novo." : "Ainda com dúvida?"}</p>
      <button type="button" className="botao simples" disabled={estado === "chamando"} onClick={async () => {
        setEstado("chamando");
        const r = await chamar(slug, exercicio).catch(() => null);
        setEstado(r?.ok ? "aberto" : "erro");
      }}>{estado === "chamando" ? "Chamando" : "Chamar o professor"}</button>
    </div>
  );
}
