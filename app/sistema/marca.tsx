"use client";
import { useState } from "react";
import type { Marca as TipoMarca } from "@/lib/dados";
import { paleta } from "@/lib/cores";
import { Formulario } from "../pecas";
import { NOMES_FONTE, tema } from "../tema";
import { salvarAcademia } from "./acoes";

const CORES = [["Laranja", "#FF6A2B"], ["Vermelho", "#D7263D"], ["Amarelo", "#F5C518"], ["Verde", "#1F8A5B"], ["Azul", "#1F6FEB"], ["Vinho", "#8C2449"]];
const CANTOS = [[2, "Retos"], [8, "Suaves"], [24, "Redondos"]] as const;
const AJUSTES = [["cor_fundo", "Fundo"], ["cor_painel", "Painel"], ["cor_texto", "Texto"], ["cor_destaque", "Principal"]] as const;
const endereco = (n: string) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^(academia|studio)\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/** Reduz o logo no próprio navegador e tira qualquer coisa que não seja imagem. */
async function reduz(arquivo: File) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const w = img.naturalWidth || 512, h = img.naturalHeight || 512;
    for (const lado of [512, 384, 256, 160]) {
      const k = lado / Math.max(w, h), c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      const png = c.toDataURL("image/png");
      if (png.length < 390000) return png;
    }
    throw new Error("pesado");
  } finally { URL.revokeObjectURL(url); }
}

export function Marca({ id, inicial }: { id: string | null; inicial: TipoMarca }) {
  const [m, setM] = useState(inicial), [slug, setSlug] = useState(inicial.slug), [tocou, setTocou] = useState(Boolean(id)), [erro, setErro] = useState("");
  const [escuro, setEscuro] = useState(parseInt(inicial.cor_fundo.slice(1, 3), 16) < 128);
  const muda = (x: Partial<TipoMarca>) => setM((a) => ({ ...a, ...x }));
  const pinta = (cor: string, e: boolean) => { setEscuro(e); muda(paleta(cor, e)); };
  const novoLogo = m.logo_url?.startsWith("data:") ? m.logo_url.split(",")[1] : "";
  return (
    <div className="colunas marca-edita">
      <Formulario acao={salvarAcademia.bind(null, id)} botao={id ? "Salvar mudanças" : "Criar academia"}>
        <label className="campo">Nome da academia<input name="nome" required minLength={2} maxLength={60} value={m.nome} onChange={(e) => { muda({ nome: e.target.value }); if (!tocou) setSlug(endereco(e.target.value)); }} /></label>
        {!id && <label className="campo">Endereço no app<input name="slug" required maxLength={40} autoCapitalize="none" value={slug} onChange={(e) => { setTocou(true); setSlug(e.target.value); }} /><small className="suave">Fica /a/{slug || "nome"}. Não muda depois, porque vai nos QR Codes.</small></label>}
        <label className="campo">Logo<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={async (e) => {
          const a = e.target.files?.[0]; if (!a) return;
          try { muda({ logo_url: await reduz(a) }); setErro(""); } catch { setErro("Não consegui abrir essa imagem. Use PNG, JPG ou SVG."); }
        }} /><small className="suave">De preferência com fundo transparente.</small></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <input type="hidden" name="logo" value={novoLogo} />
        <fieldset><legend>Cor principal</legend>
          <div className="fila">{CORES.map(([nome, c]) => <button key={c} type="button" className="cor" aria-label={nome} aria-pressed={m.cor_destaque.toUpperCase() === c} style={{ background: c }} onClick={() => pinta(c, escuro)} />)}
            <label className="cor-livre">Outra<input type="color" value={m.cor_destaque} onChange={(e) => pinta(e.target.value, escuro)} /></label></div></fieldset>
        <fieldset><legend>Fundo</legend><div className="fila grupos">{([[true, "Escuro"], [false, "Claro"]] as const).map(([v, n]) => <button key={n} type="button" aria-pressed={escuro === v} onClick={() => pinta(m.cor_destaque, v)}>{n}</button>)}</div></fieldset>
        <fieldset><legend>Letra</legend><div className="fila grupos">{(Object.keys(NOMES_FONTE) as TipoMarca["fonte"][]).map((f) => <button key={f} type="button" aria-pressed={m.fonte === f} onClick={() => muda({ fonte: f })}>{NOMES_FONTE[f]}</button>)}</div></fieldset>
        <fieldset><legend>Cantos</legend><div className="fila grupos">{CANTOS.map(([v, n]) => <button key={n} type="button" aria-pressed={m.cantos === v} onClick={() => muda({ cantos: v })}>{n}</button>)}</div></fieldset>
        <details><summary>Ajustar cada cor</summary><div className="fila">{AJUSTES.map(([k, n]) => <label key={k} className="cor-livre">{n}<input type="color" value={m[k]} onChange={(e) => muda({ [k]: e.target.value })} /></label>)}</div></details>
        {AJUSTES.map(([k]) => <input key={k} type="hidden" name={k} value={m[k]} />)}
        <input type="hidden" name="fonte" value={m.fonte} /><input type="hidden" name="cantos" value={m.cantos} />
      </Formulario>
      <section className="previa" aria-label="Prévia do app do aluno">
        <p className="suave">Prévia do app do aluno</p>
        <div className="tela aparelho" style={tema(m)} inert>
          <div className="marca">{/* eslint-disable-next-line @next/next/no-img-element */}{m.logo_url && <img src={m.logo_url} alt="" />}<span>{m.nome || "Nome da academia"}</span></div>
          <div className="abre"><h1>Costas e bíceps</h1><p className="suave">Montado por Marcos</p></div>
          <div className="progresso"><p><span>Séries feitas</span><span>2 de 4</span></p><progress value={2} max={4} aria-hidden="true" /></div>
          <section className="agora">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="agora-topo"><img className="foto" src="/fotos/puxada-frontal.webp" alt="" style={{ width: 96, height: 96 }} /><div><h2>Puxada frontal</h2><p className="suave">4 séries de 12</p></div></div>
            <ol className="series">{[40, 45].map((kg, n) => <li key={kg} className={n ? undefined : "feita"}><span>Série {n + 1}</span><span>12 reps</span><span>{kg} kg</span><button type="button" aria-pressed={!n} aria-label="Feita"><svg width="20" height="20" viewBox="0 0 16 16"><path d="M3 8.5l3.4 3.4L13 5" /></svg></button></li>)}</ol>
          </section>
          <span className="botao">Próximo: Remada baixa</span>
        </div>
      </section>
    </div>
  );
}
